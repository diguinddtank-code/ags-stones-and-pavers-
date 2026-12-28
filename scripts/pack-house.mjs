// Shrinks the models written by scripts/blender/house.py for the web: 16-bit positions,
// 8-bit normals and colors, meshopt compression (decoder ships with drei, no CDN).
//   node scripts/pack-house.mjs <in-dir> public/yard/models
import fs from 'node:fs';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt, prune, weld } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';

const [, , src, out] = process.argv;
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
for (const f of fs.readdirSync(src).filter((n) => n.endsWith('.glb'))) {
  const doc = await io.read(path.join(src, f));
  // no dedup(): it would merge the materials, and their names are how the page dresses them
  await doc.transform(weld(), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 15, quantizeNormal: 8, quantizeTexcoord: 16, quantizeColor: 8 }));
  await io.write(path.join(out, f), doc);
  console.log(f, (fs.statSync(path.join(src, f)).size / 1024) | 0, '->', (fs.statSync(path.join(out, f)).size / 1024) | 0, 'KB');
}
