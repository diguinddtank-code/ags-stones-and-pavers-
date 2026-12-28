import * as THREE from 'three';
import polygonClipping from 'polygon-clipping';
import type { Blend } from '../../lib/yardDesign';
import { offset, signedArea, type P } from './geo';

/*
 * The mason of the studio. Every paver, wall block, cap and coping piece is its
 * own solid: laid in a real pattern, cut where it meets a border, chamfered,
 * given its own tone and its own patch of the photographed stone.
 * Coordinates are world meters: x, y up, z toward the street.
 */

export const FT = 0.3048;

/** Deterministic noise: the same design always lays the same stones. */
export const hash = (a: number, b = 0, c = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
export function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const smoothNoise = (x: number, y: number, s: number) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const f = (t: number) => t * t * (3 - 2 * t);
  const u = f(x - xi), v = f(y - yi);
  return (
    (hash(xi, yi, s) * (1 - u) + hash(xi + 1, yi, s) * u) * (1 - v) +
    (hash(xi, yi + 1, s) * (1 - u) + hash(xi + 1, yi + 1, s) * u) * v
  );
};

const toneCache = new Map<string, THREE.Color>();
const tone = (hex: string) => {
  let c = toneCache.get(hex);
  if (!c) toneCache.set(hex, (c = new THREE.Color(hex)));
  return c;
};

interface PieceOpts {
  chamfer?: number;
  /** 0..1 position in the laying sequence. */
  order?: number;
  seed?: number;
  /** Rotation of the stone's grain. */
  grain?: number;
}

/** Collects stones into one mesh. */
export class Stones {
  private p: number[] = [];
  private n: number[] = [];
  private t: number[] = [];
  private c: number[] = [];
  private o: number[] = [];
  private i: number[] = [];
  count = 0;

  constructor(private blend: Blend) {}

