// Composites single CC0 leaf photos (ambientCG LeafSet024, LeafSet022) into the
// twig cards used by scripts/blender/yard_models.py.
//   node scripts/make-foliage-cards.mjs <leaf-dir> <out-dir>
import sharp from 'sharp';
const [, , src, out] = process.argv;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const load = async (id) => {
  const c = await sharp(`${src}/${id}/${id}_1K-PNG_Color.png`).removeAlpha().toBuffer();
  const o = await sharp(`${src}/${id}/${id}_1K-PNG_Opacity.png`).greyscale().toBuffer();
  return sharp(c).joinChannel(o).png().toBuffer();
};
const grid = async (id, cols, rows, size) => {
  const sheet = await load(id);
  const { width, height } = await sharp(sheet).metadata();
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const part = await sharp(sheet).extract({ left: Math.floor((c * width) / cols), top: Math.floor((r * height) / rows), width: Math.floor(width / cols), height: Math.floor(height / rows) }).png().toBuffer();
    const cell = await sharp(await sharp(part).trim({ background: '#0000' }).png().toBuffer()).resize({ width: size, height: size, fit: 'inside' }).png().toBuffer();
    cells.push(cell);
  }
  return cells;
};
async function card(name, cells, { n, min, max, px = 512, spread, dark = 0.45, hue = 0, sat = 1, bright = 1, bg }) {
  const layers = [];
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * spread * px * (1 - t * 0.25);
    const s = Math.round((min + rnd() * (max - min)) * px);
    const cell = cells[Math.floor(rnd() * cells.length)];
    const lit = dark + (1 - dark) * (0.35 + 0.65 * t) + (rnd() - 0.5) * 0.15;
    const buf = await sharp(await sharp(cell).resize({ width: s, height: s, fit: 'inside' }).modulate({ brightness: lit * bright, hue: hue + Math.round((rnd() - 0.5) * 14), saturation: sat }).toBuffer())
      .rotate((a * 180) / Math.PI + 90 + (rnd() - 0.5) * 70, { background: '#0000' }).png().toBuffer();
    const m = await sharp(buf).metadata();
    const left = Math.round(px / 2 + Math.cos(a) * d - m.width / 2), top = Math.round(px / 2 + Math.sin(a) * d - m.height / 2);
    layers.push({ input: buf, left: Math.max(0, Math.min(px - m.width, left)), top: Math.max(0, Math.min(px - m.height, top)) });
  }
  const img = await sharp({ create: { width: px, height: px, channels: 4, background: '#0000' } }).composite(layers).png().toBuffer();
  // Bleed leaf color under the transparent area so mipmaps don't grow dark halos.
  const rgb = await sharp({ create: { width: px, height: px, channels: 3, background: bg } }).composite([{ input: img }]).removeAlpha().png().toBuffer();
  const alpha = await sharp(img).extractChannel(3).toBuffer();
  await sharp(rgb).joinChannel(alpha).png().toFile(`${out}/${name}.png`);
}
/** Loblolly pine: tufts of long needles, every needle a stroke. */
async function needles(name, px = 512) {
  const paths = [];
  for (let t = 0; t < 15; t++) {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()) * px * 0.24, cx = px / 2 + Math.cos(a) * d, cy = px / 2 + Math.sin(a) * d, lit = 0.55 + 0.6 * (t / 15);
    paths.push(`<path d="M${px / 2} ${px / 2}L${cx} ${cy}" stroke="#4d3a28" stroke-width="5"/>`);
    for (let i = 0; i < 80; i++) {
      const b = rnd() * 6.283, l = px * (0.13 + rnd() * 0.12), k = lit * (0.75 + rnd() * 0.45), bend = (rnd() - 0.5) * l * 0.35;
      const x = cx + Math.cos(b) * l, y = cy + Math.sin(b) * l, mx = (cx + x) / 2 - Math.sin(b) * bend, my = (cy + y) / 2 + Math.cos(b) * bend;
      paths.push(`<path d="M${cx} ${cy}Q${mx} ${my} ${x} ${y}" stroke="rgb(${[86, 112, 48].map((c) => Math.round(Math.min(255, c * k))).join()})" stroke-width="${2.6 + rnd() * 1.4}"/>`);
    }
  }
  const img = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" fill="none" stroke-linecap="round">${paths.join('')}</svg>`)).png().toBuffer();
  const rgb = await sharp({ create: { width: px, height: px, channels: 3, background: '#3c4e24' } }).composite([{ input: img }]).removeAlpha().png().toBuffer();
  await sharp(rgb).joinChannel(await sharp(img).extractChannel(3).toBuffer()).png().toFile(`${out}/${name}.png`);
}
const oak = await grid('LeafSet024', 3, 3, 300), glossy = await grid('LeafSet022', 3, 2, 300);
await card('oak', oak, { n: 210, min: 0.075, max: 0.13, spread: 0.43, sat: 0.85, bright: 0.8, bg: '#33491f' });
await needles('pine');
await card('boxwood', glossy, { n: 330, min: 0.045, max: 0.08, spread: 0.46, sat: 0.9, bright: 0.74, bg: '#2b4220' });
