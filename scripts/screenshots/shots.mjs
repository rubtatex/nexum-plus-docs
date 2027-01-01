// The images, in the order they are made: each may need what those before left.
// `prepare` and `restore` go through the API and always run; `steps` happens in the page, as someone would do it.
import { randomBytes } from 'node:crypto';
import { sleep } from './browser.mjs';
import { BLUEPRINT, changeBlueprint } from './demo.mjs';

const DIALOG = '[role=document]';

export const SETUP_SHOT = { file: 'setup.png', path: '/setup', width: 800, crop: '.card' };

/** Until the channel is well on its way, with time left to take a few images. */
async function startWaves({ alex }) {
  await alex.call('POST', '/automations/slow_waves/start', {});
  await sleep(20_000);
}

export const SHOTS = [
  // --- While an automation runs
  {
    file: 'dashboard.png',
    path: '/',
    width: 1280,
    height: 800,
    prepare: async (context) => {
      await context.sam.set('channel_c', 24);
      await context.alex.set('channel_d', 10);
      await context.alex.set('light', true);
      await startWaves(context);
    },
  },
  { file: 'phone.png', path: '/', width: 390, height: 844, mobile: true },
  { file: 'automation-run.png', path: '/automations/slow_waves', crop: '.content > .page' },
  { file: 'virtual-box.png', path: '/dashboards/box', prepare: ({ alex }) => showWholeBox(alex), crop: '.content section.card', pad: 12, restore: ({ alex }) => alex.call('DELETE', '/dashboards/box') },
  { file: 'stop-button.png', path: '/', crop: '.header .stop' },
  {
    file: 'stopped.png',
    path: '/',
    prepare: ({ alex }) => alex.call('POST', '/safety/stop'),
    crop: ['.header .stop', '.notice'],
    restore: async ({ alex, sam }) => {
      // For the log.
      await sam.call('POST', '/devices/virtual_box/commands', { capability: 'channel_c', value: 20 }, { refusedWith: 'general_stop_active' });
      await alex.call('POST', '/safety/release');
    },
  },

  // --- Devices
  {
    file: 'devices.png',
    path: '/devices',
    prepare: ({ alex }) => alex.set('reachable', false, 'travel_box_simulator'),
    crop: [{ text: 'Add a device' }, { css: '.content .row-card', text: 'Travel box simulator' }],
    restore: ({ alex }) => alex.set('reachable', true, 'travel_box_simulator'),
  },
  {
    file: 'device-add.png',
    path: '/settings/integrations',
    steps: async (page) => {
      await page.click('Add a device');
      await page.fill({ css: `${DIALOG} input` }, 'Bedroom box');
      await page.click('Continue');
      await page.waitForText('What does it have?');
    },
    crop: DIALOG,
  },
  { file: 'limits.png', path: '/devices/virtual_box', crop: { css: '.settings .card', text: 'Limits' } },
  { file: 'history.png', path: '/devices/virtual_box', steps: (page) => page.waitForText('Highest'), crop: { css: '.content section.card', text: 'Highest' } },
  {
    file: 'log.png',
    path: '/log',
    prepare: async ({ alex, sam }) => {
      const { token } = await alex.call('POST', '/auth/tokens', { kind: 'api', name: 'Desk button', permissions: ['devices.view', 'devices.control'] });
      await sam.set('channel_a', 40);
      await alex.call('POST', '/devices/virtual_box/commands', { capability: 'light', value: false }, { token });
      await alex.call('POST', '/automations/short_light/start', {});
      await sleep(3_000);
    },
    crop: '.days',
  },

  // --- Dashboards, sound
  {
    file: 'dashboard-edit.png',
    path: '/',
    prepare: async ({ alex }) => {
      for (const [channel, level] of [['channel_b', 12], ['channel_c', 24], ['channel_d', 10]]) await alex.set(channel, level);
    },
    steps: async (page) => {
      await page.click('Actions for the dashboard');
      await page.click('Edit');
      await page.waitFor('Add a card');
    },
    crop: '.editor',
  },
  {
    file: 'audio.png',
    path: '/settings/audio',
    sound: { client: randomBytes(16).toString('hex'), name: 'Living room tablet', isOn: true },
    // The click also lets the browser play, without which it counts as absent.
    steps: async (page) => {
      await page.waitForText('Living room tablet');
      await page.click({ css: '.card-title', text: 'Server' });
    },
    crop: [{ css: '.content .card', text: 'Play a test sound' }, { css: '.content .card', text: 'Living room tablet' }],
  },

  // --- Automations and blueprints
  { file: 'automation-editor.png', path: '/automations/evening/edit', crop: '.form' },
  { file: 'automation-text.png', path: '/automations/evening/edit', steps: (page) => page.click({ css: '.modes button', text: 'Text' }), crop: '.form' },
  {
    file: 'blueprint-import.png',
    path: '/blueprints',
    steps: async (page) => {
      await page.click('Import');
      await page.fill({ css: `${DIALOG} input` }, BLUEPRINT);
      await page.click('Continue');
      await page.waitForText('Number of waves');
      // It takes the height it finds, far more than the page can show: fourteen whole lines are enough.
      await page.run(`document.querySelector('${DIALOG} .sheet').style.maxHeight = '293px'`);
    },
    crop: DIALOG,
  },
  {
    file: 'blueprint-use.png',
    path: '/new-automation?blueprint=evening_waves',
    prepare: async ({ alex }) => {
      const { hash } = await alex.call('POST', '/blueprint-previews', { address: BLUEPRINT });
      await alex.call('POST', '/blueprint-imports', { address: BLUEPRINT, hash });
    },
    steps: async (page) => {
      await page.fill({ css: '.form input' }, 'Weekend waves');
      for (const [nth, choice] of [[1, 'Virtual box'], [2, 'Channel A']]) {
        await page.click({ css: '.form .v-select .v-field', nth });
        await page.click({ css: '.v-list-item', text: choice });
      }
    },
    crop: '.form',
  },
  {
    file: 'blueprint-update.png',
    path: '/blueprints/evening_waves',
    prepare: async ({ alex, github }) => {
      await alex.call('POST', '/automations', { name: 'Weekend waves', text: 'blueprint: evening_waves\nwith:\n  channel: virtual_box.channel_a\n  highest: 25\n' });
      changeBlueprint(github);
    },
    steps: async (page) => {
      await page.click({ css: '.content button', text: 'Check for a new version' });
      await page.waitForText('Automations saved again');
    },
    crop: DIALOG,
  },

  // --- Settings
  {
    file: 'catalogue.png',
    path: '/settings/integrations',
    prepare: ({ alex }) => alex.call('POST', '/store/check'),
    steps: (page) => page.waitForText('rubtatex/nexum-plus-airbox'),
    crop: [{ css: '.catalog > *', text: 'SlvCtrl+ components' }, { css: '.content section', text: 'rubtatex/nexum-plus-airbox' }],
  },
  {
    file: 'integration-install.png',
    path: '/settings/integrations',
    steps: async (page) => {
      await page.click('Install Airbox');
      await page.waitForText('Its code runs with all the rights of the server.');
    },
    crop: DIALOG,
  },
  { file: 'mcp.png', path: '/settings/system', prepare: ({ alex }) => alex.call('PATCH', '/mcp/settings', { enabled: true }), crop: { css: '.content .card', text: 'MCP server' } },
  {
    file: 'update.png',
    path: '/settings/system',
    prepare: ({ alex }) => alex.call('POST', '/system/update/check'),
    steps: (page) => page.waitForText('Release notes'),
    crop: { css: '.content .card', text: 'Installed version' },
  },
  { file: 'users.png', path: '/settings/users', crop: '.content > .page' },
  { file: 'role.png', path: '/settings/users', steps: (page) => page.click('Edit Partner'), crop: DIALOG },
  {
    file: 'token-new.png',
    path: '/settings/account',
    steps: async (page) => {
      await page.click('Create a token');
      await page.click({ css: `${DIALOG} button`, text: 'MCP' });
      await page.fill({ css: `${DIALOG} input[type=text]` }, 'Assistant');
      for (const right of ['See the devices', 'Stop everything', 'Read the log and the history']) await page.click({ css: `${DIALOG} label`, text: right });
    },
    crop: DIALOG,
  },
];

/** A dashboard with nothing but the box. */
async function showWholeBox(alex) {
  const { id, revision } = await alex.call('POST', '/dashboards', { name: 'Box' });
  await alex.call('PUT', `/dashboards/${id}/layout`, { revision, sections: [{ cards: [{ type: 'device', size: 'wide', device: 'virtual_box' }] }] });
}