  private vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, c: THREE.Color, k: number, order: number) {
    this.p.push(x, y, z);
    this.n.push(nx, ny, nz);
    this.t.push(u, v);
    this.c.push(c.r * k, c.g * k, c.b * k);
    this.o.push(order);
    return this.p.length / 3 - 1;
  }

  private pick(seed: number): [THREE.Color, number] {
    const { tones } = this.blend;
    return [tone(tones[Math.floor(hash(seed, 1.7) * tones.length) % tones.length]), 0.93 + hash(seed, 9.1) * 0.14];
  }

  /** A flat-topped stone from any plan outline (convex or cut). */
  prism(poly: P[], y0: number, y1: number, opts: PieceOpts = {}) {
    if (poly.length < 3) return;
    let pts = poly;
    let area = signedArea(pts);
    if (Math.abs(area) < 0.0006) return;
    if (area > 0) {
      pts = [...pts].reverse();
      area = -area;
    }
    let per = 0;
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length];
      per += Math.hypot(b[0] - a[0], b[1] - a[1]);
    });
    const inr = (2 * -area) / per;
    const ch = Math.min(opts.chamfer ?? 0.004, inr * 0.3);
    const seed = opts.seed ?? this.count;
    const order = opts.order ?? 0;
    const [col, k] = this.pick(seed);
    const s = 1 / this.blend.scale;
    const rot = opts.grain ?? 0;
    const cr = Math.cos(rot) * s, sr = Math.sin(rot) * s;
    const ou = hash(seed, 3.3), ov = hash(seed, 5.9);
    const uv = (x: number, z: number): [number, number] => [x * cr - z * sr + ou, x * sr + z * cr + ov];

    const top = ch > 0.0008 ? offset(pts, -ch) : pts;
    const base = this.p.length / 3;
    top.forEach(([x, z]) => {
      const [u, v] = uv(x, z);
      this.vert(x, y1, z, 0, 1, 0, u, v, col, k, order);
    });
    if (pts.length <= 4) for (let a = 1; a < pts.length - 1; a++) this.i.push(base, base + a, base + a + 1);
    else {
      const flat = top.map(([x, z]) => new THREE.Vector2(x, z));
      THREE.ShapeUtils.triangulateShape(flat, []).forEach(([a, b, c]) => {
        const [A, B, C] = [top[a], top[b], top[c]];
        const w = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
        if (w < 0) this.i.push(base + a, base + b, base + c);
        else this.i.push(base + a, base + c, base + b);
      });
    }
    const yc = y1 - ch;
    for (let a = 0; a < pts.length; a++) {
      const b = (a + 1) % pts.length;
      const [ax, az] = pts[a];
      const [bx, bz] = pts[b];
      const l = Math.hypot(bx - ax, bz - az);
      if (l < 1e-5) continue;
      const nx = -(bz - az) / l, nz = (bx - ax) / l;
      const [ua, va] = uv(ax, az);
      const [ub, vb] = uv(bx, bz);
      if (top !== pts) {
        const q = 0.7071;
        const e = [
          this.vert(ax, yc, az, nx * q, q, nz * q, ua, va, col, k * 0.94, order),
          this.vert(bx, yc, bz, nx * q, q, nz * q, ub, vb, col, k * 0.94, order),
          this.vert(top[b][0], y1, top[b][1], nx * q, q, nz * q, ub + ch * s, vb, col, k, order),
          this.vert(top[a][0], y1, top[a][1], nx * q, q, nz * q, ua + ch * s, va, col, k, order),
        ];
        this.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
      }
      const h = (yc - y0) * s;
      const e = [
        this.vert(ax, y0, az, nx, 0, nz, ou, ov, col, k * 0.82, order),
        this.vert(bx, y0, bz, nx, 0, nz, ou + l * s, ov, col, k * 0.82, order),
        this.vert(bx, yc, bz, nx, 0, nz, ou + l * s, ov + h, col, k * 0.95, order),
        this.vert(ax, yc, az, nx, 0, nz, ou, ov + h, col, k * 0.95, order),
      ];
      this.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
    }
    this.count++;
  }

  /**
   * A wall stone. `a` → `b` is its front bottom edge in plan with the viewer's side
   * on the right-hand side of travel; the body runs `depth` behind it.
   * `rough` is how far the split face bulges out of plane, in meters.
   */
  block(a: P, b: P, y0: number, y1: number, depth: number, rough: number, opts: PieceOpts & { ends?: boolean } = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const H = y1 - y0;
    if (L < 0.01 || H < 0.01) return;
    const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
    // outward (toward the viewer) = right of travel in x/z with y up
    const fx = -tz, fz = tx;
    const seed = opts.seed ?? this.count;
    const order = opts.order ?? 0;
    const [col, k] = this.pick(seed);
    const s = 1 / this.blend.scale;
    const ou = hash(seed, 3.3), ov = hash(seed, 5.9);
    const nx = rough > 0.004 ? Math.max(3, Math.min(8, Math.round(L / 0.08))) : 1;
    const ny = rough > 0.004 ? Math.max(2, Math.min(4, Math.round(H / 0.05))) : 1;
    const ch = opts.chamfer ?? 0.006;
    const bulge = (u: number, v: number) => {
      if (rough <= 0.004) return 0;
      const edge = Math.min(1, Math.min(u * L, (1 - u) * L) / 0.03) * Math.min(1, Math.min(v * H, (1 - v) * H) / 0.025);
      const nse = smoothNoise(u * L * 9 + seed * 3.1, v * H * 11 + seed * 1.7, 3) * 0.65 + smoothNoise(u * L * 24 + seed, v * H * 26, 7) * 0.35;
      return rough * edge * (0.25 + nse);
    };
    const pt = (u: number, v: number): [number, number, number] => {
      const d = bulge(u, v);
      const inset = Math.min(u * L, (1 - u) * L, v * H, (1 - v) * H) < 1e-6 ? -ch : 0;
      return [a[0] + tx * u * L + fx * (d + inset), y0 + v * H, a[1] + tz * u * L + fz * (d + inset)];
    };
    const us = rough > 0.004 ? Array.from({ length: nx + 1 }, (_, i) => i / nx) : [0, ch / L, 1 - ch / L, 1];
    const vs = rough > 0.004 ? Array.from({ length: ny + 1 }, (_, i) => i / ny) : [0, ch / H, 1 - ch / H, 1];
    const grid: number[][] = [];
    for (let j = 0; j < vs.length; j++) {
      const row: number[] = [];
      for (let i = 0; i < us.length; i++) {
        const u = us[i], v = vs[j];
        const e = 0.012;
        const du = (bulge(Math.min(1, u + e / L), v) - bulge(Math.max(0, u - e / L), v)) / (2 * e) + (u === 0 ? 0.6 : u === 1 ? -0.6 : 0);
        const dv = (bulge(u, Math.min(1, v + e / H)) - bulge(u, Math.max(0, v - e / H))) / (2 * e) + (v === 0 ? 0.6 : v === 1 ? -0.6 : 0);
        let x = fx - tx * du, y = -dv, z = fz - tz * du;
        const l = Math.hypot(x, y, z);
        x /= l; y /= l; z /= l;
        const q = pt(u, v);
        const rim = u === 0 || u === 1 || v === 0 || v === 1 ? 0.86 : 1;
        row.push(this.vert(q[0], q[1], q[2], x, y, z, ou + u * L * s, ov + v * H * s, col, k * rim, order));
      }
      grid.push(row);
    }
    for (let j = 0; j < vs.length - 1; j++)
      for (let i = 0; i < us.length - 1; i++) {
        const [A, B, C, D] = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
        this.i.push(A, B, C, A, C, D);
      }
    // top ledge and short returns: what shows in the joints and where courses step back
    const back = (p: P): P => [p[0] - fx * depth, p[1] - fz * depth];
    const f = (p: P): P => [p[0] - fx * ch, p[1] - fz * ch];
    const [A, B] = [f(a), f(b)];
    const [Ab, Bb] = [back(a), back(b)];
    const quad = (v: [number, number, number][], n: [number, number, number], shade: number) => {
      const e = v.map(([x, y, z], q) => this.vert(x, y, z, ...n, ou + (q === 1 || q === 2 ? L * s : 0), ov + (q > 1 ? depth * s : 0), col, k * shade, order));
      this.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
    };
    quad([[A[0], y1, A[1]], [B[0], y1, B[1]], [Bb[0], y1, Bb[1]], [Ab[0], y1, Ab[1]]], [0, 1, 0], 0.95);
    const rd = opts.ends ? depth : Math.min(depth, 0.06);
    const Ar: P = [a[0] - fx * rd, a[1] - fz * rd], Br: P = [b[0] - fx * rd, b[1] - fz * rd];
    quad([[Ar[0], y0, Ar[1]], [A[0], y0, A[1]], [A[0], y1, A[1]], [Ar[0], y1, Ar[1]]], [-tx, 0, -tz], opts.ends ? 0.95 : 0.6);
    quad([[B[0], y0, B[1]], [Br[0], y0, Br[1]], [Br[0], y1, Br[1]], [B[0], y1, B[1]]], [tx, 0, tz], opts.ends ? 0.95 : 0.6);
    this.count++;
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aOrder', new THREE.Float32BufferAttribute(this.o, 1));
    g.setIndex(this.i);
    g.userData.stones = this.count;
    return g;
  }
}

