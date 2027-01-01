// Drives a headless Chromium over its debugging port, with nothing to install.
import { spawn } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** The page sees `http://nexum.local`, as on a real installation, and no other name leads anywhere. */
export const ORIGIN = 'http://nexum.local';

const STYLE = `
  * { caret-color: transparent !important; }
  *, ::before, ::after { transition-duration: 0s !important; animation-duration: 1ms !important; animation-delay: 0s !important; }
  /* A dialog is shown alone: what is behind would be cut. */
  .v-overlay__scrim { opacity: 1 !important; background: rgb(var(--v-theme-background)) !important; }
`;

export async function openBrowser({ chromium, profile, port }) {
  rmSync(profile, { recursive: true, force: true });
  const child = spawn(
    chromium,
    [
      '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--mute-audio', '--hide-scrollbars', '--no-first-run', '--lang=en-US',
      '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-background-networking', '--disable-component-update',
      '--disable-default-apps', '--autoplay-policy=no-user-gesture-required', '--force-prefers-reduced-motion',
      `--host-resolver-rules=MAP nexum.local:80 127.0.0.1:${port}, MAP * ~NOTFOUND, EXCLUDE 127.0.0.1`, 'about:blank',
    ],
    { stdio: 'ignore' },
  );
  let address;
  for (let i = 0; i < 100 && !address; i += 1) {
    await sleep(100);
    try {
      address = `http://127.0.0.1:${readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]}`;
    } catch {
      // Not up yet.
    }
  }
  if (!address) {
    child.kill();
    throw new Error('Chromium did not start');
  }
  return {
    openPage: (options) => openPage(address, options),
    close: async () => {
      if (child.exitCode !== null) return;
      const ended = new Promise((resolve) => child.once('exit', resolve));
      child.kill();
      await ended;
    },
  };
}

/** What runs in the page: finds what a person would point at, by its text or its selector, among what is visible. */
const FINDER = `window.__find = ({ css = 'button, a, [role=button], [role=menuitem], [role=option], [role=tab], .v-list-item, label', text, nth = 0 }) => {
  const isVisible = (element) => { const { width, height } = element.getBoundingClientRect(); return width > 0 && height > 0 && getComputedStyle(element).visibility !== 'hidden'; };
  const textOf = (element) => (element.getAttribute('aria-label') ?? element.innerText ?? '').trim();
  let found = [...document.querySelectorAll(css)].filter(isVisible);
  if (text) {
    const exact = found.filter((element) => textOf(element) === text || (element.innerText ?? '').trim() === text);
    found = exact.length > 0 ? exact : found.filter((element) => textOf(element).includes(text) || (element.innerText ?? '').includes(text));
    found = found.filter((element) => !found.some((other) => other !== element && element.contains(other)));
  }
  return found.at(nth);
};`;

