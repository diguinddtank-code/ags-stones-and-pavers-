import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { BLENDS, type Blend, type ZoneChoice, type ZoneId } from '../../lib/yardDesign';
import { offset, rect, signedArea, wallGeo, flat, type P } from './geo';
import {
  FIRE_C, POOL_C, RISE, TREAD, deckLanding, drivewayPlan, firePlan, groundY, patioPlan, poolPlan, stepDown, walkwayPlan, type V3,
  type WallPlan } from './layout';
import { CAP_H, FT, Stones, layBand, layCaps, layField, layWall, makePath, resample } from './stone';
import { Bedding, GlowDisc, MODELS, Model, NightLight, PBR, PathLight, StoneMesh, ZoneGroup, useEnv, useScene } from './materials';

/* =====================================================================
   Shared: a paved surface with its border, and dressed stone boxes
   ===================================================================== */

const SQFT = 1 / (FT * FT);
const area = (outline: P[], holes: P[][] = []) => Math.round((Math.abs(signedArea(outline)) - holes.reduce((a, h) => a + Math.abs(signedArea(h)), 0)) * SQFT);
const capBlend = (wall: Blend): Blend =>
  wall.id === 'wallCharcoal' ? { ...BLENDS.bluestone, tones: ['#66696c', '#5c6063'] } : wall.id === 'wallGray' || wall.id === 'fieldstone' ? { ...BLENDS.bluestone, tones: ['#9a9994', '#8f8f8b', '#a3a19b'] } : BLENDS.limestone;
/** Wall stone that goes with a paving choice, for seat walls and risers. */
const stoneFor = (paving: string) => (paving === 'bluestone' || paving === 'pewter' || paving === 'granite' ? BLENDS.wallGray : paving === 'charcoal' ? BLENDS.wallCharcoal : BLENDS.wallTan);

const SAND: Record<string, string> = { charcoal: '#4a4a4a', clay: '#8a7a6a', pewter: '#6d6b68', bluestone: '#7b7a76', granite: '#6f6e6b' };

/** Soldier courses need short outline segments on curves and whole edges on straight runs. */
interface SurfaceProps {
  outline: P[];
  holes?: P[][];
  choice: Pick<ZoneChoice, 'pattern' | 'blend' | 'border'>;
  top: number;
  angle?: number;
  from?: P;
  buildKey: string;
  borderWidth?: number;
  thickness?: number;
  delay?: number;
  onCount?: (stones: number) => void;
}
function Surface({ outline, holes, choice, top, angle, from, buildKey, borderWidth = 0.2, thickness = 0.03, delay, onCount }: SurfaceProps) {
  const blend = BLENDS[choice.blend];
  const border = choice.border !== 'none' ? BLENDS[choice.border] : null;
  const field = useMemo(() => {
    const s = new Stones(blend);
    layField(s, { outline: border ? offset(outline, -borderWidth) : outline, holes, pattern: choice.pattern, top, thickness, angle, from });
    return s.build();
  }, [outline, holes, blend, border, borderWidth, choice.pattern, top, thickness, angle, from]);
  const band = useMemo(() => {
    if (!border) return null;
    const s = new Stones(border);
    layBand(s, outline, offset(outline, -borderWidth), 0.1016, top - thickness, top + 0.001, { chamfer: 0.005, joint: 0.004 });
    return s.build();
  }, [outline, border, borderWidth, top, thickness]);
  const total = field.userData.stones + (band?.userData.stones ?? 0);
  useEffect(() => { onCount?.(total); }, [total, onCount]);
  return (
    <>
      <StoneMesh geometry={field} blend={blend} buildKey={buildKey} delay={delay} />
      {band && border && <StoneMesh geometry={band} blend={border} buildKey={buildKey} delay={(delay ?? 0) + 0.5} />}
      <Bedding outline={outline} holes={holes} y={top - (choice.pattern === 'flagstone' || choice.pattern === 'cobble' ? 0.012 : 0.007)} color={SAND[choice.blend] ?? '#a3937c'} />
    </>
  );
}

/** Four dressed faces of a masonry box: piers, chimneys, islands. */
function stoneBox(s: Stones, x: number, z: number, w: number, d: number, y: number, courses: number, unit: string, seed = 1, skipFront?: [number, number, number]) {
  const c: P[] = [[x - w / 2, z + d / 2], [x + w / 2, z + d / 2], [x + w / 2, z - d / 2], [x - w / 2, z - d / 2]];
  let face = 0;
  c.forEach((a, i) => {
    const b = c[(i + 1) % 4];
    const path = makePath([a, b]);
    if (i === 0 && skipFront) {
      // firebox opening: stone on both sides, then straight over the lintel
      const [ow, oc, pad] = skipFront;
      const m = path.length / 2;
      face += layWall(s, { path, unit, courses, y, batter: 0, depth: 0.12, s0: 0, s1: m - ow / 2, seed: seed + i });
      face += layWall(s, { path, unit, courses, y, batter: 0, depth: 0.12, s0: m + ow / 2, s1: path.length, seed: seed + i + 9 });
      face += layWall(s, { path, unit, courses: courses - oc - pad, y: y + (oc + pad) * RISE, batter: 0, depth: 0.12, s0: m - ow / 2, s1: m + ow / 2, seed: seed + i + 5 });
    } else face += layWall(s, { path, unit, courses, y, batter: 0, depth: 0.12, seed: seed + i * 3 });
  });
  return face;
}
const slab = (s: Stones, x: number, z: number, w: number, d: number, y0: number, y1: number, chamfer = 0.012, pieces = 1) => {
  for (let i = 0; i < pieces; i++) {
    const a = x - w / 2 + (w * i) / pieces, b = x - w / 2 + (w * (i + 1)) / pieces;
    s.prism(rect(a + 0.002, z - d / 2, b - 0.002, z + d / 2), y0, y1, { chamfer, order: 0.95, seed: i * 5 + Math.round(x * 10) + 1 });
  }
};

const useStones = (blend: Blend, fn: (s: Stones) => void, deps: React.DependencyList) =>
  useMemo(() => {
    const s = new Stones(blend);
    fn(s);
    return s.build();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blend, ...deps]);

