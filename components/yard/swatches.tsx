import React, { useMemo } from 'react';
import { BLENDS, DEFAULT_DESIGN, type ZoneChoice, type ZoneId } from '../../lib/yardDesign';
import { hardOutlines, wallPlan } from './layout';
import { hash, pattern } from './stone';
import type { P } from './geo';

/*
 * Flat samples for the panel. They are drawn from the same cell generator and
 * the same outlines as the 3D model, so a sample always shows what gets laid.
 */

const pts = (u: P[]) => u.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(' ');

/** Wall units seen from the front. */
function wallCells(id: string, w: number, h: number): P[][] {
  const out: P[][] = [];
  const row = id === 'smooth' ? 0.2032 : id === 'ledgestone' ? 0.1016 : 0.1524;
  const cell = (x: number, y: number, a: number, b: number) => out.push([[x, y], [x + a - 0.008, y], [x + a - 0.008, y + b - 0.008], [x, y + b - 0.008]]);
  for (let y = 0, r = 0; y < h; y += row, r++) {
    let x = id === 'ledgestone' || id === 'mosaic' ? -hash(r, 3) * 0.3 : r % 2 ? -(id === 'smooth' ? 0.457 : 0.2286) : 0;
    for (let k = 0; x < w; k++) {
      const q = hash(r, k, 7);
      if (id === 'mosaic' && q > 0.62) {
        cell(x, y, 0.2286, row / 2);
        cell(x, y + row / 2, 0.2286, row / 2);
        x += 0.2286;
        continue;
      }
      const len = id === 'smooth' ? 0.9144 : id === 'segmental' ? 0.4572 : id === 'mosaic' ? 0.3 + q * 0.2 : 0.16 + q * 0.34;
      cell(x, y, len, row);
      x += len;
    }
  }
  return out;
}

const WALLS = ['segmental', 'mosaic', 'ledgestone', 'smooth'];

export function StoneSample({ blend, pattern: id, border, className = '', span = 1.05 }: {
  blend: string; pattern: string; border?: string; className?: string; span?: number;
}) {
  const b = BLENDS[blend];
  const w = span, h = span * 0.66;
  const units = useMemo(() => (WALLS.includes(id) ? wallCells(id, w, h) : pattern(id, [-0.4, -0.4, w + 0.4, h + 0.4]).units), [id, w, h]);
  const edge = border && border !== 'none' ? BLENDS[border] : null;
  return (
    <span className={`relative block overflow-hidden bg-[#3a3835] ${className}`} aria-hidden="true">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        {units.map((u, i) => <polygon key={i} points={pts(u)} fill={b.tones[Math.floor(hash(i, 11) * b.tones.length)]} />)}
        {edge && Array.from({ length: Math.ceil(w / 0.112) }, (_, i) => (
          <rect key={`e${i}`} x={i * 0.112} y={h - 0.2} width={0.106} height={0.2} fill={edge.tones[i % edge.tones.length]} />
        ))}
      </svg>
      <span className="absolute inset-0 mix-blend-multiply" style={{ backgroundImage: `url(/yard/stone/${b.surface}/chip.webp)`, backgroundSize: '150px', filter: 'brightness(1.28)' }} />
    </span>
  );
}

/** Plan-view line drawing of a shape, from the outline the model is built on. */
export function PlanGlyph({ zone, choice }: { zone: ZoneId; choice: ZoneChoice }) {
  const { lines, box, closed } = useMemo(() => {
    let lines: P[][];
    let closed = true;
    if (zone === 'wall') {
      const w = wallPlan(choice);
      closed = false;
      const run = (off: number, from = -14, to = 14): P[] => Array.from({ length: 41 }, (_, i) => { const x = from + ((to - from) * i) / 40; return [x, w.z(x) - off]; });
      lines = w.stairs
        ? [run(0, -14, w.stairs.x - w.stairs.w / 2), run(0, w.stairs.x + w.stairs.w / 2, 14), ...Array.from({ length: 6 }, (_, i): P[] => [[w.stairs!.x - 1.05, -26 - i * 0.6], [w.stairs!.x + 1.05, -26 - i * 0.6]])]
        : w.bed ? [run(0), run(2.4, -12.4, 12.4)] : [run(0)];
      lines.push(...[-11, -4, 4, 11].map((x): P[] => [[x, w.z(x) - 4.2], [x, w.z(x) - 5.4]]));
    } else {
      const zones = Object.fromEntries(Object.entries(DEFAULT_DESIGN.zones).map(([k, v]) => [k, { ...v, on: k === zone }])) as typeof DEFAULT_DESIGN.zones;
      zones[zone] = { ...choice, on: true };
      lines = hardOutlines({ house: 'white', zones });
    }
    const all = lines.flat();
    const xs = all.map((p) => p[0]), zs = all.map((p) => p[1]);
    const x0 = Math.min(...xs), z0 = Math.min(...zs), x1 = Math.max(...xs), z1 = Math.max(...zs);
    const pad = Math.max(x1 - x0, z1 - z0) * 0.06;
    return { lines, closed, box: [x0 - pad, z0 - pad, x1 - x0 + pad * 2, z1 - z0 + pad * 2] };
  }, [zone, choice]);
  const sw = Math.max(box[2], box[3] * 1.5) / 58;
  return (
    <svg viewBox={box.join(' ')} className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {lines.map((l, i) => closed
        ? <polygon key={i} points={pts(l)} fill="currentColor" fillOpacity={0.14} stroke="currentColor" strokeWidth={sw} strokeLinejoin="round" />
        : <polyline key={i} points={pts(l)} fill="none" stroke="currentColor" strokeWidth={sw * (i < 2 ? 2.4 : 1)} />)}
    </svg>
  );
}
