// What the images show: a household with a virtual box, and what the stand-in for GitHub offers. Nothing here is real.
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const SLOW_WAVES = `triggers:
  - button: true
actions:
  - set: virtual_box.mode
    to: waves
  - set: virtual_box.channel_b
    to: 18
    over: 4s
    note: Channel B first
  - repeat: 6
    actions:
      - set: virtual_box.channel_a
        to: 32
        over: 40s
        note: Channel A rises
      - wait: { between: [10s, 20s] }
      - set: virtual_box.channel_a
        to: 12
        over: 30s
        note: Channel A comes back down
  - finish: safe
`;

/** Comments stay in the text, as the page says. */
const EVENING = `# Slowly up, hold, then back to safety.
triggers:
  - button: Good evening
  - time: '21:30'
    days: [fri, sat]
conditions:
  - attribute: virtual_box.battery
    above: 20
actions:
  - set: virtual_box.light
    to: true
  - set: virtual_box.channel_a
    to: 20
    over: 30s
    note: Warming up
  - wait: 5m
  - finish: safe
`;

const SHORT = `actions:
  - set: virtual_box.light
    to: true
  - wait: 1s
  - set: virtual_box.light
    to: false
`;

const AIRBOX = {
  id: 'airbox',
  name: 'Airbox',
  description: 'Air valve, Re-Breath valve and aroma pump of an Airbox, over Bluetooth or Wi-Fi.',
  version: '0.2.0',
  apiVersion: 1,
  official: false,
  transports: ['bluetooth', 'network'],
  discovery: [{ source: 'bluetooth', properties: { name: 'Airbox' } }, { source: 'mdns', properties: { type: '_http._tcp', name: 'airbox*' } }],
};

export const BLUEPRINT = 'https://github.com/rubtatex/nexum-plus/blob/main/docs/blueprints/evening-waves.yaml';
const WAVES_FILE = 'repos/rubtatex/nexum-plus/files/main/docs/blueprints/evening-waves.yaml';