function Bed({ outline, y = 0.02 }: { outline: P[]; y?: number }) {
  const geo = useMemo(() => flat(outline), [outline]);
  return (
    <mesh geometry={geo} rotation-x={-Math.PI / 2} position-y={y} receiveShadow>
      <PBR tex="stone/mulch" tile={1.6} color="#8d7460" />
    </mesh>
  );
}

const FLAME_FRAG = `
  uniform float uT; uniform float uS; varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){
    vec2 p=vUv; float t=uT*1.7+uS*9.;
    float w=n(vec2(p.x*3.+uS*5.,p.y*2.6-t))*.6+n(vec2(p.x*7.,p.y*5.-t*1.9))*.4;
    float x=(p.x-.5)+(w-.5)*.5*p.y;
    float body=1.-smoothstep(.0,.34*(1.-p.y*.82),abs(x));
    float a=body*smoothstep(1.02,.25,p.y+w*.42)*smoothstep(0.,.08,p.y);
    vec3 c=mix(vec3(1.,.28,.05),vec3(1.,.78,.36),clamp(a*1.5-p.y*.5,0.,1.));
    gl_FragColor=vec4(c*(1.2+a),a*.85);
  }`;
function Flame({ position, w = 0.7, h = 0.85 }: { position: V3; w?: number; h?: number }) {
  const { night, still } = useEnv();
  const mats = useMemo(
    () => [0, 1, 2].map((i) => new THREE.ShaderMaterial({
      uniforms: { uT: { value: 2.3 }, uS: { value: i * 0.37 + 0.2 } },
      vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: FLAME_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false,
    })),
    []
  );
  useFrame((s) => {
    if (still) return;
    const t = s.clock.elapsedTime;
    mats.forEach((m) => { m.uniforms.uT.value = t; });
  });
  return (
    <group position={position}>
      {mats.map((m, i) => (
        <mesh key={i} material={m} rotation-y={(i * Math.PI) / 3} position-y={h / 2} renderOrder={4}>
          <planeGeometry args={[w, h]} />
        </mesh>
      ))}
    </group>
  );
}

function Lamp({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <mesh position-y={0.02} castShadow><boxGeometry args={[0.2, 0.04, 0.2]} /><meshStandardMaterial color="#25272a" metalness={0.6} roughness={0.45} /></mesh>
      <mesh position-y={0.33} castShadow><coneGeometry args={[0.17, 0.1, 4]} /><meshStandardMaterial color="#25272a" metalness={0.6} roughness={0.45} /></mesh>
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x * 0.08, 0.16, z * 0.08]}><boxGeometry args={[0.014, 0.26, 0.014]} /><meshStandardMaterial color="#25272a" /></mesh>
      ))}
      <NightLight position={[0, 0.16, 0]} />
    </group>
  );
}

const useReport = (id: ZoneId, q: { paving?: number; face?: number; courses?: number; steps?: number; stones: number }) => {
  const { report } = useEnv();
  const key = JSON.stringify(q);
  useEffect(() => { report(id, JSON.parse(key)); }, [id, key, report]);
};
const keyOf = (c: ZoneChoice) => `${c.layout}|${c.pattern}`;

/* =====================================================================
   Driveway
   ===================================================================== */

const Driveway = React.memo(function Driveway({ c }: { c: ZoneChoice }) {
  const p = useMemo(() => drivewayPlan(c), [c]);
  const outline = useMemo(() => (c.layout === 'motorCourt' ? p.outline : p.outline), [p, c.layout]);
  const holes = useMemo(() => (p.island ? [p.island] : undefined), [p]);
  const stone = stoneFor(c.blend);
  const [n, setN] = React.useState(0);
  useReport('driveway', { paving: area(outline, holes), stones: n });

  const px = useMemo((): number[] => {
    const e = p.line[p.line.length - 1][0];
    const half = c.layout === 'motorCourt' ? 3.9 : p.r + 2;
    return [e - half, e + half];
  }, [p, c.layout]);
  const piers = useStones(stone, (s) => px.forEach((x, i) => stoneBox(s, x, 18.7, 0.62, 0.62, 0, 7, 'mosaic', 3 + i)), [px]);
  const caps = useStones(capBlend(stone), (s) => px.forEach((x) => slab(s, x, 18.7, 0.76, 0.76, 7 * RISE, 7 * RISE + 0.07, 0.016)), [px]);
  const curb = useMemo(() => {
    if (!p.island) return null;
    const ring = resample(p.island, 0.32);
    const s = new Stones(stone), k = new Stones(capBlend(stone));
    layBand(s, ring, offset(ring, -0.2), 0.32, 0, 0.26, { chamfer: 0.012 });
    layBand(k, offset(ring, 0.02), offset(ring, -0.22), 0.4, 0.26, 0.32, { chamfer: 0.008 });
    return { s: s.build(), k: k.build(), bed: offset(ring, -0.18) };
  }, [p, stone]);

  return (
    <ZoneGroup id="driveway">
      <Surface outline={outline} holes={holes} choice={c} top={0.035} from={p.line[0]} buildKey={keyOf(c)} angle={0} onCount={setN} borderWidth={0.21} />
      <StoneMesh geometry={piers} blend={stone} buildKey="piers" />
      <StoneMesh geometry={caps} blend={capBlend(stone)} buildKey="piers" />
      {px.map((x) => <Lamp key={x} position={[x, 7 * RISE + 0.07, 18.7]} />)}
      {curb && (
        <>
          <StoneMesh geometry={curb.s} blend={stone} buildKey={c.layout} />
          <StoneMesh geometry={curb.k} blend={capBlend(stone)} buildKey={c.layout} />
          <Bed outline={curb.bed} y={0.27} />
          <Model url={MODELS.oakB} position={[p.center[0], 0.2, p.center[1]]} scale={0.52} rotation-y={1} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const a = (i / 7) * Math.PI * 2;
            const q = p.r * 0.22;
            return <Model key={i} url={i % 2 ? MODELS.boxwood : MODELS.tallGrass} position={[p.center[0] + Math.cos(a) * q, 0.27, p.center[1] + Math.sin(a) * q]} scale={i % 2 ? 0.8 : 0.75} rotation-y={a * 3} />;
          })}
        </>
      )}
    </ZoneGroup>
  );
});

