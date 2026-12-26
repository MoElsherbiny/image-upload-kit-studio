import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { preview } from 'vite';
import sharp from 'sharp';
import handler from '../api/upload.ts';

const kit = JSON.parse(await readFile('node_modules/img-upload-kit/package.json','utf8'));
const site = JSON.parse(await readFile('package.json','utf8'));
assert.equal(site.version, kit.version);
assert.equal(site.dependencies[kit.name], kit.version);
const lock = JSON.parse(await readFile('package-lock.json', 'utf8'));
const installed = lock.packages['node_modules/' + kit.name];
assert.equal(installed.version, kit.version);
assert.equal(installed.resolved, `https://registry.npmjs.org/${kit.name}/-/${kit.name}-${kit.version}.tgz`);
assert.match(installed.integrity, /^sha512-/);
const api = createServer(handler);
const app = await preview({ preview: { host:'127.0.0.1', port:0, open:false } });
try {
  api.listen(0, '127.0.0.1');
  await once(api,'listening');
  const base = 'http://127.0.0.1:' + app.httpServer.address().port;
  const shell = await (await fetch(base)).text();
  const entry = shell.match(/<script[^>]+src="([^"]+\.js)"/)?.[1];
  assert.ok(entry);
  const bundle = await (await fetch(new URL(entry,base))).text();
  assert.ok(bundle.includes(kit.version));
  assert.ok(bundle.includes('--electron'));
  assert.ok(bundle.includes('ELECTRON.md'));
  const png = await sharp({
    create: {width: 960, height: 640, channels:3, background:'#2375bd'},
  }).png().toBuffer();
  for (const origin of [base, 'http://127.0.0.1:' + api.address().port]) {
    const upload = async bytes => {
      const body = new FormData();
      body.set('file', new Blob([bytes], {type:'image/png'}),'photo.png');
      body.set('preset','hero');
      body.set('outputFormat','webp');
      body.set('quality','85');
      return fetch(origin+'/api/upload',{method:'POST',body});
    };
    const reply = await upload(png);
    const image = await reply.json();
    assert.equal(reply.status,200,JSON.stringify(image).slice(0,180));
    assert.match(image.blurColor,/^#[a-f0-9]{6}$/i);
    assert.match(image.blurDataUrl,/^data:image\/webp;base64,/);
    assert.ok(image.blurHash);
    const bytes = origin === base
      ? Buffer.from(await (await fetch(new URL(image.url,base))).arrayBuffer())
      : Buffer.from(image.inlineBase64,'base64');
    const meta = await sharp(bytes).metadata();
    assert.equal(meta.width,image.width);
    assert.equal(meta.format,'webp');
    assert.equal(bytes.length,image.size);
    const invalid = await upload('not an image');
    assert.ok(invalid.status >= 400 && invalid.status < 500);
    console.log(origin === base ? 'Vite preview passed' : 'Serverless handler passed');
  }
} finally {
  api.close();
  await app.close();
}