/* =====================================================================
   Laying patterns: units in meters over a bounding box
   ===================================================================== */

type Box = [number, number, number, number]; // x0, z0, x1, z1
const IN = 0.0254;
const rectP = (x: number, z: number, w: number, d: number, j: number): P[] => {
  const h = j / 2;
  return [[x + h, z + h], [x + w - h, z + h], [x + w - h, z + d - h], [x + h, z + d - h]];
};

function running([x0, z0, x1, z1]: Box, w: number, d: number, joint: number, shift = 0.5) {
  const out: P[][] = [];
  let r = 0;
  for (let z = z0; z < z1; z += d, r++) for (let x = x0 - w * ((r * shift) % 1); x < x1; x += w) out.push(rectP(x, z, w, d, joint));
  return out;
}

/** True 90-degree herringbone from 1:2 units, turned 45 degrees for driveways. */
function herringbone(box: Box, u: number, joint: number) {
  const cx = (box[0] + box[2]) / 2, cz = (box[1] + box[3]) / 2;
  const R = Math.hypot(box[2] - box[0], box[3] - box[1]) / 2 + u * 3;
  const n = Math.ceil(R / u);
  const c = Math.SQRT1_2;
  const out: P[][] = [];
  const put = (gx: number, gz: number, w: number, d: number) => {
    const mx = (gx + w / 2) * u, mz = (gz + d / 2) * u;
    if (Math.hypot(mx, mz) > R) return;
    out.push(rectP(gx * u, gz * u, w * u, d * u, joint).map(([x, z]) => [cx + (x - z) * c, cz + (x + z) * c] as P));
  };
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const m = (((i - j) % 4) + 4) % 4;
      if (m === 0) put(i, j, 2, 1);
      else if (m === 2) put(i + 1, j, 1, 2);
    }
  return out;
}