/* =====================================================================
   Front walkway
   ===================================================================== */

const Walkway = React.memo(function Walkway({ c }: { c: ZoneChoice }) {
  const p = useMemo(() => walkwayPlan(c), [c]);
  const stepping = c.layout === 'stepping';
  const blend = BLENDS[c.blend];
  const stones = useMemo(() => {
    if (!stepping) return null;
    const s = new Stones(blend);
    p.outlines.forEach((o, i) => s.prism(o, -0.04, 0.045, { chamfer: 0.012, seed: i * 3 + 2, order: i / p.outlines.length, grain: i }));
    return s.build();
  }, [p, stepping, blend]);
  const [n, setN] = React.useState(0);
  useReport('walkway', { paving: p.outlines.reduce((a, o) => a + area(o), 0), stones: stepping ? p.outlines.length : n });
  const lights = useMemo(() => {
    const k = [0.18, 0.4, 0.62, 0.84];
    return k.map((t, i) => {
      const [x, z] = p.line[Math.floor(t * (p.line.length - 1))];
      return [x + (i % 2 ? 1 : -1) * (p.w / 2 + 0.35), 0, z] as V3;
    });
  }, [p]);
  return (
    <ZoneGroup id="walkway">
      {stones ? <StoneMesh geometry={stones} blend={blend} buildKey="stepping" /> : (
        <Surface outline={p.outlines[0]} choice={c} top={0.035} from={p.line[0]} buildKey={keyOf(c)} onCount={setN} borderWidth={0.12} />
      )}
      {lights.map((l) => <PathLight key={`${l[0]}${l[2]}`} position={l} />)}
    </ZoneGroup>
  );
});

/* =====================================================================
   Back patio
   ===================================================================== */

function Timber({ size, position, rot = 0 }: { size: V3; position: V3; rot?: number }) {
  const long = Math.max(...size);
  return (
    <mesh position={position} rotation-y={rot} castShadow receiveShadow>
      <boxGeometry args={size} />
      <PBR tex="stone/wood" turned={size[1] !== long} repeat={[0.2, long / 1.1]} color="#8f7152" />
    </mesh>
  );
}

function Pergola({ cx, z0, w, d, top, stone }: { cx: number; z0: number; w: number; d: number; top: number; stone: Blend }) {
  const { night } = useEnv();
  const W = Math.min(w - 1.4, 8.6), D = Math.min(d - 1.4, 5.6);
  const zc = z0 - 0.5 - D / 2;
  const posts: P[] = [[cx - W / 2, zc + D / 2], [cx + W / 2, zc + D / 2], [cx - W / 2, zc - D / 2], [cx + W / 2, zc - D / 2]];
  const base = useStones(stone, (s) => posts.forEach(([x, z], i) => stoneBox(s, x, z, 0.52, 0.52, top, 4, 'mosaic', i + 2)), [W, D, top, cx, z0]);
  const caps = useStones(capBlend(stone), (s) => posts.forEach(([x, z]) => slab(s, x, z, 0.62, 0.62, top + 4 * RISE, top + 4 * RISE + 0.055)), [W, D, top, cx, z0]);
  const H = 2.75;
  const n = Math.round(W / 0.46);
  return (
    <group>
      <StoneMesh geometry={base} blend={stone} buildKey="pergola" />
      <StoneMesh geometry={caps} blend={capBlend(stone)} buildKey="pergola" />
      {posts.map(([x, z]) => <Timber key={`${x}${z}`} size={[0.19, H - 4 * RISE, 0.19]} position={[x, top + (H + 4 * RISE) / 2, z]} />)}
      {[zc + D / 2, zc - D / 2].map((z) => [-0.125, 0.125].map((o) => (
        <Timber key={`${z}${o}`} size={[W + 1.1, 0.24, 0.06]} position={[cx, top + H - 0.05, z + o]} />
      )))}
      {Array.from({ length: n + 1 }, (_, i) => (
        <Timber key={i} size={[0.05, 0.19, D + 1.1]} position={[cx - W / 2 + (i / n) * W, top + H + 0.15, zc]} />
      ))}
      {Array.from({ length: Math.round(D / 0.5) + 1 }, (_, i, a = Math.round(D / 0.5)) => (
        <Timber key={`p${i}`} size={[W + 0.7, 0.05, 0.045]} position={[cx, top + H + 0.27, zc - D / 2 + (i / a) * D]} />
      ))}
      {Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        const sag = Math.abs(Math.sin(t * Math.PI * 3)) * 0.16;
        return (
          <group key={`b${i}`} position={[cx - W / 2 + 0.2 + t * (W - 0.4), top + H - 0.2 - sag, zc]}>
            <mesh><sphereGeometry args={[0.032, 10, 8]} /><meshBasicMaterial color={night ? '#ffd394' : '#e9e2d2'} toneMapped={!night} /></mesh>
          </group>
        );
      })}
    </group>
  );
}

function PatioLife({ cx, z0, w, d, top, pergola }: { cx: number; z0: number; w: number; d: number; top: number; pergola?: boolean }) {
  const roomy = w > 8.6;
  const zc = z0 - Math.max(1.9, d * 0.47);
  const lx = cx - w * 0.23, dx = cx + (roomy ? w * 0.23 : 0);
  return (
    <>
      {roomy && (
        <group position={[lx, top, zc]}>
          <Model url={MODELS.sofa} position={[0, 0, 0.95]} rotation-y={Math.PI} />
          {d > 4.6 && <Model url={MODELS.adirondack} position={[-0.8, 0, -1.15]} rotation-y={0.25} />}
          {d > 4.6 && <Model url={MODELS.adirondack} position={[0.75, 0, -1.15]} rotation-y={-0.25} />}
          <Model url={MODELS.lowTable} position={[0, 0, -0.12]} />
        </group>
      )}
      <Model url={MODELS.dining} position={[dx, top, zc]} scale={1.05} rotation-y={0.4} />
      {!pergola && roomy && <Model url={MODELS.umbrella} position={[dx + 1.05, top, zc + 0.6]} />}
      <Model url={MODELS.pot} position={[cx - Math.min(w / 2 - 0.6, 5.6), top, z0 - 0.6]} scale={1.3} />
      <Model url={MODELS.pot} position={[cx + Math.min(w / 2 - 0.6, 5.6), top, z0 - 0.6]} scale={1.3} />
    </>
  );
}

