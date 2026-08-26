import type { DefaultTheme } from 'vitepress'

/** Top navigation for the English locale. */
export const navEn: DefaultTheme.NavItem[] = [
  { text: 'Guide', link: '/en/guide/introduction', activeMatch: '^/en/guide/' },
  { text: 'Plugin Dev', link: '/en/plugin/', activeMatch: '^/en/plugin/' },
  { text: 'Contributing', link: '/en/contributing/', activeMatch: '^/en/contributing/' },
  { text: 'Download', link: 'https://github.com/HaruPlan/note-rang/releases' },
]

/** Sidebar for the English locale. Mirrors the Korean structure under /en/. */
export const sidebarEn: DefaultTheme.Sidebar = {
  '/en/guide/': [
    {
      text: 'Getting Started',
      collapsed: false,
      items: [
        { text: 'Introduction', link: '/en/guide/introduction' },
        { text: 'Installation', link: '/en/guide/installation' },
        { text: 'Getting Started', link: '/en/guide/getting-started' },
      ],
    },
    {
      text: 'Using Note Rang',
      collapsed: false,
      items: [
        { text: 'Note Window', link: '/en/guide/note-window' },
        { text: 'Editing', link: '/en/guide/editing' },
        { text: 'Markdown Syntax', link: '/en/guide/markdown-syntax' },
        { text: 'Note List & Search', link: '/en/guide/panel' },
        { text: 'Toolbar Layout', link: '/en/guide/toolbar' },
        { text: 'Themes & Colors', link: '/en/guide/themes' },
        { text: 'Shortcuts & Tray', link: '/en/guide/shortcuts' },
        { text: 'Settings Reference', link: '/en/guide/settings' },
        { text: 'Storage & Backup', link: '/en/guide/storage' },
      ],
    },
    {
      text: 'Plugins',
      collapsed: false,
      items: [
        { text: 'Using Plugins', link: '/en/guide/plugins' },
        { text: 'Bundled Plugins', link: '/en/guide/bundled-plugins' },
        { text: 'FAQ & Troubleshooting', link: '/en/guide/faq' },
      ],
    },
  ],
  '/en/plugin/': [
    {
      text: 'Plugin Development',
      collapsed: false,
      items: [
        { text: 'Overview', link: '/en/plugin/' },
        { text: 'Features', link: '/en/plugin/features' },
        {
          text: 'Authoring Guide',
          collapsed: true,
          link: '/en/plugin/authoring/',
          items: [
            { text: 'Where to Start & Folder Layout', link: '/en/plugin/authoring/01-start' },
            { text: 'manifest.json', link: '/en/plugin/authoring/02-manifest' },
            { text: 'Permissions & Call Table', link: '/en/plugin/authoring/03-permissions' },
            { text: 'main.js — memo.* API', link: '/en/plugin/authoring/04-api-basics' },
            { text: 'editor · ui', link: '/en/plugin/authoring/05-editor-ui' },
            {
              text: 'Menus, Selection Actions & Window Context',
              link: '/en/plugin/authoring/06-menus-window',
            },
            { text: 'notes · network · Capabilities', link: '/en/plugin/authoring/07-notes-network' },
            { text: 'events · commands · storage', link: '/en/plugin/authoring/08-events-storage' },
            {
              text: 'contributes, Inline Patterns & Security',
              link: '/en/plugin/authoring/09-contributes-patterns',
            },
            { text: 'Tools — CLI Workflow & Install', link: '/en/plugin/authoring/10-tools-install' },
          ],
        },
        { text: 'Authoring for AI', link: '/en/plugin/authoring-for-ai' },
        { text: 'Examples', link: '/en/plugin/examples' },
        { text: 'Manifest Reference', link: '/en/plugin/manifest' },
        { text: 'API Reference', link: '/en/plugin/api-reference' },
        { text: 'memo-plugin CLI', link: '/en/plugin/cli' },
      ],
    },
  ],
  '/en/contributing/': [
    {
      text: 'Contributing',
      collapsed: false,
      items: [
        { text: 'Overview', link: '/en/contributing/' },
        { text: 'Code Style', link: '/en/contributing/style' },
        { text: 'i18n', link: '/en/contributing/i18n' },
        { text: 'Settings Architecture', link: '/en/contributing/architecture' },
        { text: 'Release', link: '/en/contributing/release' },
      ],
    },
  ],
}