function basket([x0, z0, x1, z1]: Box, u: number, joint: number) {
  const out: P[][] = [];
  let r = 0;
  for (let z = z0; z < z1; z += 2 * u, r++) {
    let c = 0;
    for (let x = x0; x < x1; x += 2 * u, c++)
      if ((r + c) % 2) out.push(rectP(x, z, 2 * u, u, joint), rectP(x, z + u, 2 * u, u, joint));
      else out.push(rectP(x, z, u, 2 * u, joint), rectP(x + u, z, u, 2 * u, joint));
  }
  return out;
}

/** Packs a set of module sizes on a grid without four corners meeting in long runs. */
function packed([x0, z0, x1, z1]: Box, cell: number, sizes: [number, number, number][], joint: number) {
  const W = Math.ceil((x1 - x0) / cell) + 1, D = Math.ceil((z1 - z0) / cell) + 1;
  const used = new Uint8Array(W * D);
  const r = rng(W * 7919 + D);
  const total = sizes.reduce((a, s) => a + s[2], 0);
  const out: P[][] = [];
  const fits = (i: number, j: number, w: number, d: number) => {
    if (i + w > W || j + d > D) return false;
    for (let b = 0; b < d; b++) for (let a = 0; a < w; a++) if (used[(j + b) * W + i + a]) return false;
    return true;
  };
  for (let j = 0; j < D; j++)
    for (let i = 0; i < W; i++) {
      if (used[j * W + i]) continue;
      let w = 1, d = 1;
      for (let tries = 0; tries < 7; tries++) {
        let pick = r() * total;
        const s = sizes.find((q) => (pick -= q[2]) <= 0) ?? sizes[0];
        const [sw, sd] = r() > 0.5 ? [s[0], s[1]] : [s[1], s[0]];
        if (fits(i, j, sw, sd)) { w = sw; d = sd; break; }
      }
      for (let b = 0; b < d; b++) for (let a = 0; a < w; a++) used[(j + b) * W + i + a] = 1;
      out.push(rectP(x0 + i * cell, z0 + j * cell, w * cell, d * cell, joint));
    }
  return out;
}

/** Irregular flagstone: relaxed cells whose shared edges become hand-cut joints. */
function flagstone([x0, z0, x1, z1]: Box, size: number, joint: number) {
  const W = Math.ceil((x1 - x0) / size) + 3, D = Math.ceil((z1 - z0) / size) + 3;
  const site = (i: number, j: number): P => [
    x0 + (i - 1 + 0.5 + (hash(i, j, 1) - 0.5) * 0.82 + (j % 2) * 0.5) * size,
    z0 + (j - 1 + 0.5 + (hash(i, j, 2) - 0.5) * 0.74) * size,
  ];
  const out: P[][] = [];
  for (let j = 0; j < D; j++)
    for (let i = 0; i < W; i++) {
      const c = site(i, j);
      let poly: P[] = rectP(c[0] - size * 1.6, c[1] - size * 1.6, size * 3.2, size * 3.2, 0);
      for (let b = -2; b <= 2; b++)
        for (let a = -2; a <= 2; a++) {
          if (!a && !b) continue;
          const q = site(i + a, j + b);
          const dx = q[0] - c[0], dz = q[1] - c[1];
          const l = Math.hypot(dx, dz);
          poly = halfPlane(poly, dx / l, dz / l, (c[0] * dx + c[1] * dz) / l + l / 2 - joint / 2);
        }
      // knock the corners off so cells read as broken stone, not as a diagram
      out.push(chip(poly, i * 31 + j));
    }
  return out;
}