function Terrace({ c, p, n }: { c: ZoneChoice; p: ReturnType<typeof patioPlan>; n: number }) {
  const stone = stoneFor(c.blend), cap = capBlend(stone);
  const path = useMemo(() => makePath(p.edge), [p]);
  const L = path.length, mid = L / 2, open = 1.55;
  const walls = useMemo(() => {
    const s = new Stones(stone), k = new Stones(cap);
    // the face of the terrace, course by course, and the steps in front of it
    layWall(s, { path, unit: 'mosaic', courses: n, y: -0.03, batter: 0, depth: 0.2, seed: 4 });
    for (let i = 1; i < n; i++) {
      const o = (n - i) * TREAD;
      const y = i * RISE;
      layCaps(k, path, { front: o + 0.02, back: -(o - TREAD) + 0.02, topAt: () => y - 0.055, height: 0.055, s0: mid - open, s1: mid + open, unit: 0.62 });
      const riser = makePath(Array.from({ length: 9 }, (_, q) => path.at(mid - open + (q / 8) * open * 2, -o)));
      layWall(s, { path: riser, unit: 'segmental', courses: 1, y: y - 0.055 - RISE + 0.03, batter: 0, depth: 0.3, seed: i + 20 });
      for (const e of [mid - open, mid + open]) {
        const a = path.at(e, -o), b = path.at(e, -(o - TREAD));
        layWall(s, { path: e < mid ? makePath([b, a]) : makePath([a, b]), unit: 'segmental', courses: i, y: -0.055 + 0.03, batter: 0, depth: 0.15, seed: i + 30 });
      }
    }
    // seat walls with a pier at each end
    const inset = 0.42, seat = 3, t = 0.3;
    const piers: P[] = [];
    for (const [a, b] of [[0.5, mid - open - 0.36], [mid + open + 0.36, L - 0.5]]) {
      if (b - a < 1.2) continue;
      const line = makePath(Array.from({ length: 40 }, (_, q) => path.at(a + (q / 39) * (b - a), inset)));
      layWall(s, { path: line, unit: 'mosaic', courses: seat, y: p.top, batter: 0, freestanding: t, seed: Math.round(a * 10) + 3 });
      layCaps(k, line, { front: 0.03, back: t + 0.03, topAt: () => p.top + seat * RISE });
      const e = a < mid ? b : a;
      piers.push(path.at(e + (a < mid ? 0.1 : -0.1), inset + t / 2));
    }
    piers.forEach(([x, z], i) => {
      stoneBox(s, x, z, 0.5, 0.5, p.top, 5, 'mosaic', 50 + i);
      slab(k, x, z, 0.62, 0.62, p.top + 5 * RISE, p.top + 5 * RISE + 0.065, 0.014);
    });
    return { s: s.build(), k: k.build(), piers };
  }, [path, stone, cap, n, p.top, L, mid]);
  return (
    <>
      <StoneMesh geometry={walls.s} blend={stone} buildKey={c.layout} />
      <StoneMesh geometry={walls.k} blend={cap} buildKey={c.layout} delay={0.4} />
      {walls.piers.map(([x, z]) => <Lamp key={`${x}`} position={[x, p.top + 5 * RISE + 0.065, z]} />)}
      {Array.from({ length: n - 1 }, (_, i) => {
        const [x, z] = path.at(mid, -(n - 1 - i) * TREAD - 0.12);
        return <GlowDisc key={i} position={[x, i * RISE + 0.02, z]} radius={0.9} opacity={0.4} />;
      })}
    </>
  );
}

function DeckFrame({ p, choice }: { p: ReturnType<typeof patioPlan>; choice: ZoneChoice }) {
  const H = p.top;
  const board: Blend = useMemo(() => ({ id: 'wood', name: '', detail: '', surface: 'cleft', scale: 1, tones: ['#8a6446', '#7d593d', '#94704f', '#86613f'] }), []);
  const boards = useMemo(() => {
    const s = new Stones(board);
    layField(s, { outline: rect(p.cx - p.w / 2 - 0.02, p.z0 - p.d - 0.03, p.cx + p.w / 2 + 0.02, p.z0), pattern: 'plank', top: H, thickness: 0.03 });
    return s.build();
  }, [p, H, board]);
  const x0 = p.cx - p.w / 2, x1 = p.cx + p.w / 2, z1 = p.z0 - p.d;
  const steps = Math.round(H / RISE) - 1;
  const rails: [P, P][] = [[[x0 + 0.05, z1 + 0.06], [p.cx - 1.2, z1 + 0.06]], [[p.cx + 1.2, z1 + 0.06], [x1 - 0.05, z1 + 0.06]], [[x0 + 0.05, z1 + 0.06], [x0 + 0.05, p.z0 - 0.1]], [[x1 - 0.05, z1 + 0.06], [x1 - 0.05, p.z0 - 0.1]]];
  const wood = <PBR tex="stone/wood" turned repeat={[0.3, 3]} color="#94765a" />;
  return (
    <group>
      <StoneMesh geometry={boards} blend={board} buildKey="deck" />
      {[[p.cx, z1 + 0.02, p.w, 0.05], [x0 + 0.02, (p.z0 + z1) / 2, 0.05, p.d], [x1 - 0.02, (p.z0 + z1) / 2, 0.05, p.d]].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, H / 2 - 0.02, z]} castShadow receiveShadow><boxGeometry args={[w, H - 0.03, d]} />{wood}</mesh>
      ))}
      {rails.map(([a, b], i) => {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const r = -Math.atan2(b[1] - a[1], b[0] - a[0]);
        const posts = Math.max(1, Math.round(L / 1.6)), bal = Math.round(L / 0.115);
        return (
          <group key={i} position={[a[0], H, a[1]]} rotation-y={r}>
            {Array.from({ length: posts + 1 }, (_, k) => (
              <mesh key={k} position={[(k / posts) * L, 0.48, 0]} castShadow><boxGeometry args={[0.1, 0.96, 0.1]} /><meshStandardMaterial color="#efece4" roughness={0.6} /></mesh>
            ))}
            <Balusters n={bal} L={L} />
            <mesh position={[L / 2, 0.97, 0]} castShadow><boxGeometry args={[L + 0.1, 0.04, 0.14]} /><meshStandardMaterial color="#efece4" roughness={0.6} /></mesh>
            <mesh position={[L / 2, 0.09, 0]} castShadow><boxGeometry args={[L, 0.05, 0.05]} /><meshStandardMaterial color="#efece4" roughness={0.6} /></mesh>
          </group>
        );
      })}
      {Array.from({ length: steps }, (_, i) => {
        const y = H - (i + 1) * (H / (steps + 1));
        return (
          <mesh key={i} position={[p.cx, y - 0.02, z1 - 0.16 - i * 0.3]} castShadow receiveShadow>
            <boxGeometry args={[2.3, 0.04, 0.32]} />
            <PBR tex="stone/wood" turned repeat={[0.18, 1.2]} color="#a5774f" />
          </mesh>
        );
      })}
      {[-1.13, 1.13].map((x) => (
        <mesh key={x} position={[p.cx + x, H / 2 - 0.09, z1 - steps * 0.15]} rotation-x={-Math.atan2(H, steps * 0.3 + 0.1)} castShadow>
          <boxGeometry args={[0.05, 0.2, Math.hypot(H, steps * 0.3)]} />{wood}
        </mesh>
      ))}
      <Landing p={p} c={choice} />
    </group>
  );
}
function Balusters({ n, L }: { n: number; L: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      o.position.set(((i + 0.5) / n) * L, 0.53, 0);
      o.updateMatrix();
      ref.current?.setMatrixAt(i, o.matrix);
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [n, L]);
  return (
    <instancedMesh key={n} ref={ref} args={[undefined, undefined, n]} castShadow>
      <boxGeometry args={[0.03, 0.86, 0.03]} />
      <meshStandardMaterial color="#efece4" roughness={0.6} />
    </instancedMesh>
  );
}
function Landing({ p, c }: { p: ReturnType<typeof patioPlan>; c: ZoneChoice }) {
  const o = useMemo(() => deckLanding(p), [p]);
  return <Surface outline={o} choice={c} top={0.035} buildKey={keyOf(c)} />;
}