async function openPage(address, { cookie, width, height, mobile = false, sound }) {
  const target = await (await fetch(`${address}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve);
    socket.addEventListener('error', reject);
  });
  let next = 0;
  const waiting = new Map();
  socket.addEventListener('message', ({ data }) => {
    const { id, error, result } = JSON.parse(data);
    const asked = waiting.get(id);
    waiting.delete(id);
    if (error) asked?.reject(new Error(error.message));
    else asked?.resolve(result);
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      waiting.set((next += 1), { resolve, reject });
      socket.send(JSON.stringify({ id: next, method, params }));
    });

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile });
  const preferences = { 'nexum.language': 'en', 'nexum.theme': 'dark', ...sound };
  const start = `${FINDER}
    for (const [key, value] of Object.entries(${JSON.stringify(preferences)})) localStorage.setItem(key, value);
    addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(STYLE)} })));`;
  await send('Page.addScriptToEvaluateOnNewDocument', { source: start });
  if (cookie) {
    const [name, ...value] = cookie.split('=');
    await send('Network.setCookie', { name, value: value.join('='), url: ORIGIN });
  }

  const run = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const waitUntil = async (expression, what = expression, timeoutMs = 20_000) => {
    const end = Date.now() + timeoutMs;
    while (!(await run(`Boolean(${expression})`))) {
      if (Date.now() > end) throw new Error(`Not seen: ${what}`);
      await sleep(50);
    }
  };
  const toTarget = (wanted) => (typeof wanted === 'string' ? { text: wanted } : wanted);

  const page = {
    run,
    waitUntil,
    waitFor: (wanted) => waitUntil(`__find(${JSON.stringify(toTarget(wanted))})`, JSON.stringify(wanted)),
    waitForText: (text) => waitUntil(`document.body.innerText.includes(${JSON.stringify(text)})`, text),
    resize: (size) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile, ...size }),
    async goTo(path) {
      await send('Page.navigate', { url: ORIGIN + path });
      await waitUntil(`location.pathname + location.search === ${JSON.stringify(path)} && document.querySelector('.v-main')`, path);
      await page.settle();
    },
    /** With the mouse, as some controls listen to nothing else. It then leaves, so that nothing stays highlighted. */
    async click(wanted) {
      const target = toTarget(wanted);
      await page.waitFor(target);
      const point = await run(`(() => {
        const element = __find(${JSON.stringify(target)});
        element.scrollIntoView({ block: 'nearest' });
        const { left, top, width, height } = element.getBoundingClientRect();
        return { x: left + width / 2, y: top + height / 2 };
      })()`);
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, ...point, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 });
      await page.settle();
    },
    async fill(wanted, text) {
      await page.click(wanted);
      await run(`document.activeElement.select?.()`);
      await send('Input.insertText', { text });
      await page.settle();
    },
    async press(key) {
      for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: { Escape: 27, Enter: 13 }[key] });
      await page.settle();
    },
    /** Until nothing moves nor loads. A search of devices never ends. */
    async settle() {
      const measure = `JSON.stringify([...document.querySelectorAll('.v-main *, .v-overlay-container *')].slice(0, 3000).map((e) => { const r = e.getBoundingClientRect(); return [r.x | 0, r.y | 0, r.width | 0, r.height | 0]; }))`;
      const isLoading = `[...document.querySelectorAll('.v-progress-circular--indeterminate, .v-btn--loading')].some((e) => !/Searching/.test(e.parentElement.innerText))`;
      let before;
      for (let i = 0, still = 0; i < 60 && still < 3; i += 1) {
        await sleep(60);
        const now = await run(measure);
        still = now === before && !(await run(isLoading)) ? still + 1 : 0;
        before = now;
      }
    },
    /** The whole window, or what holds all of `crop` with some of the background around. */
    async shoot({ crop, pad = 16 }) {
      await run('document.activeElement?.blur()');
      await page.settle();
      if (!crop) return capture();
      const box = await run(`(() => {
        const boxes = ${JSON.stringify([crop].flat().map(toCrop))}.map((wanted) => {
          const element = __find(wanted);
          if (!element) throw new Error('Nothing to crop to: ' + JSON.stringify(wanted));
          return element.getBoundingClientRect();
        });
        const left = Math.min(...boxes.map((box) => box.left)), top = Math.min(...boxes.map((box) => box.top));
        return { x: left, y: top, width: Math.max(...boxes.map((box) => box.right)) - left, height: Math.max(...boxes.map((box) => box.bottom)) - top, innerHeight };
      })()`);
      const clip = { x: Math.round(box.x - pad), y: Math.round(box.y - pad), width: Math.round(box.width + 2 * pad), height: Math.round(box.height + 2 * pad), scale: 1 };
      if (clip.y < 0 || clip.y + clip.height > box.innerHeight) throw new Error(`The window is too small: ${JSON.stringify(clip)}`);
      if (clip.width > 688) throw new Error(`Wider than the documentation shows: ${clip.width}`);
      return capture(clip);
    },
    close: async () => {
      await fetch(`${address}/json/close/${target.id}`);
      socket.close();
    },
  };
  const toCrop = (wanted) => (typeof wanted === 'string' ? { css: wanted } : wanted);
  const capture = async (clip) => Buffer.from((await send('Page.captureScreenshot', { format: 'png', ...(clip && { clip }) })).data, 'base64');
  return page;
}
