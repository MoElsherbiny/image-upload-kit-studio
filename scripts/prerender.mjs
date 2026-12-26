import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

// Generate static content from the same components and installed SDK as the browser.
const server = await createServer({
  mode: 'production',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
});
try {
  const { App } = await server.ssrLoadModule('/src/App.tsx');
  const markup = renderToString(createElement(App));
  const template = await readFile('dist/index.html', 'utf8');
  const style = template.match(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/);
  if (!style || !template.includes('<div id="root"></div>')) throw new Error('Missing entry CSS or root.');
  const css = await readFile('dist' + style[1], 'utf8');
  const html = template
    .replace(style[0], () => `<style>${css}</style>`)
    .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`);
  await writeFile('dist/index.html', html);
} finally {
  await server.close();
}
