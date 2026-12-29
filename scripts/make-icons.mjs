// Builds the favicon set from the real logo:  node scripts/make-icons.mjs
// The icons show the AGS lettering of public/brand/ags-logo.png on the site's dark color.
// "Stones & Pavers" is left out: it cannot be read at icon size.
import fs from 'node:fs';
import sharp from 'sharp';

const BG = '#1b1c1d';
const lettering = await sharp(await sharp('public/brand/ags-logo.png').extract({ left: 98, top: 8, width: 252, height: 137 }).png().toBuffer()).trim().png().toBuffer();

/** Browser-tab sizes get a wider crop and slightly heavier strokes, or the thin serifs fade out. */
const png = async (size) => {
  const small = size <= 48;
  const width = Math.round(size * (small ? 0.96 : 0.8));
  const mask = sharp(await sharp(lettering).resize({ width: width * (small ? 4 : 1), kernel: 'lanczos3' }).extractChannel('alpha').png().toBuffer());
  const alpha = small ? await sharp(await mask.blur(size <= 16 ? 1.6 : 1.4).linear(2.2, 0).png().toBuffer()).resize({ width }).toColourspace('b-w').raw().toBuffer({ resolveWithObject: true })
    : await mask.toColourspace('b-w').raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels } = alpha.info;
  const rgba = Buffer.alloc(w * h * 4, 255);
  for (let i = 0; i < w * h; i++) rgba[i * 4 + 3] = alpha.data[i * channels];
  return sharp({ create: { width: size, height: size, channels: 3, background: BG } })
    .composite([{ input: rgba, raw: { width: w, height: h, channels: 4 }, gravity: 'centre' }])
    .png({ compressionLevel: 9 }).toBuffer();
};

fs.writeFileSync('public/brand/icon-1024.png', await png(1024));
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