function halfPlane(poly: P[], nx: number, nz: number, d: number): P[] {
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const da = a[0] * nx + a[1] * nz - d, db = b[0] * nx + b[1] * nz - d;
    if (da <= 0) out.push(a);
    if (da < 0 !== db < 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}
const chip = (poly: P[], seed: number): P[] =>
  poly.flatMap((p, i) => {
    const a = poly[(i - 1 + poly.length) % poly.length], b = poly[(i + 1) % poly.length];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const c = 0.018 + hash(seed, i) * 0.035;
    if (la < c * 3 || lb < c * 3) return [p];
    return [
      [p[0] + ((a[0] - p[0]) / la) * c, p[1] + ((a[1] - p[1]) / la) * c],
      [p[0] + ((b[0] - p[0]) / lb) * c, p[1] + ((b[1] - p[1]) / lb) * c],
    ] as P[];
  });

/** `coarse` enlarges the smallest modules for phones, which cannot resolve them anyway. */
export function pattern(id: string, box: Box): { units: P[][]; chamfer: number } {
  switch (id) {
    case 'herringbone': return { units: herringbone(box, 4 * IN * 1.12, 0.004), chamfer: 0.005 };
    case 'running': return { units: running(box, 8 * IN * 1.1, 4 * IN * 1.1, 0.004), chamfer: 0.005 };
    case 'basket': return { units: basket(box, 4 * IN * 1.1, 0.005), chamfer: 0.005 };
    case 'ashlar': return { units: packed(box, 6 * IN, [[2, 1, 3], [2, 2, 2], [1, 1, 1], [3, 2, 1.6]], 0.005), chamfer: 0.006 };
    case 'french': return { units: packed(box, 8 * IN, [[3, 2, 3], [2, 2, 2], [2, 1, 1.4], [1, 1, 0.8]], 0.006), chamfer: 0.004 };
    case 'slab': return { units: running(box, 36 * IN, 24 * IN, 0.006, 1 / 3), chamfer: 0.004 };
    case 'cobble': return { units: running(box, 9 * IN, 5 * IN, 0.013), chamfer: 0.014 };
    case 'plank': return { units: running(box, 3.6, 5.5 * IN, 0.006, 0.37), chamfer: 0.004 };
    case 'flagstone': return { units: flagstone(box, 0.58, 0.022), chamfer: 0.007 };
    default: return { units: running(box, 8 * IN, 4 * IN, 0.004), chamfer: 0.005 };
  }
}

/* =====================================================================
   Cutting stones to a shape
   ===================================================================== */

export const inside = (p: P, poly: P[]) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if (zi > p[1] !== zj > p[1] && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
};
export const edgeDistance = (p: P, poly: P[]) => {
  let m = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    const q = (p[0] - a[0] - dx * t) ** 2 + (p[1] - a[1] - dz * t) ** 2;
    if (q < m) m = q;
  }
  return Math.sqrt(m);
};
/**
 * Tells whether a disc is inside, outside or on the edge of a polygon. Answers
 * come from a lazily filled grid, so thousands of stones cost a few hundred
 * exact tests instead of one each.
 */
export function classifier(poly: P[], cell = 0.45) {
  const seen = new Map<number, [number, boolean]>();
  const half = cell * Math.SQRT1_2;
  return (p: P, r: number): 'in' | 'out' | 'cut' => {
    const i = Math.floor(p[0] / cell), j = Math.floor(p[1] / cell);
    const key = i * 65536 + j;
    let v = seen.get(key);
    if (!v) {
      const c: P = [(i + 0.5) * cell, (j + 0.5) * cell];
      seen.set(key, (v = [edgeDistance(c, poly), inside(c, poly)]));
    }
    if (v[0] > r + half) return v[1] ? 'in' : 'out';
    return edgeDistance(p, poly) < r ? 'cut' : inside(p, poly) ? 'in' : 'out';
  };
}
export const bounds = (poly: P[]): Box => {
  const b: Box = [Infinity, Infinity, -Infinity, -Infinity];
  poly.forEach(([x, z]) => {
    b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], z); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], z);
  });
  return b;
};

