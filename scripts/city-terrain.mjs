// Measures how steep the land is around each city we serve, for lib/cities.ts.
// Usage: node scripts/city-terrain.mjs
//
// Elevation: Terrain Tiles on AWS Open Data (USGS 3DEP in this area), zoom 13,
// about 16 m per pixel at this latitude. For every pixel within RADIUS_MILES of the
// middle of the city it computes the slope, then prints the share of land at 10%
// or steeper (a 1 ft rise in 10 ft) and the difference between low and high ground.
// Pixels this size smooth out small banks, so real yards can be steeper.
import fs from 'node:fs';
import sharp from 'sharp';

const Z = 13;
const RADIUS_MILES = 3;
const N = 2 ** Z;
const RAD = Math.PI / 180;
const source = fs.readFileSync(new URL('../lib/cities.ts', import.meta.url), 'utf8');
const cities = [...source.matchAll(/id: '([^']+)'.*?lat: ([-\d.]+), lng: ([-\d.]+)/g)].map((m) => ({ id: m[1], lat: +m[2], lng: +m[3] }));

const tiles = new Map();
const tile = (x, y) => {
  const key = `${x}/${y}`;
  if (!tiles.has(key)) tiles.set(key, (async () => {
    const res = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${key}.png`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`tile ${key}: ${res.status}`);
    const { data, info } = await sharp(Buffer.from(await res.arrayBuffer())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const elevation = new Float32Array(256 * 256);
    for (let i = 0; i < elevation.length; i++) {
      const p = i * info.channels;
      elevation[i] = data[p] * 256 + data[p + 1] + data[p + 2] / 256 - 32768;
    }
    return elevation;
  })());
  return tiles.get(key);
};

for (const c of cities) {
  const px = ((c.lng + 180) / 360) * N * 256;
  const py = ((1 - Math.asinh(Math.tan(c.lat * RAD)) / Math.PI) / 2) * N * 256;
  const metres = (40075016.7 * Math.cos(c.lat * RAD)) / (N * 256);
  const r = (RADIUS_MILES * 1609.34) / metres;
  const x0 = Math.floor((px - r - 1) / 256), x1 = Math.floor((px + r + 1) / 256);
  const y0 = Math.floor((py - r - 1) / 256), y1 = Math.floor((py + r + 1) / 256);
  const grid = new Map();
  await Promise.all(Array.from({ length: (x1 - x0 + 1) * (y1 - y0 + 1) }, async (_, i) => {
    const x = x0 + (i % (x1 - x0 + 1)), y = y0 + Math.floor(i / (x1 - x0 + 1));
    grid.set(`${x}/${y}`, await tile(x, y));
  }));
  const at = (x, y) => grid.get(`${x >> 8}/${y >> 8}`)[(y & 255) * 256 + (x & 255)];
  let count = 0, steep = 0;
  const heights = [];
  for (let y = Math.ceil(py - r); y <= py + r; y++) for (let x = Math.ceil(px - r); x <= px + r; x++) {
    if ((x - px) ** 2 + (y - py) ** 2 > r * r) continue;
    const slope = Math.hypot(at(x + 1, y) - at(x - 1, y), at(x, y + 1) - at(x, y - 1)) / (2 * metres);
    count++;
    if (slope >= 0.1) steep++;
    heights.push(at(x, y));
  }
  heights.sort((a, b) => a - b);
  const feet = (heights[Math.floor(count * 0.99)] - heights[Math.floor(count * 0.01)]) * 3.28084;
  console.log(`${c.id.padEnd(14)} slope10: ${Math.round((100 * steep) / count)}%  relief: ${Math.round(feet / 10) * 10} ft  (${count} points)`);
}
