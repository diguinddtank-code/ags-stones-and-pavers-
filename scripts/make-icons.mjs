// Builds the favicon set from public/brand/icon-1024.png:  node scripts/make-icons.mjs
import fs from 'node:fs';
import sharp from 'sharp';

const src = 'public/brand/icon-1024.png';
const png = (size) => sharp(src).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

for (const [file, size] of [
  ['favicon-48.png', 48],
  ['favicon-96.png', 96],
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
]) fs.writeFileSync(`public/${file}`, await png(size));

// favicon.ico: PNG-encoded entries for 16, 32 and 48 px.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(png));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const at = 6 + i * 16;
  header.writeUInt8(s, at);
  header.writeUInt8(s, at + 1);
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(images[i].length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
});
fs.writeFileSync('public/favicon.ico', Buffer.concat([header, ...images]));