function write(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

/** The folder that `scripts/fake-github.mjs` of Nexum+ serves. */
export async function writeGitHub(root, folder) {
  const { packIntegration } = await import(pathToFileURL(join(root, 'packages/sdk/src/pack.ts')).href);
  const source = join(folder, 'airbox');
  write(join(source, 'manifest.json'), JSON.stringify(AIRBOX));
  // Downloaded and described, never run.
  write(join(source, 'dist/index.js'), 'export default { createFlow: () => ({}), parseEntry: (data) => data, setup: () => {} };\n');
  // For a believable size.
  write(join(source, 'dist/data.bin'), randomBytes(38_000));
  const { tag, fileName, archive, sha256 } = await packIntegration(source);
  rmSync(source, { recursive: true });
  const airbox = join(folder, 'repos/rubtatex/nexum-plus-airbox');
  write(join(airbox, 'latest'), tag);
  write(join(airbox, 'releases', tag, fileName), archive);
  write(join(airbox, 'releases', tag, 'release.json'), JSON.stringify({ body: 'Re-arming after an emergency stop.', published_at: '2026-12-31T18:00:00Z' }));
  const { id, name, description, version } = AIRBOX;
  const entry = { id, repository: 'rubtatex/nexum-plus-airbox', name, description, digests: { [version]: `sha256:${sha256}` } };
  write(join(folder, 'index.json'), JSON.stringify({ schemaVersion: 1, integrations: [entry] }));

  write(join(folder, WAVES_FILE), readFileSync(join(root, 'docs/blueprints/evening-waves.yaml')));

  const current = JSON.parse(readFileSync(join(root, 'packages/core/package.json'), 'utf8')).version;
  const [major, minor] = current.split('.').map(Number);
  const later = `${major}.${minor + 1}.0`;
  const release = join(folder, `repos/rubtatex/nexum-plus/releases/v${later}`);
  const archives = Object.fromEntries(
    ['arm64', 'x64'].map((arch) => [arch, { fileName: `nexum-plus-${later}-linux-${arch}.tar.gz`, size: 61_400_000, unpackedSize: 190_000_000, sha256: createHash('sha256').update(arch).digest('hex') }]),
  );
  const summary = { format: 1, version: later, minimumVersion: current, layout: 1, node: '26.0.0', data: { database: 1, history: 1 }, archives };
  write(join(release, '..', '..', 'latest'), `v${later}`);
  write(join(release, `nexum-plus-${later}.json`), JSON.stringify(summary));
  const body = 'What is new, in a few lines:\n\n- what was added;\n- what was fixed;\n- what to look at after the update.';
  write(join(release, 'release.json'), JSON.stringify({ body, published_at: '2026-12-31T18:00:00Z' }));
}

/** The author of the blueprint publishes a new version. */
export function changeBlueprint(folder) {
  const file = join(folder, WAVES_FILE);
  const change = (text, from, to) => {
    if (!text.includes(from)) throw new Error(`The blueprint changed: "${from}" is not there any more`);
    return text.replace(from, to);
  };
  let text = readFileSync(file, 'utf8');
  text = change(text, '    evening:\n', "    pause:\n      name: Pause at the top\n      type: duration\n      default: 2s\n    evening:\n");
  text = change(text, '      - wait: 2s\n', '      - wait: !input pause\n');
  writeFileSync(file, text);
}

/** One person who uses the API as the interface does. */
export function createClient(port) {
  const base = `http://127.0.0.1:${port}`;
  const client = {
    cookie: '',
    async call(method, path, body, { token, refusedWith } = {}) {
      const headers = token ? { authorization: `Bearer ${token}` } : { origin: base, ...(client.cookie && { cookie: client.cookie }) };
      if (body !== undefined) headers['content-type'] = 'application/json';
      const response = await fetch(`${base}/api/v1${path}`, { method, headers, body: body && JSON.stringify(body) });
      const text = await response.text();
      const answer = text && response.headers.get('content-type')?.includes('json') ? JSON.parse(text) : undefined;
      client.cookie = response.headers.get('set-cookie')?.split(';')[0] || client.cookie;
      if (!response.ok && answer?.error?.code !== refusedWith) throw new Error(`${method} ${path}: ${response.status} ${JSON.stringify(answer?.error)}`);
      return answer;
    },
    set: (capability, value, device = 'virtual_box') => client.call('POST', `/devices/${device}/commands`, { capability, value }),
  };
  return client;
}

/** Kept in the work folder only, to look around by hand with `--keep`. */
export function readPassword(work) {
  const file = join(work, 'password.txt');
  if (!existsSync(file)) writeFileSync(file, randomBytes(15).toString('base64url'));
  return readFileSync(file, 'utf8');
}

export async function createAdministrator(alex, password) {
  await alex.call('POST', '/onboarding', { username: 'alex', displayName: 'Alex', password });
  await alex.call('PATCH', '/setup', { sound: 'done', settings: 'done' });
  await alex.call('PATCH', '/settings', { name: 'Home' });
}

/** Devices, accounts, automations and dashboards. Nothing runs yet. */
export async function fill(alex, port) {
  await alex.call('PATCH', '/setup', { integrations: 'done' });
  await alex.call('PATCH', '/integrations/virtual', { enabled: true });
  const add = async (name, channels, lock) => {
    const { id } = await alex.call('POST', '/flows', { integration: 'virtual' });
    await alex.call('POST', `/flows/${id}`, { step: 'name', values: { name } });
    const made = await alex.call('POST', `/flows/${id}`, { step: 'features', values: { channels, lock } });
    if (made.type !== 'created') throw new Error(`${name} was not added`);
  };
  await add('Virtual box', '4', true);
  await add('Travel box', '2', false);
  await alex.call('PUT', '/devices/virtual_box/limits/channel_b', { max: 30, maxRise: 5 });

  const role = await alex.call('POST', '/roles', {
    name: 'Partner',
    permissions: ['devices.view', 'devices.control', 'safety.stop', 'safety.release', 'automations.start', 'system.view'],
  });
  const sam = createClient(port);
  const password = randomBytes(15).toString('base64url');
  const restrictions = { devices: ['virtual_box'], ceilings: [{ device: 'virtual_box', capability: 'channel_a', max: 25 }] };
  await alex.call('POST', '/users', { username: 'sam', displayName: 'Sam', role: role.id, password, restrictions });
  const expiresAt = new Date(Date.now() + 30 * 24 * HOUR).toISOString();
  await alex.call('POST', '/users', { username: 'robin', displayName: 'Robin', role: 'viewer', password: randomBytes(15).toString('base64url'), expiresAt });
  await sam.call('POST', '/auth/login', { username: 'sam', password });

  const automate = async (name, icon, text) => (await alex.call('POST', '/automations', { name, icon, text })).id;
  await automate('Slow waves', 'wind', SLOW_WAVES);
  await automate('Evening', 'moon', EVENING);
  await automate('Short light', 'bolt', SHORT);

  const [{ id: home }] = await alex.call('GET', '/dashboards');
  await alex.call('PATCH', `/dashboards/${home}`, { name: 'Evening', icon: 'moon' });
  const { revision } = await alex.call('GET', `/dashboards/${home}`);
  const ofBox = (keys) => keys.map((capability) => ({ device: 'virtual_box', capability }));
  const sections = [
    {
      title: 'Tonight',
      cards: [
        { type: 'controls', size: 'wide', items: ofBox(['channel_a', 'channel_b', 'channel_c', 'channel_d']) },
        { type: 'automation', size: 'normal', automation: 'slow_waves' },
        { type: 'controls', size: 'normal', title: 'Settings', items: ofBox(['mode']) },
        { type: 'values', size: 'normal', title: 'State', items: ['battery', 'temperature'].map((attribute) => ({ device: 'virtual_box', attribute })) },
      ],
    },
  ];
  await alex.call('PUT', `/dashboards/${home}/layout`, { revision, sections });
  return { sam, home };
}

/** A day of curves, which the server would take a day to draw. To be done while it is stopped. */
export async function writeCurves(root, work) {
  const { HistoryFile } = await import(pathToFileURL(join(root, 'packages/core/src/history/history-file.ts')).href);
  const file = new HistoryFile(join(work, 'data/history.db'), { maxBytes: 200 * 1024 * 1024 });
  file.open();
  const now = Math.floor(Date.now() / 10_000) * 10_000;
  const draw = (about, hours, valueAt) => {
    const points = [];
    for (let at = now - hours * HOUR; at < now; at += 10_000) {
      const [from, to] = [valueAt(at), valueAt(at + 10_000)];
      points.push({ at, lowest: Math.min(from, to), highest: Math.max(from, to), mean: (from + to) / 2, last: to });
    }
    return { series: { device: 'virtual_box', ...about }, points, isInterrupted: false };
  };
  // Two sessions, each of waves that grow then fade.
  const session = (at, start, length, highest) => {
    const share = (at - (now - start * HOUR)) / (length * HOUR);
    return share <= 0 || share >= 1 ? 0 : Math.max(0, Math.round(Math.sin(Math.PI * share) ** 0.7 * (highest - 9 + 9 * Math.sin(at / (4.5 * MINUTE)))));
  };
  const channel = (at) => session(at, 17, 2.5, 34) + session(at, 5, 3.5, 40);
  const level = { source: 'capability', kind: 'level', unit: '%', min: 0, max: 100 };
  file.write({
    lines: [],
    curves: [
      draw({ ...level, key: 'channel_a', name: 'Channel A' }, 24, channel),
      draw({ ...level, key: 'channel_b', name: 'Channel B' }, 24, (at) => Math.round(channel(at - 3 * MINUTE) * 0.6)),
      draw({ source: 'attribute', key: 'battery', name: 'Battery', kind: 'number', unit: '%', min: 0, max: 100 }, 24, (at) => Math.round(87 + (now - at) / (2.2 * HOUR))),
    ],
  });
  file.close();
}