const Patio = React.memo(function Patio({ c }: { c: ZoneChoice }) {
  const p = useMemo(() => patioPlan(c), [c]);
  const [n, setN] = React.useState(0);
  const deck = c.layout === 'deck', terrace = c.layout === 'curvedTerrace';
  useReport('patio', { paving: area(deck ? deckLanding(p) : p.outline), stones: n, steps: terrace ? c.dims.rise : undefined });
  const top = terrace ? p.top + 0.005 : p.top;
  return (
    <ZoneGroup id="patio">
      {deck ? <DeckFrame p={p} choice={c} /> : (
        <Surface outline={p.outline} choice={c} top={top} from={[p.cx, p.z0]} buildKey={keyOf(c)} borderWidth={terrace ? 0.3 : 0.21} thickness={terrace ? 0.05 : 0.03} onCount={setN} />
      )}
      {terrace && <Terrace c={c} p={p} n={c.dims.rise} />}
      {c.layout === 'pergola' && <Pergola cx={p.cx} z0={p.z0} w={p.w} d={p.d} top={top} stone={stoneFor(c.blend)} />}
      <PatioLife cx={p.cx} z0={p.z0} w={p.w} d={p.d - (terrace ? 0.9 : 0)} top={top} pergola={c.layout === 'pergola'} />
    </ZoneGroup>
  );
});

/* =====================================================================
   Pool
   ===================================================================== */

