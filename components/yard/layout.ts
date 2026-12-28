import polygonClipping from 'polygon-clipping';
import type { Design, ZoneChoice, ZoneId } from '../../lib/yardDesign';
import { arcPts, circle, curvePts, offset, rect, ribbon, smooth, type P } from './geo';
import { CAP_H, COURSE, FT, resample } from './stone';

/*
 * Plan of the property: pure functions from a design to outlines, levels,
 * camera positions and the dimension lines a visitor can drag.
 */

export type V3 = [number, number, number];
export const RISE = 0.1524; // 6 in: one block course, one comfortable outdoor step
export const TREAD = 0.37;

const union = (...polys: P[][]): P[] => {
  const r = polygonClipping.union(polys[0] ? [polys[0]] : [], ...polys.slice(1).map((p) => [p]));
  const big = r.sort((a, b) => b[0].length - a[0].length)[0];
  return (big?.[0].slice(0, -1) as P[]) ?? polys[0];
};

/* ---------------- driveway: garage front z = 6.2, sidewalk z = 19.5 ---------------- */

const GX = -8.8;
export function drivewayPlan(c: ZoneChoice) {
  if (c.layout === 'motorCourt') {
    const r = (c.dims.court * FT) / 2;
    const center: P = [GX + 0.6, 13];
    const outline = union(
      circle(center[0], center[1], r, 72),
      rect(GX - 3.5, 6.2, GX + 3.5, 11),
      [[center[0] - 2.6, 15], [center[0] + 2.6, 15], [center[0] + 3.4, 19.5], [center[0] - 3.4, 19.5]]
    );
    return { outline, island: circle(center[0], center[1], r * 0.34, 40), center, r, line: [[GX, 6.2], [GX, 19.5]] as P[] };
  }
  const w = c.dims.width * FT;
  const line =
    c.layout === 'straight'
      ? curvePts([[GX, 6.2], [GX, 10], [GX, 15], [GX, 19.5]], 44)
      : curvePts([[GX, 6.2], [GX, 8.4], [-8.1, 11.6], [-5.9, 15], [-4.9, 17.6], [-4.8, 19.5]], 44);
  // full width at the garage doors, the chosen width along the run, open at the street
  const outline = ribbon(line, (t) => {
    const g = Math.max(0, 1 - t / 0.3), s = Math.max(0, (t - 0.78) / 0.22);
    return w + Math.max(0, 7 - w) * g * g * (3 - 2 * g) + s * s * 3;
  });
  return { outline, island: null, center: line[22], r: w / 2, line };
}

/* ---------------- front walk: porch z = 7.7, sidewalk z = 19.5 ---------------- */

export const DOOR_X = 3;
export function walkwayPlan(c: ZoneChoice) {
  const line =
    c.layout === 'straight'
      ? curvePts([[DOOR_X, 7.62], [DOOR_X, 11], [DOOR_X, 15], [DOOR_X, 19.5]], 30)
      : curvePts([[DOOR_X, 7.62], [3.1, 9.4], [5.2, 12.2], [6.4, 15.2], [5.4, 18], [5, 19.5]], 36);
  const w = c.dims.width * FT;
  if (c.layout === 'stepping') {
    const stones: P[][] = [];
    const dense = curvePts([[DOOR_X, 7.9], [3.1, 9.4], [5.2, 12.2], [6.4, 15.2], [5.4, 18], [5, 19.2]], 90);
    for (let i = 4, k = 0; i < dense.length; i += 7, k++) {
      const [x, z] = dense[i];
      const side = k % 2 ? 0.16 : -0.16;
      stones.push(
        smooth(
          Array.from({ length: 7 }, (_, q) => {
            const a = (q / 7) * Math.PI * 2;
            const j = 0.84 + (((k + 3) * (q + 5) * 13) % 10) / 32;
            return [x + side + Math.cos(a) * 0.5 * j, z + Math.sin(a) * 0.35 * j] as P;
          }),
          true,
          15
        )
      );
    }
    return { outlines: stones, line, w: 1 };
  }
  return { outlines: [ribbon(line, (t) => w * (t < 0.12 ? 1 + (0.12 - t) * 3.2 : 1))], line, w };
}

