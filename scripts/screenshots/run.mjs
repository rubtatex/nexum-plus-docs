// Makes the images of the documentation again. See README.md.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { openBrowser, sleep } from './browser.mjs';
import { createAdministrator, createClient, fill, readPassword, writeCurves, writeGitHub } from './demo.mjs';
import { SETUP_SHOT, SHOTS } from './shots.mjs';

const { values } = parseArgs({
  options: {
    nexum: { type: 'string', default: process.env.NEXUM_PATH ?? fileURLToPath(new URL('../../../nexum-plus', import.meta.url)) },
    chromium: { type: 'string', default: process.env.CHROMIUM_PATH },
    out: { type: 'string', default: fileURLToPath(new URL('../../images', import.meta.url)) },
    work: { type: 'string' },
    only: { type: 'string' },
    port: { type: 'string', default: '8699' },
    'github-port': { type: 'string', default: '8712' },
  },
});
const root = resolve(values.nexum);
if (Number(process.versions.node.split('.')[0]) < 26) fail('Node 26 or later is needed, as for the server');
if (!values.chromium || !existsSync(values.chromium)) fail('Give the path of Chromium: --chromium, or CHROMIUM_PATH');
if (!existsSync(join(root, 'packages/app/dist/index.html'))) fail(`No built interface in ${root}: give --nexum, and run "npm run build" there`);
const only = values.only?.split(',');
const wanted = [SETUP_SHOT, ...SHOTS].filter(({ file }) => !only || only.includes(file.replace('.png', '')));
if (wanted.length === 0) fail('No image has this name');

const work = values.work ? resolve(values.work) : mkdtempSync(join(tmpdir(), 'nexum-screenshots-'));
const github = join(work, 'github');
const origin = `http://127.0.0.1:${values['github-port']}`;
// From nothing each time: what is shown must not depend on the time before.
for (const name of ['data', 'versions', 'github', 'password.txt']) rmSync(join(work, name), { recursive: true, force: true });
mkdirSync(work, { recursive: true });
mkdirSync(values.out, { recursive: true });

const failures = [];
const children = new Set();
function start(args, { isReady }) {
  const child = spawn(process.execPath, args, { stdio: ['ignore', 'pipe', 'inherit', 'ipc'] });
  children.add(child);
  child.once('exit', () => children.delete(child));
  return new Promise((done, failed) => {
    isReady(child, () => done(child));
    child.once('exit', (code) => failed(new Error(`${args.find((arg) => arg.endsWith('.mjs'))} ended with ${code}`)));
  });
}
async function stop(child, ask) {
  if (child.exitCode !== null) return;
  const ended = new Promise((done) => child.once('exit', done));
  ask(child);
  await Promise.race([ended, sleep(10_000).then(() => child.kill())]);
  await ended;
}
const startServer = () =>
  start(['--conditions=development', fileURLToPath(new URL('server.mjs', import.meta.url)), root, work, values.port, origin], {
    isReady: (child, done) => child.once('message', done),
  });
const stopServer = (child) => stop(child, () => child.send('stop'));

let server;
let browser;
try {
  await writeGitHub(root, github);
  await start([join(root, 'scripts/fake-github.mjs'), github, values['github-port']], { isReady: (child, done) => child.stdout.once('data', done) });
  server = await startServer();
  browser = await openBrowser({ chromium: values.chromium, profile: join(work, 'profile'), port: values.port });

  const alex = createClient(values.port);
  await createAdministrator(alex, readPassword(work));
  if (wanted.includes(SETUP_SHOT)) await take(SETUP_SHOT, { alex });
  const made = await fill(alex, values.port);
  await stopServer(server);
  await writeCurves(root, work);
  server = await startServer();

  const context = { alex, github, ...made };
  for (const shot of SHOTS) {
    // What a shot changes may be what the next one shows.
    await shot.prepare?.(context);
    if (wanted.includes(shot)) await take(shot, context);
    await shot.restore?.(context);
  }
} finally {
  await browser?.close();
  if (server) await stopServer(server);
  for (const child of children) await stop(child, () => child.kill());
  if (!values.work) rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

if (failures.length > 0) fail(`Not made: ${failures.join(', ')}`);

async function take(shot, context) {
  const { file, path, width = 940, height = 2000, mobile, steps, crop, pad, sound } = shot;
  const { id } = await context.alex.call('GET', '/auth/me').then(({ user }) => user);
  const page = await browser.openPage({
    cookie: context.alex.cookie,
    width,
    height,
    mobile,
    sound: sound && { [`nexum.sound.${id}`]: JSON.stringify(sound) },
  });
  try {
    await page.goTo(path);
    await steps?.(page, context);
    const image = await page.shoot({ crop, pad });
    writeFileSync(join(values.out, file), image);
    console.log(`${file}  ${image.readUInt32BE(16)}×${image.readUInt32BE(20)}  ${Math.round(image.length / 1024)} KiB`);
  } catch (error) {
    if (values.work) writeFileSync(join(work, `failed-${file}`), await page.shoot({}).catch(() => ''));
    // The others may still be right.
    failures.push(file);
    console.error(`${file}  FAILED: ${error.message}`);
  } finally {
    await page.close();
  }
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