const RIPPLE = `
  float rp(vec2 p,float t){return sin(p.x*2.1+t*1.1+sin(p.y*1.7+t*.7))*.5+sin(p.y*3.3-t*1.3+sin(p.x*2.6))*.32+sin((p.x+p.y)*6.1+t*2.1)*.12;}
`;
const Pool = React.memo(function Pool({ c }: { c: ZoneChoice }) {
  const { night, still } = useEnv();
  const p = useMemo(() => poolPlan(c), [c]);
  const D = 1.5;
  const shell = useMemo(() => wallGeo(p.water, D), [p]);
  const skin = useMemo(() => flat(p.water), [p]);
  const t = useRef({ value: 1 });
  const { floor, water } = useMemo(() => {
    const world = (sh: THREE.WebGLProgramParametersWithUniforms) => {
      sh.uniforms.uT = t.current;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform float uT;\n${RIPPLE}`);
    };
    const floor = new THREE.MeshStandardMaterial({ color: '#9fd3d6', roughness: 0.6, side: THREE.BackSide });
    floor.onBeforeCompile = (sh) => {
      world(sh);
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float dep=clamp(-vW.y/1.5,0.,1.);
         vec2 q=mod(vW.xz*2.3+vW.y*.8,6.2832)-250., k=q; float a=1.;
         for(int i=0;i<4;i++){float tt=uT*.55*(1.-3.5/float(i+1)); k=q+vec2(cos(tt-k.x)+sin(tt+k.y),sin(tt-k.y)+cos(tt+k.x)); a+=1./length(vec2(q.x/(sin(k.x+tt)/.005),q.y/(cos(k.y+tt)/.005)));}
         a=pow(abs(1.17-pow(a/4.,1.4)),8.);
         diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.78,.86),dep);
         if(vW.y<-.02) diffuseColor.rgb+=vec3(.55,.8,.8)*min(a,1.)*.42;
         if(vW.y>-.3){vec2 g=fract(vec2((vW.x+vW.z)*6.5,vW.y*6.6)); float j=step(.06,g.x)*step(.06,g.y); diffuseColor.rgb=mix(vec3(.72),vec3(.09,.25,.36)*(0.8+.5*fract(sin(dot(floor(vec2((vW.x+vW.z)*6.5,vW.y*6.6)),vec2(12.9,78.2)))*437.5)),j);}`
      );
    };
    const water = new THREE.MeshPhysicalMaterial({ color: '#5fb9c6', transparent: true, opacity: 0.34, roughness: 0.04, metalness: 0, ior: 1.33, envMapIntensity: 1.5 });
    water.onBeforeCompile = (sh) => {
      world(sh);
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `vec2 w0=vW.xz; float e=.03; float h0=rp(w0,uT),hx=rp(w0+vec2(e,0.),uT),hz=rp(w0+vec2(0.,e),uT);
         vec3 wn=normalize(vec3(-(hx-h0)/e*.016,1.,-(hz-h0)/e*.016)); normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`
      ).replace('#include <opaque_fragment>', `float fr=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.); diffuseColor.a=mix(diffuseColor.a,.92,fr);\n#include <opaque_fragment>`);
    };
    return { floor, water };
  }, []);
  useFrame((s) => { if (!still) t.current.value = s.clock.elapsedTime; });
  const copingBlend = c.border !== 'none' ? BLENDS[c.border] : BLENDS[c.blend];
  const coping = useMemo(() => {
    const s = new Stones(copingBlend);
    // bullnose: a slight overhang above the waterline tile
    layBand(s, offset(p.water, 0.34), offset(p.water, -0.035), 0.42, 0.0, 0.062, { chamfer: 0.017, joint: 0.006 });
    return s.build();
  }, [p, copingBlend]);
  const holes = useMemo(() => [offset(p.water, 0.337)], [p]);
  const [n, setN] = React.useState(0);
  useReport('poolDeck', { paving: area(p.outer, [p.coping]), stones: n });
  const lz = POOL_C[1] - p.w - 0.34 - p.deck * 0.5;
  return (
    <ZoneGroup id="poolDeck">
      <Surface outline={p.outer} holes={holes} choice={{ ...c, border: 'none' }} top={0.045} from={[POOL_C[0] - p.l, POOL_C[1] + p.w]} buildKey={keyOf(c)} onCount={setN} />
      <StoneMesh geometry={coping} blend={copingBlend} buildKey={c.layout} delay={0.5} />
      <mesh geometry={shell} material={floor} rotation-x={-Math.PI / 2} position-y={-D} receiveShadow />
      <mesh geometry={skin} material={water} rotation-x={-Math.PI / 2} position-y={-0.09} renderOrder={2} />
      {p.deck > 1.8 && (
        <>
          {[-1.5, -0.4, 1.9].map((x) => <Model key={x} url={MODELS.lounger} position={[POOL_C[0] + x, 0.045, lz]} rotation-y={0} scale={0.98} />)}
          <Model url={MODELS.umbrella} position={[POOL_C[0] + 0.75, 0.045, lz + 0.2]} scale={0.95} />
        </>
      )}
      <Model url={MODELS.pot} position={[POOL_C[0] + p.l + 0.34 + p.deck * 0.5, 0.045, POOL_C[1] + p.w * 0.3]} scale={1.4} />
    </ZoneGroup>
  );
});

/* =====================================================================
   Fire & kitchen
   ===================================================================== */