/* ---------------- patio: back wall z = -5, x -5 .. 8 ---------------- */

const PX = 1.5, PZ = -5;
export function patioPlan(c: ZoneChoice) {
  const w = c.dims.width * FT, d = c.dims.depth * FT;
  if (c.layout === 'curvedTerrace') {
    const e = 2 / 2.7; // squarer than an ellipse, so furniture fits in the corners
    const raw = Array.from({ length: 121 }, (_, i) => {
      const a = (i / 120) * Math.PI;
      const cx = Math.cos(a), sz = Math.sin(a);
      return [PX - Math.sign(cx) * Math.pow(Math.abs(cx), e) * (w / 2), PZ - Math.pow(sz, e) * d] as P;
    }).reverse();
    const edge = resample(raw, 0.42, false); // runs east → west so its outside is on the right
    return { edge, outline: edge, w, d, cx: PX, z0: PZ, top: c.dims.rise * RISE };
  }
  if (c.layout === 'deck') {
    return { edge: [] as P[], outline: rect(PX - w / 2, PZ - d, PX + w / 2, PZ), w, d, cx: PX, z0: PZ, top: 0.62 };
  }
  const k = 0.9;
  const o: P[] = [
    [PX - w / 2, PZ], [PX - w / 2, PZ - d + k], [PX - w / 2 + k, PZ - d],
    [PX + w / 2 - k, PZ - d], [PX + w / 2, PZ - d + k], [PX + w / 2, PZ],
  ];
  return { edge: [] as P[], outline: o, w, d, cx: PX, z0: PZ, top: 0.05 };
}
export const deckLanding = (p: { cx: number; z0: number; d: number }): P[] => {
  const z = p.z0 - p.d - 0.02;
  return arcPts(p.cx, z, 3, 0, -Math.PI, 30);
};

/* ---------------- pool ---------------- */

export const POOL_C: P = [9.4, -19.3];
const LAGOON: P[] = [
  [-1, 0.1], [-0.72, 0.78], [-0.28, 0.94], [0.06, 0.66], [0.42, 0.72], [0.78, 0.98], [1, 0.36],
  [0.9, -0.42], [0.5, -0.86], [0.02, -0.72], [-0.4, -0.92], [-0.84, -0.72],
];
export function poolPlan(c: ZoneChoice) {
  const l = (c.dims.length * FT) / 2, w = (c.dims.width * FT) / 2;
  const [cx, cz] = POOL_C;
  let water: P[];
  if (c.layout === 'rectangle') water = rect(cx - l, cz - w, cx + l, cz + w);
  else if (c.layout === 'roman') {
    const r = w * 0.72;
    water = [
      [cx + l - r, cz - w], ...arcPts(cx + l - r, cz, r, -Math.PI / 2, Math.PI / 2, 14), [cx + l - r, cz + w],
      [cx - l + r, cz + w], ...arcPts(cx - l + r, cz, r, Math.PI / 2, Math.PI * 1.5, 14), [cx - l + r, cz - w],
    ];
  } else water = resample(smooth(LAGOON.map(([x, z]) => [cx + x * l, cz + z * w] as P), true, 160), 0.42);
  const coping = offset(water, 0.34);
  const deck = c.dims.deck * FT;
  let outer = offset(water, 0.34 + deck);
  if (c.layout === 'roman') outer = offset(rect(cx - l, cz - w, cx + l, cz + w), 0.34 + deck);
  if (c.layout === 'freeform') outer = resample(smooth(resample(outer, 1.5), true, 160), 0.36);
  return { water, coping, outer, l, w, deck };
}

/* ---------------- fire & kitchen ---------------- */

export const FIRE_C: P = [-9.8, -18.4];
export function firePlan(c: ZoneChoice) {
  const r = (c.dims.size * FT) / 2;
  const [x, z] = FIRE_C;
  const outline =
    c.layout === 'pitSeatWall'
      ? circle(x, z, r, Math.round((2 * Math.PI * r) / 0.4))
      : ([[x - r, z - r * 0.86], [x + r, z - r * 0.86], [x + r, z + r * 0.5], [x + r - 0.9, z + r * 0.86], [x - r + 0.9, z + r * 0.86], [x - r, z + r * 0.5]] as P[]);
  return { outline, r };
}

