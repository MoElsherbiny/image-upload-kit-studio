/** Brand identity & links used across the demo. */
export const BRAND = {
  name: 'buildwithsherbo',
  author: 'Mohamed Elsherbiny',
  site: 'https://www.buildwithsherbo.com/',
  github: 'https://github.com/MoElsherbiny',
  logo: '/brand/logo-mark-112.webp',
} as const;

/** The published npm package (import paths match the live unscoped npm package). */
declare const __KIT_VERSION__: string;
const repo = 'https://github.com/MoElsherbiny/image-upload-kit';
const tag = 'v' + __KIT_VERSION__;
export const PKG = {
  name: 'img-upload-kit',
  version: __KIT_VERSION__,
  npm: 'https://www.npmjs.com/package/img-upload-kit/v/' + __KIT_VERSION__,
  repo,
  docs: repo + '/tree/' + tag + '#readme',
  releases: repo + '/releases/tag/' + tag,
  security: repo + '/blob/' + tag + '/docs/SECURITY_GUIDE.md',
  cli: repo + '/blob/' + tag + '/docs/CLI.md',
  desktop: repo + '/blob/' + tag + '/docs/ELECTRON.md',
  example: repo + '/tree/' + tag + '/examples/electron',
} as const;

export const INSTALL_COMMANDS = {
  cli: `npx ${PKG.name}@${PKG.version} init`,
  npm: `npm i ${PKG.name}@${PKG.version}`,
  pnpm: `pnpm add ${PKG.name}@${PKG.version}`,
  yarn: `yarn add ${PKG.name}@${PKG.version}`,
  bun: `bun add ${PKG.name}@${PKG.version}`,
} as const;

export type PackageManager = keyof typeof INSTALL_COMMANDS;
