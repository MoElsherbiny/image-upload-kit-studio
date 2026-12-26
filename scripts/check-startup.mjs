import { gzipSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const page = await readFile('dist/index.html', 'utf8');
assert.match(page, /<h1[ >]/, 'The heading should render without JavaScript');
for (const id of ['studio', 'lab', 'electron', 'get-started']) {
  assert.ok(page.includes(`id="${id}"`), `Missing prerendered #${id}`);
}
assert.ok(!page.includes('rel="stylesheet"'), 'Keep the initial styles inline');
assert.ok(!page.includes('<!--$!-->'), 'Unexpected server rendering fallback');
assert.ok(!page.includes('fonts.googleapis.com'));

const entries = [...page.matchAll(/<(?:script|link)\b[^>]*?(?:href|src)="(\/assets\/[^"]+\.js)"/g)];
assert.ok(entries.length);
let bytes = 0;
for (const [, path] of entries) {
  assert.doesNotMatch(path, /ImageStageOutput|PipelineOutput|UploadUiOutput|highlight.worker|confetti/);
  bytes += gzipSync(await readFile('dist' + path)).byteLength;
}
const htmlBytes = gzipSync(page).byteLength;
console.log('Initial gzip bytes', { htmlBytes, scriptBytes: bytes });
assert.ok(bytes < 175 * 1024, 'Initial JavaScript exceeds 175 KiB compressed');
assert.ok(htmlBytes < 38 * 1024, 'Initial HTML and CSS exceed 38 KiB compressed');