/* ---------------- retaining wall and the hill behind it ---------------- */

export interface WallPlan {
  layout: string;
  courses: number;
  h: number;
  /** Lawn level behind the wall. */
  top: number;
  half: number;
  z: (x: number) => number;
  low: number;
  high: number;
  bed: number;
  stairs: { x: number; w: number; n: number; run: number } | null;
}
export function wallPlan(c: ZoneChoice): WallPlan {
  const h = COURSE[c.pattern] ?? RISE;
  const courses = Math.max(2, Math.round((c.dims.height * FT - CAP_H) / h));
  const top = courses * h + CAP_H - 0.035;
  const half = Math.min(29, (c.dims.length * FT) / 2);
  const z =
    c.layout === 'curved'
      ? (x: number) => -26 - 2 * Math.cos(x / 7.4) * Math.exp(-((x / 21) ** 2))
      : c.layout === 'terraced'
        ? (x: number) => -25.4 - 1.1 * Math.cos(x / 10) * Math.exp(-((x / 26) ** 2))
        : () => -26;
  const low = c.layout === 'terraced' ? Math.ceil(courses / 2) : courses;
  const n = Math.round(top / 0.165);
  return {
    layout: c.layout, courses, h, top, half, z, low, high: courses - low,
    bed: c.layout === 'terraced' ? 1.9 : 0,
    stairs: c.layout === 'stairs' ? { x: -1.6, w: 2.1, n, run: n * TREAD } : null,
  };
}
/** The property without a retaining wall: level all the way back. */
export const LEVEL: WallPlan = { layout: 'none', courses: 0, h: RISE, top: 0, half: 0, z: () => -1000, low: 0, high: 0, bed: 0, stairs: null };

/** Courses standing `d` meters in from the end of a wall `n` courses tall: it steps down into the grade. */
export const stepDown = (n: number, d: number) => Math.min(n, 1 + Math.floor(Math.max(0, d) / 0.5));

const sm = (t: number) => {
  const q = Math.max(0, Math.min(1, t));
  return q * q * (3 - 2 * q);
};
const roll = (x: number, z: number) => Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.09) * 0.16;

/** Ground height behind the wall line; `d` is the distance into the hill. */
export function hillY(p: WallPlan, x: number, d: number, side: 'before' | 'after' = 'after') {
  if (d < 0) return 0;
  const inset = p.half - Math.abs(x);
  const taper = (n: number, gap = 0) => (inset - gap <= 0 ? 0 : (stepDown(n, inset - gap) * p.h) / Math.max(1, n * p.h));
  const f1 = taper(p.low);
  const front = (p.bed ? p.low * p.h - 0.03 : p.top) * f1;
  const bank = 0.8 + (1 - f1) * (3 + p.top * 1.7);
  const slope = front + (p.top - front) * sm(d / bank);
  let y = slope;
  if (p.bed) {
    const f2 = sm((inset - 1.2) / 1.6);
    const beyond = d > p.bed || (d === p.bed && side === 'after');
    y = slope + ((beyond ? p.top : p.low * p.h - 0.03) - slope) * f2;
  }
  return y + roll(x, d) * sm((d - 3) / 9);
}
export const groundY = (p: WallPlan, x: number, z: number) => {
  const d = p.z(x) - z;
  return d <= 0 ? 0 : hillY(p, x, d);
};

/* ---------------- everything the lawn must stay out of ---------------- */

export function hardOutlines(d: Design): P[][] {
  const Z = d.zones;
  const out: P[][] = [];
  if (Z.driveway.on) out.push(drivewayPlan(Z.driveway).outline);
  if (Z.walkway.on) out.push(...walkwayPlan(Z.walkway).outlines);
  if (Z.patio.on) {
    const p = patioPlan(Z.patio);
    out.push(p.outline);
    if (Z.patio.layout === 'curvedTerrace') out.push(rect(p.cx - 2, p.z0 - p.d - Z.patio.dims.rise * TREAD, p.cx + 2, p.z0 - p.d + 0.4));
    if (Z.patio.layout === 'deck') out.push(deckLanding(p));
  }
  if (Z.poolDeck.on) out.push(poolPlan(Z.poolDeck).outer);
  if (Z.firePit.on) out.push(firePlan(Z.firePit).outline);
  return out;
}