const Fire = React.memo(function Fire({ c }: { c: ZoneChoice }) {
  const p = useMemo(() => firePlan(c), [c]);
  const [x, z] = FIRE_C;
  const stone = stoneFor(c.blend), cap = capBlend(stone);
  const [n, setN] = React.useState(0);
  useReport('firePit', { paving: area(p.outline), stones: n });
  const y = 0.035;
  const g = useMemo(() => {
    const s = new Stones(stone), k = new Stones(cap), m = new Stones(BLENDS.granite);
    if (c.layout === 'pitSeatWall') {
      const ring = (r: number, from: number, to: number, q: number) => makePath(Array.from({ length: q + 1 }, (_, i) => {
        const a = from - ((from - to) * i) / q; // counter-clockwise seen from above keeps the face outside
        return [x + Math.cos(a) * r, z + Math.sin(a) * r] as P;
      }));
      const pit = ring(0.78, Math.PI * 2, 0, 40);
      layWall(s, { path: pit, unit: 'mosaic', courses: 2, y, batter: 0, freestanding: 0.24, seed: 8 });
      layCaps(k, pit, { front: 0.03, back: 0.27, topAt: () => y + 2 * RISE, unit: 0.34 });
      // seat wall: dressed inside and out, open toward the house and the lawn
      const r = p.r - 0.28;
      const seat = ring(r, Math.PI * 1.98, Math.PI * 0.86, 60);
      layWall(s, { path: seat, unit: 'mosaic', courses: 3, y: y - 0.02, batter: 0, freestanding: 0.32, seed: 9 });
      layCaps(k, seat, { front: 0.03, back: 0.35, topAt: () => y - 0.02 + 3 * RISE });
      for (const a of [Math.PI * 1.98, Math.PI * 0.86]) {
        const q: P = [x + Math.cos(a) * (r - 0.16), z + Math.sin(a) * (r - 0.16)];
        stoneBox(s, q[0], q[1], 0.52, 0.52, y - 0.02, 5, 'mosaic', 60 + Math.round(a));
        slab(k, q[0], q[1], 0.64, 0.64, y - 0.02 + 5 * RISE, y - 0.02 + 5 * RISE + 0.065, 0.014);
      }
    } else if (c.layout === 'fireplace') {
      const zf = z - p.r * 0.86 + 0.75;
      stoneBox(s, x, zf, 2.5, 1.0, y, 9, 'mosaic', 5, [1.15, 4, 2]);
      stoneBox(s, x, zf - 0.08, 1.45, 0.78, y + 9 * RISE + 0.09, 11, 'mosaic', 25);
      for (const q of [-1, 1]) {
        stoneBox(s, x + q * 1.85, zf + 0.02, 1.15, 0.8, y, 3, 'mosaic', 40 + q);
        slab(k, x + q * 1.85, zf + 0.02, 1.22, 0.9, y + 3 * RISE, y + 3 * RISE + 0.06);
      }
      stoneBox(s, x, zf + 0.72, 1.9, 0.5, y, 2, 'mosaic', 47);
      slab(k, x, zf + 0.72, 2.0, 0.58, y + 2 * RISE, y + 2 * RISE + 0.065, 0.014, 3);
      slab(k, x, zf + 0.06, 2.8, 1.26, y + 9 * RISE, y + 9 * RISE + 0.09, 0.018, 3);
      slab(k, x, zf - 0.08, 1.7, 1.02, y + 20 * RISE + 0.09, y + 20 * RISE + 0.18, 0.018, 2);
      slab(k, x, zf + 0.47, 1.3, 0.12, y + 6 * RISE - 0.13, y + 6 * RISE, 0.01, 1);
    } else {
      const zb = z - p.r * 0.86 + 0.65, L = Math.min(4.6, p.r * 1.45), xl = x - L / 2 + 0.4, R = Math.min(3, p.r * 0.95);
      stoneBox(s, x, zb, L, 0.72, y, 6, 'mosaic', 5);
      stoneBox(s, xl, zb + 0.36 + R / 2, 0.72, R, y, 6, 'mosaic', 15);
      const h0 = y + 6 * RISE, h1 = h0 + 0.045;
      slab(m, x - L / 2 - 0.05 + (L / 2 - 0.1) / 2 + 0.4, zb, L / 2 - 0.55, 0.82, h0, h1, 0.008);
      slab(m, x + L / 2 + 0.05 - (L / 2 - 0.45) / 2, zb, L / 2 - 0.45, 0.82, h0, h1, 0.008);
      slab(m, xl, zb + 0.36 + R / 2 - 0.38, 0.84, R + 0.86, h0, h1, 0.008);
    }
    return { s: s.build(), k: k.build(), m: m.count ? m.build() : null };
  }, [c.layout, p, stone, cap, x, z]);
  const chairs = [1.25, 1.75].map((a) => a * Math.PI * 0.42);
  const zf = z - p.r * 0.86;
  return (
    <ZoneGroup id="firePit">
      <Surface outline={p.outline} choice={c} top={y} from={FIRE_C} buildKey={keyOf(c)} onCount={setN} />
      <StoneMesh geometry={g.s} blend={stone} buildKey={c.layout} delay={0.3} />
      <StoneMesh geometry={g.k} blend={cap} buildKey={c.layout} delay={0.8} />
      {g.m && <StoneMesh geometry={g.m} blend={BLENDS.granite} buildKey={c.layout} delay={0.9} />}
      {c.layout === 'pitSeatWall' && (
        <>
          <mesh position={[x, y + 0.17, z]} rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[0.55, 28]} /><PBR tex="stone/gravel" repeat={[2, 2]} color="#3b3532" /></mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[x + Math.cos(i * 1.6) * 0.1, y + 0.24 + i * 0.03, z + Math.sin(i * 1.6) * 0.1]} rotation={[Math.PI / 2, 0, i * 0.8 + 0.3]} castShadow>
              <cylinderGeometry args={[0.055, 0.06, 0.72, 9]} /><meshStandardMaterial color="#3a2a20" roughness={1} />
            </mesh>
          ))}
          <Flame position={[x, y + 0.26, z]} />
          {chairs.map((a, i) => (
            <Model key={i} url={MODELS.adirondack} position={[x + Math.cos(a) * (p.r - 1.15), y, z + Math.sin(a) * (p.r - 1.15)]} rotation-y={Math.PI / 2 - a} />
          ))}
        </>
      )}
      {c.layout === 'fireplace' && (
        <>
          <mesh position={[x, y + 0.5, zf + 0.92]}><boxGeometry args={[1.18, 0.98, 0.5]} /><meshStandardMaterial color="#0c0a09" roughness={1} side={THREE.DoubleSide} /></mesh>
          <Flame position={[x, y + 0.33, zf + 1.24]} w={0.8} h={0.66} />
          <Model url={MODELS.sofa} position={[x, y, z + p.r * 0.5]} rotation-y={Math.PI} />
          <Model url={MODELS.lowTable} position={[x, y, z + p.r * 0.5 - 1.15]} />
          <Model url={MODELS.adirondack} position={[x - 1.75, y, z + p.r * 0.1]} rotation-y={1.1} />
          <Model url={MODELS.adirondack} position={[x + 1.75, y, z + p.r * 0.1]} rotation-y={-1.1} />
        </>
      )}
      {c.layout === 'kitchen' && (
        <>
          <Model url={MODELS.grill} position={[x + 0.02, y + 6 * RISE - 0.12, zf + 0.68]} rotation-y={Math.PI * 0} scale={0.92} />
          {[-0.95, 0.95].map((q) => (
            <group key={q} position={[x + q, y + 0.45, zf + 1.045]}>
              <mesh><boxGeometry args={[0.62, 0.52, 0.03]} /><meshStandardMaterial color="#b9bcbf" metalness={1} roughness={0.3} /></mesh>
              <mesh position={[0, 0.18, 0.035]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.009, 0.009, 0.42, 10]} /><meshStandardMaterial color="#d6d8da" metalness={1} roughness={0.2} /></mesh>
            </group>
          ))}
          <Model url={MODELS.dining} position={[x + p.r * 0.3, y, z + p.r * 0.28]} rotation-y={0.5} />
        </>
      )}
    </ZoneGroup>
  );
});

/* =====================================================================
   Retaining wall
   ===================================================================== */