export interface FieldOpts {
  outline: P[];
  holes?: P[][];
  pattern: string;
  top: number;
  thickness?: number;
  /** Rotation of the whole pattern. */
  angle?: number;
  /** Point the laying starts from. */
  from?: P;
}

/** Lays a pattern inside an outline and cuts every piece that crosses its edge. */
export function layField(st: Stones, o: FieldOpts) {
  const { outline, holes = [], top, thickness = 0.03, angle = 0 } = o;
  const c = Math.cos(angle), s = Math.sin(angle);
  const box = bounds(angle ? outline.map(([x, z]) => [x * c + z * s, -x * s + z * c] as P) : outline);
  const { units, chamfer } = pattern(o.pattern, box);
  const from = o.from ?? outline[0];
  const wb = bounds(outline);
  const span = Math.hypot(Math.max(Math.abs(wb[0] - from[0]), Math.abs(wb[2] - from[0])), Math.max(Math.abs(wb[1] - from[1]), Math.abs(wb[3] - from[1])));
  const rough = o.pattern === 'flagstone' || o.pattern === 'cobble' ? 0.006 : 0.0018;
  const ring = [outline];
  const test = classifier(outline), holeTests = holes.map((h) => classifier(h));
  units.forEach((u0, i) => {
    const u = angle ? u0.map(([x, z]) => [x * c - z * s, x * s + z * c] as P) : u0;
    if (u.length < 3) return;
    let mx = 0, mz = 0;
    u.forEach(([x, z]) => { mx += x; mz += z; });
    const m: P = [mx / u.length, mz / u.length];
    let r = 0;
    u.forEach(([x, z]) => { r = Math.max(r, Math.hypot(x - m[0], z - m[1])); });
    if (m[0] + r < wb[0] || m[0] - r > wb[2] || m[1] + r < wb[1] || m[1] - r > wb[3]) return;
    const at = test(m, r);
    if (at === 'out') return;
    let cut = at === 'cut';
    for (const h of holeTests) {
      const q = h(m, r);
      if (q === 'cut') cut = true;
      else if (q === 'in') return;
    }
    const seed = i + 1;
    const opts = {
      chamfer,
      seed,
      order: Math.min(1, Math.hypot(m[0] - from[0], m[1] - from[1]) / span),
      grain: o.pattern === 'plank' ? angle : Math.floor(hash(seed, 4.2) * 4) * (Math.PI / 2) + (o.pattern === 'flagstone' ? hash(seed, 8) : 0),
    };
    const y = top - rough * hash(seed, 6.6);
    if (!cut) return st.prism(u, top - thickness, y, opts);
    try {
      let res = polygonClipping.intersection([u], ring as [number, number][][]);
      if (holes.length && res.length) res = polygonClipping.difference(res, ...holes.map((h) => [h] as [number, number][][]));
      res.forEach((poly) => st.prism(poly[0].slice(0, -1) as P[], top - thickness, y, opts));
    } catch {
      /* a degenerate sliver: leave it as joint sand */
    }
  });
}

