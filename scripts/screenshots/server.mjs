// A Nexum+ server for the screenshots: this machine only, and without Bluetooth, serial ports, network discovery or sound, so that
// opening a page never reaches anything real nor shows what is around whoever takes the images.
//   node --conditions=development server.mjs <nexum-plus> <work folder> <port> <address of the stand-in GitHub>
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [root, work, port, github] = process.argv.slice(2);
const load = (path) => import(pathToFileURL(join(root, path)).href);

const { createServer } = await load('packages/core/src/server.ts');
const { openSqliteStorage } = await load('packages/core/src/storage/sqlite.ts');
const { loadConfig } = await load('packages/core/src/config.ts');
const { Installation } = await load('packages/core/src/update/installation.ts');
const { FakeAudioSystem } = await load('packages/core/src/audio/fake-system.ts');
const { VERSION } = await load('packages/core/src/version.ts');
const { pino } = await load('node_modules/pino/pino.js');

const dataPath = join(work, 'data');
const config = loadConfig({ NEXUM_HOST: '127.0.0.1', NEXUM_PORT: port, NEXUM_DATA_PATH: dataPath, NEXUM_ALLOWED_HOSTS: 'nexum.local', NEXUM_DEV_GITHUB: github });
mkdirSync(dataPath, { recursive: true });
const log = pino({ level: 'warn' });
const storage = openSqliteStorage(join(dataPath, 'nexum.db'));

// An empty folder is enough to look like what the installer made, which is when the page offers to install an update.
const versionsPath = join(work, 'versions');
const programPath = join(versionsPath, VERSION);
mkdirSync(programPath, { recursive: true });
writeFileSync(join(versionsPath, 'current'), `${VERSION}\n`);
const installation = Installation.find({ versionsPath, dataPath, programPath, version: VERSION, log });

// What a Raspberry Pi has. Nothing is played: it is the system of the tests.
const sound = new FakeAudioSystem();
sound.outputs = { 'plughw:CARD=Headphones,DEV=0': 'bcm2835 Headphones', 'plughw:CARD=vc4hdmi,DEV=0': 'vc4-hdmi, MAI PCM' };

const found = { key: 'virtual-1', name: 'Virtual box', properties: { model: 'virtual-box' } };
const { app, history } = await createServer({
  storage,
  log,
  allowedHosts: config.allowedHosts,
  store: { path: join(dataPath, 'integrations'), github: config.github, index: config.storeIndex },
  update: { repository: config.updateRepository, installation, dataPath, restart: () => undefined },
  history: { path: join(dataPath, 'history.db') },
  audio: { system: sound },
  scanners: [{ source: 'demo', start: (report) => (report.found(found), () => undefined) }],
});
await app.listen({ host: config.host, port: config.port });
history.release();

// Windows has no signal that lets a program end properly.
process.on('message', async () => {
  await app.close();
  storage.close();
  process.exit(0);
});
process.on('disconnect', () => process.exit(1));
process.send('ready');
