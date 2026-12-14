/** Brand identity & links used across the demo. */
export const BRAND = {
  name: 'buildwithsherbo',
  author: 'Mohamed Elsherbiny',
  site: 'https://www.buildwithsherbo.com/',
  github: 'https://github.com/MoElsherbiny',
  logo: '/brand/logo-mark.png',
} as const;

/** The published npm package (import paths match the live unscoped npm package). */
export const PKG = {
  name: 'img-upload-kit',
  version: '2.3.0',
  npm: 'https://www.npmjs.com/package/img-upload-kit',
  repo: 'https://github.com/MoElsherbiny/image-upload-kit',
  docs: 'https://github.com/MoElsherbiny/image-upload-kit#readme',
  releases: 'https://github.com/MoElsherbiny/image-upload-kit/releases/tag/v2.3.0',
  security: 'https://github.com/MoElsherbiny/image-upload-kit/blob/main/docs/SECURITY_GUIDE.md',
} as const;

export const INSTALL_COMMANDS = {
  cli: `npx ${PKG.name}@latest init`,
  npm: `npm i ${PKG.name}`,
  pnpm: `pnpm add ${PKG.name}`,
  yarn: `yarn add ${PKG.name}`,
  bun: `bun add ${PKG.name}`,
} as const;

export type PackageManager = keyof typeof INSTALL_COMMANDS;