/* ---------------- camera ---------------- */

export interface View { position: V3; target: V3 }
export type ViewMode = 'orbit' | 'eye' | 'plan';

const HOME: View = { position: [26, 24, -47], target: [-2.4, 0, -13.6] };
export function viewOf(d: Design, id: ZoneId | null, mode: ViewMode): View {
  if (!id) return mode === 'plan' ? { position: [0, 62, -6.9], target: [0, 0, -7] } : HOME;
  const c = d.zones[id];
  const plan = (x: number, z: number, h: number): View => ({ position: [x, h, z + 0.05], target: [x, 0, z] });
  const pick = (orbit: View, eye: View, top: View) => (mode === 'eye' ? eye : mode === 'plan' ? top : orbit);
  switch (id) {
    case 'driveway':
      return pick(
        { position: [6.5, 7.2, 27.5], target: [-7.6, 0, 12.4] },
        { position: [-1.2, 1.7, 22.6], target: [-8.2, 0.7, 9.5] },
        plan(-7, 13, 23)
      );
    case 'walkway':
      return pick({ position: [12.6, 4.6, 19.6], target: [4, 0.2, 12.6] }, { position: [5.6, 1.65, 20.6], target: [3.6, 1, 9] }, plan(4.4, 13.4, 19));
    case 'patio': {
      const p = patioPlan(c);
      const k = 0.55 + p.w / 24;
      return pick(
        { position: [PX + 9.4 * k + 1, 5.6 * k + p.top, PZ - p.d - 7.2 * k], target: [PX - 0.4, p.top, PZ - p.d * 0.5] },
        { position: [PX + 3.8, 1.65, PZ - p.d - 4.6], target: [PX - 0.6, 1.05, PZ - 1] },
        plan(PX, PZ - p.d * 0.52, 11 + p.w)
      );
    }
    case 'poolDeck': {
      const p = poolPlan(c);
      const k = 0.7 + p.l / 14;
      return pick(
        { position: [POOL_C[0] - 9.5 * k, 5.6 * k, POOL_C[1] + 6.8 * k], target: [POOL_C[0] - 0.4, -0.3, POOL_C[1] - 0.4] },
        { position: [POOL_C[0] - p.l - 2.6, 1.65, POOL_C[1] + p.w + 1.6], target: [POOL_C[0] + 1, 0, POOL_C[1] - 1] },
        plan(POOL_C[0], POOL_C[1], 13 + (p.l + p.deck) * 1.5)
      );
    }
    case 'firePit':
      return pick(
        { position: [FIRE_C[0] + 7.4, 4.8, FIRE_C[1] + 7.6], target: [FIRE_C[0] - 0.2, 0.4, FIRE_C[1] - 0.4] },
        { position: [FIRE_C[0] + 3.4, 1.65, FIRE_C[1] + 5.4], target: [FIRE_C[0] - 0.4, 0.8, FIRE_C[1] - 1] },
        plan(FIRE_C[0], FIRE_C[1], 15)
      );
    default: {
      const w = wallPlan(c);
      const zc = w.z(0);
      const k = 0.85 + w.top * 0.16;
      return pick(
        { position: [-6.2 * k, 3 + w.top, zc + 9.6 * k], target: [1.6, w.top * 0.42, zc - 0.6] },
        { position: [-6.4, 1.65, zc + 4.6], target: [2.4, w.top * 0.5, zc + 0.4] },
        plan(0, zc + 1, 22 + w.half * 1.1)
      );
    }
  }
}

/* ---------------- dimension lines ---------------- */