/** Pieces set along an edge: soldier courses, coping, caps, step treads. */
export function layBand(
  st: Stones,
  outer: P[],
  inner: P[],
  unit: number,
  y0: number,
  y1: number,
  { chamfer = 0.006, joint = 0.005, closed = true, order0 = 0, order1 = 1 } = {}
) {
  const n = closed ? outer.length : outer.length - 1;
  let k = 0;
  const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (let i = 0; i < n; i++) {
    const a = outer[i], b = outer[(i + 1) % outer.length];
    const ai = inner[i], bi = inner[(i + 1) % inner.length];
    const L = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(bi[0] - ai[0], bi[1] - ai[1]));
    if (L < 1e-4) continue;
    const c = Math.max(1, Math.round(L / unit));
    const g = joint / 2 / L;
    for (let j = 0; j < c; j++, k++) {
      const t0 = j / c + g, t1 = (j + 1) / c - g;
      if (t1 <= t0) continue;
      st.prism([lerp(a, b, t0), lerp(a, b, t1), lerp(ai, bi, t1), lerp(ai, bi, t0)], y0, y1, {
        chamfer,
        seed: k * 7 + 13,
        order: order0 + (order1 - order0) * ((i + j / c) / n),
        grain: Math.atan2(b[1] - a[1], b[0] - a[0]),
      });
    }
  }
}

/** Evenly re-spaces an outline so one edge is one stone. */
export function resample(pts: P[], unit: number, closed = true): P[] {
  const src = closed ? [...pts, pts[0]] : pts;
  const cum = [0];
  for (let i = 1; i < src.length; i++) cum.push(cum[i - 1] + Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]));
  const L = cum[cum.length - 1];
  const n = Math.max(closed ? 6 : 1, Math.round(L / unit));
  const out: P[] = [];
  let k = 0;
  for (let i = 0; i <= n - (closed ? 1 : 0); i++) {
    const s = (i / n) * L;
    while (k < cum.length - 2 && cum[k + 1] < s) k++;
    const t = (s - cum[k]) / (cum[k + 1] - cum[k] || 1);
    out.push([src[k][0] + (src[k + 1][0] - src[k][0]) * t, src[k][1] + (src[k + 1][1] - src[k][1]) * t]);
  }
  return out;
}

/* =====================================================================
   Walls
   ===================================================================== */

export interface Path {
  length: number;
  at: (s: number, back?: number) => P;
}
/** Arc-length path; `back` moves a point behind the face (left of travel). */
export function makePath(pts: P[]): Path {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const length = cum[cum.length - 1];
  return {
    length,
    at(s, back = 0) {
      const q = Math.max(0, Math.min(length, s));
      let k = 0;
      while (k < cum.length - 2 && cum[k + 1] < q) k++;
      const a = pts[k], b = pts[k + 1];
      const l = cum[k + 1] - cum[k] || 1;
      const t = (q - cum[k]) / l;
      // blend neighbor normals so offset pieces stay fitted on curves
      const nrm = (i: number): P => {
        const p = pts[Math.max(0, i - 1)], r = pts[Math.min(pts.length - 1, i + 1)];
        const d = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1;
        return [(r[1] - p[1]) / d, -(r[0] - p[0]) / d];
      };
      const n0 = nrm(k), n1 = nrm(k + 1);
      return [
        a[0] + (b[0] - a[0]) * t + (n0[0] + (n1[0] - n0[0]) * t) * back,
        a[1] + (b[1] - a[1]) * t + (n0[1] + (n1[1] - n0[1]) * t) * back,
      ];
    },
  };
}

export const COURSE: Record<string, number> = { segmental: 6 * IN, mosaic: 6 * IN, ledgestone: 4 * IN, smooth: 8 * IN };
export const CAP_H = 2.25 * IN;

export interface WallOpts {
  path: Path;
  unit: string;
  courses: number;
  y: number;
  /** Courses standing at a given run length (walls step down into the grade at their ends). */
  coursesAt?: (s: number) => number;
  /** Setback per course. */
  batter?: number;
  depth?: number;
  s0?: number;
  s1?: number;
  seed?: number;
  /** Both faces are dressed and the ends are closed (seat walls). */
  freestanding?: number;
  order?: (course: number, t: number) => number;
}