const Wall = React.memo(function Wall({ c, w }: { c: ZoneChoice; w: WallPlan }) {
  const stone = BLENDS[c.blend], cap = capBlend(stone);
  const batter = c.pattern === 'smooth' ? 0.006 : 0.013;
  const g = useMemo(() => {
    const s = new Stones(stone), k = new Stones(cap);
    let face = 0, stones = 0;
    const line = (half: number, dz: number) => {
      const pts: P[] = [];
      const n = Math.ceil((half * 2) / 0.4);
      for (let i = 0; i <= n; i++) { const x = -half + (i / n) * half * 2; pts.push([x, w.z(x) - dz]); }
      return makePath(pts);
    };
    const run = (path: ReturnType<typeof makePath>, n: number, y: number, seed: number, s0 = 0, s1 = path.length, endL = true, endR = true, t0 = 0) => {
      const at = (q: number) => stepDown(n, Math.min(endL ? q : 1e3, endR ? path.length - q : 1e3));
      face += layWall(s, { path, unit: c.pattern, courses: n, y, coursesAt: at, batter, depth: 0.3, s0, s1, seed, order: (cr, t) => t0 + ((cr + t * 0.8) / (n + 0.8)) * 0.85 * (1 - t0) });
      layCaps(k, path, { front: 0.035, back: 0.3, topAt: (q) => y + at(q) * w.h, batterAt: (q) => at(q) * batter, s0, s1 });
    };
    if (w.stairs) {
      const st = w.stairs;
      const path = line(w.half, 0);
      const a = st.x - st.w / 2 + w.half, b = st.x + st.w / 2 + w.half;
      run(path, w.courses, 0, 3, 0, a, true, false);
      run(path, w.courses, 0, 5, b, path.length, false, true);
      const z0 = w.z(0), xl = st.x - st.w / 2, xr = st.x + st.w / 2;
      const rise = w.top / st.n;
      // cheek walls running into the hill, facing the stair
      run(makePath([[xl, z0], [xl, z0 - st.run - 0.2]]), w.courses, 0, 7, 0, undefined, false, false);
      run(makePath([[xr, z0 - st.run - 0.2], [xr, z0]]), w.courses, 0, 9, 0, undefined, false, false);
      for (let i = 0; i < st.n; i++) {
        const y1 = (i + 1) * rise, zf = z0 + TREAD * 0.4 - i * TREAD;
        const half = st.w / 2;
        for (const q of [0, 1]) {
          const xa = xl + q * half + 0.004, xb = xa + half - 0.008;
          s.block([xa, zf], [xb, zf], y1 - rise, y1 - 0.055, 0.2, 0.012, { seed: i * 5 + q, order: i / st.n });
          k.prism(rect(xa, zf - TREAD - 0.03, xb, zf + 0.025), y1 - 0.055, y1, { chamfer: 0.01, seed: i * 7 + q, order: i / st.n });
        }
      }
    } else {
      run(line(w.half, 0), w.low, 0, 3);
      if (w.high) run(line(w.half - 1.2, w.bed), w.high, w.low * w.h, 11, 0, undefined, true, true, 0.35);
    }
    stones = s.count + k.count;
    return { s: s.build(), k: k.build(), face: Math.round(face * SQFT), stones };
  }, [w, stone, cap, c.pattern, batter]);
  useReport('wall', { face: g.face, courses: w.courses, steps: w.stairs?.n, stones: g.stones });
  // what fills the joints from behind
  const backing = useMemo(() => {
    const strip = (half: number, dz: number, y0: number, n: number) => {
      const p: number[] = [], ix: number[] = [];
      const m = 160, b = half - 0.3;
      for (let i = 0; i <= m; i++) { const x = -b + (i / m) * b * 2; const z = w.z(x) - dz - 0.2; p.push(x, y0, z, x, y0 + Math.max(0, stepDown(n, half - Math.abs(x) - 0.3) * w.h - 0.02), z); }
      for (let i = 0; i < m; i++) { const a = i * 2; ix.push(a, a + 2, a + 3, a, a + 3, a + 1); }
      const g2 = new THREE.BufferGeometry();
      g2.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g2.setIndex(ix);
      g2.computeVertexNormals();
      return g2;
    };
    if (w.stairs) return [];
    return [strip(w.half, 0, 0, w.low), ...(w.high ? [strip(w.half - 1.2, w.bed, w.low * w.h, w.high)] : [])];
  }, [w]);
  const plants = useMemo(() => {
    const out: { u: string; p: V3; s: number; r: number }[] = [];
    if (w.bed) for (let i = 0, x = -w.half + 3.2; x < w.half - 3; x += 1.15, i++) {
      const d = 1 + Math.sin(i * 2.7) * 0.28;
      out.push({ u: [MODELS.boxwood, MODELS.tallGrass, MODELS.fern][i % 3], p: [x, w.low * w.h - 0.04, w.z(x) - d], s: [0.95, 0.95, 1.7][i % 3], r: i * 1.3 });
    }
    for (let i = 0; i < 9; i++) {
      const x = -13 + i * 3.4 + Math.sin(i * 5) * 0.6;
      if (Math.abs(x) > w.half - 3 || (w.stairs && Math.abs(x - w.stairs.x) < 2)) continue;
      const zz = w.z(x) - w.bed - 1.1 - (i % 3) * 0.35;
      out.push({ u: i % 2 ? MODELS.tallGrass : MODELS.boxwood, p: [x, groundY(w, x, zz), zz], s: i % 2 ? 1.15 : 1.1, r: i });
    }
    return out;
  }, [w]);
  const lights = [-13, -5.5, 5.5, 13].filter((x) => Math.abs(x) < w.half - 1.5);
  return (
    <ZoneGroup id="wall">
      <StoneMesh geometry={g.s} blend={stone} buildKey={keyOf(c)} seconds={2.4} />
      <StoneMesh geometry={g.k} blend={cap} buildKey={keyOf(c)} seconds={2.4} />
      {backing.map((b, i) => <mesh key={i} geometry={b}><meshStandardMaterial color="#4a3123" roughness={1} side={THREE.DoubleSide} /></mesh>)}
      {plants.map((q, i) => <Model key={i} url={q.u} position={q.p} scale={q.s} rotation-y={q.r} />)}
      {lights.map((x) => <WallWash key={x} x={x} z={w.z(x) + 0.3} />)}
    </ZoneGroup>
  );
});

/** Up-light grazing the split face at dusk. */
function WallWash({ x, z }: { x: number; z: number }) {
  const { night } = useEnv();
  if (!night) return null;
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.06}><cylinderGeometry args={[0.05, 0.06, 0.12, 12]} /><meshBasicMaterial color="#ffdca8" toneMapped={false} /></mesh>
      <GlowDisc position={[0, 0.04, 0.1]} radius={1.1} opacity={0.4} />
    </group>
  );
}

/* ===================================================================== */

/** Everything the visitor can configure. */
export function ConfigurableYard() {
  const { design, wall } = useScene();
  const z = design.zones;
  return (
    <>
      {z.driveway.on && <Driveway c={z.driveway} />}
      {z.walkway.on && <Walkway c={z.walkway} />}
      {z.patio.on && <Patio c={z.patio} />}
      {z.poolDeck.on && <Pool c={z.poolDeck} />}
      {z.firePit.on && <Fire c={z.firePit} />}
      {z.wall.on && <Wall c={z.wall} w={wall} />}
    </>
  );
}
