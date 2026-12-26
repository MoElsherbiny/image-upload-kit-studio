import sharp from 'sharp';
import path from 'node:path';

// The lab tile displays at about 300 CSS pixels. Keep the larger variants at the SDK quality.
export async function encodeLabPreview(buffer, data, root) {
  const tile = data.variants?.find(item => item.width === 320);
  if (!tile || data.format !== 'avif') return;
  const file = path.resolve(root, '.' + tile.url);
  if (!file.startsWith(path.resolve(root) + path.sep)) throw new Error('Unexpected thumbnail path');
  const info = await sharp(buffer).rotate().resize(tile.width, tile.height).avif({ quality: 60 }).toFile(file);
  tile.size = info.size;
}