/** Builds the courses of a wall. Returns the exposed face area in m². */
export function layWall(st: Stones, w: WallOpts) {
  const h = COURSE[w.unit] ?? COURSE.segmental;
  const batter = w.batter ?? 0.012;
  const depth = w.depth ?? 0.24;
  const s0 = w.s0 ?? 0, s1 = w.s1 ?? w.path.length;
  const r = rng((w.seed ?? 1) * 977 + w.courses);
  const j = w.unit === 'ledgestone' ? 0.008 : 0.004;
  const rough = w.unit === 'smooth' ? 0 : w.unit === 'ledgestone' ? 0.034 : 0.026;
  const order = w.order ?? ((c: number, t: number) => ((c + t * 0.8) / (w.courses + 0.8)) * 0.9);
  let face = 0;
  const lay = (a: number, b: number, y0: number, y1: number, c: number) => {
    if (b - a < 0.03) return;
    const back = c * batter + (w.unit === 'ledgestone' ? (r() - 0.5) * 0.02 : 0);
    const seed = Math.floor(r() * 1e6);
    const end = a <= s0 + 0.001 || b >= s1 - 0.001;
    const o = { order: order(c, (a - s0) / (s1 - s0)), seed, ends: end };
    const rh = rough * (0.75 + r() * 0.5);
    st.block(w.path.at(a + j / 2, back), w.path.at(b - j / 2, back), y0 + j / 2, y1 - j / 2, w.freestanding ? w.freestanding / 2 : depth, rh, o);
    if (w.freestanding)
      st.block(w.path.at(b - j / 2, w.freestanding), w.path.at(a + j / 2, w.freestanding), y0 + j / 2, y1 - j / 2, w.freestanding / 2, rh, { ...o, seed: seed + 5 });
    face += (b - a) * (y1 - y0);
  };
  for (let c = 0; c < w.courses; c++) {
    const y0 = w.y + c * h, y1 = y0 + h;
    let s = s0;
    const nominal = w.unit === 'smooth' ? 36 * IN : 18 * IN;
    let first = true;
    while (s < s1 - 0.01) {
      let len = nominal;
      if (w.unit === 'segmental' || w.unit === 'smooth') { if (first && c % 2) len = nominal / 2; }
      else if (w.unit === 'mosaic') len = [18, 12, 18, 6][Math.floor(r() * 4)] * IN;
      else len = 0.18 + r() * 0.42;
      first = false;
      let e = Math.min(s1, s + len);
      if (s1 - e < 0.09) e = s1;
      const mid = (s + e) / 2;
      const allowed = w.coursesAt ? w.coursesAt(mid) : w.courses;
      if (c < allowed) {
        const split = (w.unit === 'mosaic' && len > 0.2 && r() < 0.42) || (w.unit === 'ledgestone' && r() < 0.34);
        if (split) {
          const m = w.unit === 'mosaic' ? h / 2 : h * (0.4 + r() * 0.2);
          const cut = s + (e - s) * (w.unit === 'mosaic' ? (r() < 0.5 ? 1 / 3 : 2 / 3) : 0.35 + r() * 0.3);
          lay(s, e, y0, y0 + m, c);
          lay(s, cut, y0 + m, y1, c);
          lay(cut, e, y0 + m, y1, c);
        } else lay(s, e, y0, y1, c);
      }
      s = e;
    }
  }
  return face;
}

/** Cap stones along a path, cut to its curve, following stepped tops. */
export function layCaps(
  st: Stones,
  path: Path,
  o: { front: number; back: number; topAt: (s: number) => number | null; unit?: number; s0?: number; s1?: number; batterAt?: (s: number) => number; height?: number }
) {
  const s0 = o.s0 ?? 0, s1 = o.s1 ?? path.length;
  const n = Math.max(1, Math.round((s1 - s0) / (o.unit ?? 16 * IN)));
  const u = (s1 - s0) / n;
  for (let i = 0; i < n; i++) {
    const a = s0 + i * u + 0.0025, b = s0 + (i + 1) * u - 0.0025;
    const y = o.topAt((a + b) / 2);
    if (y === null) continue;
    const sb = o.batterAt?.((a + b) / 2) ?? 0;
    st.prism(
      [path.at(a, sb - o.front), path.at(b, sb - o.front), path.at(b, sb + o.back), path.at(a, sb + o.back)],
      y, y + (o.height ?? CAP_H),
      { chamfer: 0.008, order: 0.92 + (i / n) * 0.08, seed: i * 11 + 5 }
    );
  }
}
