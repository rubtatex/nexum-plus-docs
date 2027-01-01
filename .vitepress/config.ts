import { defineConfig } from 'vitepress';

/** Where the site is served: `/` for a domain of its own, `/<name of the repository>/` on github.io. */
const base = process.env.DOCS_BASE || '/nexum-plus-docs/';

export default defineConfig({
  base,
  lang: 'en',
  title: 'Nexum+',
  description: 'Documentation of Nexum+, a self-hosted server that drives connected adult devices.',
  srcExclude: ['README.md', 'scripts/**'],
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }],
    ['meta', { name: 'theme-color', content: '#00bd7e' }],
  ],
  themeConfig: {
    logo: { src: '/logo.svg', alt: '' },
    search: { provider: 'local' },
    outline: [2, 3],
    nav: [
      { text: 'Using', link: '/guide/what-it-is', activeMatch: '/guide/' },
      { text: 'Integrations', link: '/integrations/', activeMatch: '/integrations/' },
      { text: 'Developing', link: '/develop/', activeMatch: '/develop/' },
    ],
    sidebar: [
      {
        text: 'Start',
        items: [
          { text: 'What it is', link: '/guide/what-it-is' },
          { text: 'Install', link: '/guide/install' },
          { text: 'First visit', link: '/guide/first-visit' },
          { text: 'Coming from SlvCtrl+', link: '/guide/from-slvctrl' },
        ],
      },
      {
        text: 'Use',
        items: [
          { text: 'Safety', link: '/guide/safety' },
          { text: 'Devices', link: '/guide/devices' },
          { text: 'Dashboards', link: '/guide/dashboards' },
          { text: 'Sound', link: '/guide/audio' },
          { text: 'Automations', link: '/guide/automations' },
          { text: 'Rules reference', link: '/guide/rules' },
          { text: 'Scripts reference', link: '/guide/scripts' },
          { text: 'Blueprints', link: '/guide/blueprints' },
          { text: 'Community integrations', link: '/guide/community' },
          { text: 'AI assistants (MCP)', link: '/guide/assistants' },
        ],
      },
      {
        text: 'Look after the server',
        items: [
          { text: 'Accounts and tokens', link: '/guide/accounts' },
          { text: 'Log and history', link: '/guide/history' },
          { text: 'Updates and backups', link: '/guide/updates' },
          { text: 'Settings of the service', link: '/guide/settings' },
          { text: 'Troubleshooting', link: '/guide/troubleshooting' },
        ],
      },
      {
        text: 'Official integrations',
        items: [
          { text: 'Overview', link: '/integrations/' },
          { text: 'Buttplug (Intiface)', link: '/integrations/buttplug' },
          { text: 'DG-LAB Coyote', link: '/integrations/dglab-coyote' },
          { text: 'E-Stim Systems 2B', link: '/integrations/estim-2b' },
          { text: 'Erostek ET-312', link: '/integrations/et312' },
          { text: 'SlvCtrl+ components', link: '/integrations/slvctrl-components' },
          { text: 'ZC95', link: '/integrations/zc95' },
          { text: 'Voices', link: '/integrations/voices' },
          { text: 'Virtual device', link: '/integrations/virtual' },
        ],
      },
      {
        text: 'Write an integration',
        items: [
          { text: 'Start here', link: '/develop/' },
          { text: 'Manifest', link: '/develop/manifest' },
          { text: 'Configuration flow', link: '/develop/flow' },
          { text: 'Devices and capabilities', link: '/develop/devices' },
          { text: 'Reaching the hardware', link: '/develop/transports' },
          { text: 'Patterns', link: '/develop/patterns' },
          { text: 'Cards', link: '/develop/cards' },
          { text: 'Sound', link: '/develop/audio' },
          { text: 'Translations', link: '/develop/translations' },
          { text: 'Tests', link: '/develop/testing' },
          { text: 'Pack and publish', link: '/develop/publishing' },
          { text: 'SDK versions', link: '/develop/sdk' },
        ],
      },
      {
        text: 'Write a client',
        items: [
          { text: 'HTTP API', link: '/develop/api' },
          { text: 'Realtime', link: '/develop/realtime' },
        ],
      },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/rubtatex/nexum-plus' }],
  },
});
