// Turns raw CC0 downloads into the jointless stone surfaces of the 3D Yard Studio.
//
//   node scripts/prepare-stone-assets.mjs <download-dir>
//
//   <download-dir>/acg/<AssetId>/<AssetId>_1K-JPG_*.jpg   ambientCG, https://ambientcg.com (CC0)
//   <download-dir>/ph/tex/<id>/{diff,nor,arm}.jpg         Poly Haven, https://polyhaven.com (CC0)
//
// Joints are geometry in the studio, so these maps hold only the face of a stone.
// Color is neutralized to a common brightness: the hue of every single stone comes
// from its vertex color (lib/yardDesign.ts → blends).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const src = process.argv[2];
if (!src) throw new Error('usage: node scripts/prepare-stone-assets.mjs <download-dir>');
const out = path.join(process.cwd(), 'public', 'yard', 'stone');

// name: [source, kept saturation, target mean (sRGB 0-255), contrast, size]
const SETS = {
  paver: ['acg/Concrete034', 0.3, 200, 1.5, 512],
  granite: ['acg/Granite002A', 0.25, 190, 0.8, 512],
  travertine: ['acg/Travertine009', 0.55, 205, 1.15, 1024],
  marble: ['acg/Marble012', 0.4, 215, 1, 1024],
  split: ['acg/Rock058', 0.25, 190, 0.62, 1024],
  ledge: ['acg/Rock030', 0.4, 180, 0.95, 1024],
  cleft: ['ph/tex/sandstone_cracks', 0.25, 198, 1, 1024],
  lawn: ['acg/Grass001', 1, 0, 1, 1024],
  wood: ['acg/Wood049', 0.35, 185, 1.1, 512, 'upright'],
  gravel: ['acg/Gravel023', 0.6, 0, 1, 512],
  soil: ['ph/tex/red_mud_stones', 1, 0, 1, 1024],
  brick: ['ph/tex/red_brick_03', 1, 0, 1, 1024],
};

const files = (s) => {
  const dir = path.join(src, s);
  if (s.startsWith('ph/')) return { diff: `${dir}/diff.jpg`, nor: `${dir}/nor.jpg`, arm: `${dir}/arm.jpg` };
  const p = `${dir}/${path.basename(s)}_1K-JPG_`;
  const opt = (n) => (fs.existsSync(p + n) ? p + n : null);
  return { diff: `${p}Color.jpg`, nor: `${p}NormalGL.jpg`, rough: `${p}Roughness.jpg`, ao: opt('AmbientOcclusion.jpg') };
};

await Promise.all(Object.entries(SETS).map(async ([name, [s, sat, mean, contrast, size, upright]]) => {
  const f = files(s);
  const dir = path.join(out, name);
  fs.mkdirSync(dir, { recursive: true });
  let diff = sharp(f.diff).resize(size, size);
  if (mean) {
    const { channels } = await sharp(await sharp(f.diff).modulate({ saturation: sat }).toBuffer()).stats();
    const m = channels.slice(0, 3).map((c) => c.mean);
    // Pull each channel's mean to the target, keep the texture's own variation around it.
    const gain = m.map((v) => (contrast * mean) / Math.max(v, 40));
    diff = sharp(await sharp(f.diff).resize(size, size).modulate({ saturation: sat }).toBuffer())
      .linear(gain, m.map((v, i) => mean - gain[i] * v));
  }
  await diff.webp({ quality: 80, effort: 5 }).toFile(`${dir}/diff.webp`);
  await sharp(f.nor).resize(size, size).webp({ quality: 76, effort: 6 }).toFile(`${dir}/nor.webp`);
  // Same packing as Poly Haven: R = occlusion, G = roughness, B = metalness.
  if (f.arm) await sharp(f.arm).resize(size, size).webp({ quality: 62, effort: 6 }).toFile(`${dir}/arm.webp`);
  else {
    const gray = (p) => sharp(p).resize(size, size).greyscale().raw().toBuffer();
    const n = size * size;
    const r = await gray(f.rough);
    const ao = f.ao ? await gray(f.ao) : Buffer.alloc(n, 255);
    const px = Buffer.alloc(n * 3);
    for (let i = 0; i < n; i++) { px[i * 3] = ao[i]; px[i * 3 + 1] = r[i]; }
    await sharp(px, { raw: { width: size, height: size, channels: 3 } }).webp({ quality: 62, effort: 6 }).toFile(`${dir}/arm.webp`);
  }
}));
// Grain runs up every board: turn the scan a quarter, and its normals with it.
for (const [name, set] of Object.entries(SETS)) {
  if (set[5] !== 'upright') continue;
  for (const map of ['diff', 'nor', 'arm']) {
    const f = path.join(out, name, `${map}.webp`);
    let img = sharp(await sharp(fs.readFileSync(f)).rotate(90).removeAlpha().toBuffer());
    if (map === 'nor') {
      const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
      for (let i = 0; i < data.length; i += 3) { const x = data[i]; data[i] = data[i + 1]; data[i + 1] = 255 - x; }
      img = sharp(data, { raw: info });
    }
    fs.writeFileSync(f, await img.webp({ quality: 82 }).toBuffer());
  }
}
// Backdrop surfaces nobody studies up close: half size is a quarter of the graphics memory.
for (const [name, id] of [['asphalt', 'asphalt_02'], ['concrete', 'brushed_concrete_03'], ['mulch', 'yellow_flower_mulch']]) {
  fs.mkdirSync(path.join(out, name), { recursive: true });
  for (const map of ['diff', 'nor', 'arm']) {
    const f = `${src}/ph/tex/${id}/${map}.jpg`;
    await sharp(f).resize(512, 512).webp({ quality: 80 }).toFile(path.join(out, name, `${map}.webp`));
  }
}
// Small grey swatches for the stone picker.
for (const name of Object.keys(SETS)) await sharp(path.join(out, name, 'diff.webp')).resize(192, 192).greyscale().webp({ quality: 62 }).toFile(path.join(out, name, 'chip.webp'));
console.log('stone surfaces ready in public/yard/stone');