export interface DimLine {
  key: string;
  a: V3;
  b: V3;
  /** Direction the handle at `b` moves in, and how many feet one foot of travel adds. */
  dir: V3;
  gain: number;
  /** Where along the line its label sits, 0 to 1. */
  tag?: number;
}
export function dimLines(d: Design, id: ZoneId): DimLine[] {
  const c = d.zones[id];
  const y = 0.12;
  switch (id) {
    case 'driveway': {
      const p = drivewayPlan(c);
      if (c.layout === 'motorCourt') return [{ key: 'court', a: [p.center[0] - p.r, y, p.center[1]], b: [p.center[0] + p.r, y, p.center[1]], dir: [1, 0, 0], gain: 2 }];
      const [x, z] = p.line[24];
      return [{ key: 'width', a: [x - p.r, y, z], b: [x + p.r, y, z], dir: [1, 0, 0], gain: 2 }];
    }
    case 'walkway': {
      if (c.layout === 'stepping') return [];
      const p = walkwayPlan(c);
      const [x, z] = p.line[Math.floor(p.line.length * 0.55)];
      return [{ key: 'width', a: [x - p.w / 2, y, z], b: [x + p.w / 2, y, z], dir: [1, 0, 0], gain: 2 }];
    }
    case 'patio': {
      const p = patioPlan(c);
      const t = p.top + 0.06, zf = p.z0 - p.d - (c.layout === 'curvedTerrace' ? c.dims.rise * TREAD + 0.5 : c.layout === 'deck' ? 0.5 : 0.5);
      return [
        { key: 'width', a: [p.cx + p.w / 2, y, zf], b: [p.cx - p.w / 2, y, zf], dir: [-1, 0, 0], gain: 2 },
        { key: 'depth', a: [p.cx + p.w / 2 + 0.6, y, p.z0], b: [p.cx + p.w / 2 + 0.6, y, p.z0 - p.d], dir: [0, 0, -1], gain: 1 },
        ...(c.layout === 'curvedTerrace' ? [{ key: 'rise', a: [p.cx - p.w / 2 - 0.35, 0, p.z0 - 0.6] as V3, b: [p.cx - p.w / 2 - 0.35, t, p.z0 - 0.6] as V3, dir: [0, 1, 0] as V3, gain: 1 / 0.5 }] : []),
      ];
    }
    case 'poolDeck': {
      const p = poolPlan(c);
      const [cx, cz] = POOL_C;
      return [
        { key: 'length', a: [cx + p.l, y, cz], b: [cx - p.l, y, cz], dir: [-1, 0, 0], gain: 2 },
        { key: 'width', a: [cx + 0.6, y, cz - p.w], b: [cx + 0.6, y, cz + p.w], dir: [0, 0, 1], gain: 2, tag: 0.18 },
        { key: 'deck', a: [cx - p.l * 0.42, y, cz + p.w * 0.94 + 0.34], b: [cx - p.l * 0.42, y, cz + p.w * 0.94 + 0.34 + p.deck], dir: [0, 0, 1], gain: 1 },
      ];
    }
    case 'firePit': {
      const p = firePlan(c);
      const z = FIRE_C[1] + (c.layout === 'pitSeatWall' ? p.r + 0.5 : p.r * 0.86 + 0.5);
      return [{ key: 'size', a: [FIRE_C[0] - p.r, y, z], b: [FIRE_C[0] + p.r, y, z], dir: [1, 0, 0], gain: 2 }];
    }
    default: {
      const w = wallPlan(c);
      const x = c.layout === 'stairs' ? 3.4 : -3.2;
      const z = w.z(x) + 0.3;
      const zl = Math.max(w.z(0), w.z(w.half)) + 1.5;
      return [
        { key: 'height', a: [x, 0, z], b: [x, w.courses * w.h + CAP_H, z - (w.bed ? w.bed : 0)], dir: [0, 1, 0], gain: 1 },
        { key: 'length', a: [-w.half, y, zl], b: [w.half, y, zl], dir: [1, 0, 0], gain: 2 },
      ];
    }
  }
}

/** Where an area's label floats in the overview. */
export function pinOf(d: Design, id: ZoneId): V3 {
  const c = d.zones[id];
  switch (id) {
    case 'driveway': return [-7.4, 0.9, 13];
    case 'walkway': return [4.8, 0.9, 13.5];
    case 'patio': { const p = patioPlan(c); return [p.cx, p.top + 1.7, p.z0 - p.d * 0.6]; }
    case 'poolDeck': return [POOL_C[0], 0.9, POOL_C[1]];
    case 'firePit': return [FIRE_C[0], 1.6, FIRE_C[1]];
    default: { const w = wallPlan(c); return [-7, w.top + 0.9, w.z(-7)]; }
  }
}
