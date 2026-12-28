import React, { useMemo } from 'react';
import * as THREE from 'three';
import { type P } from './geo';
import { groundY, type WallPlan } from './layout';
import { Ground } from './Ground';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Batch, GlowDisc, MODELS, NightLight, PBR, useEnv, useScene, useSettled, type Spot } from './materials';
import { CONCRETE, NEIGHBORS, Street as Homes } from './House';

/*
 * Everything that is not configurable: ground, street, sidewalks, fences,
 * neighbouring homes and the tree line that frames the property.
 */

const FAR = 260;

function StreetLamp({ x, z, light }: { x: number; z: number; light?: boolean }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={2.2} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 4.4, 10]} />
        <meshStandardMaterial color="#1e2124" metalness={0.6} roughness={0.5} />
      </mesh>
      <mesh position-y={4.5} castShadow>
        <cylinderGeometry args={[0.28, 0.12, 0.45, 8]} />
        <meshStandardMaterial color="#1e2124" metalness={0.6} roughness={0.5} />
      </mesh>
      <NightLight position={[0, 4.3, 0]} color="#ffd9a8" />
      <GlowDisc position={[0, 0.06, 0]} radius={4} opacity={0.45} />
    </group>
  );
}

function Street() {
  return (
    <group>
      {/* near sidewalk, curb, road, far sidewalk */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 20.75]} receiveShadow>
        <planeGeometry args={[FAR * 2, 2.5]} />
        <PBR tex="stone/concrete" repeat={[FAR, 1.2]} color={CONCRETE} />
      </mesh>
      {[22.1, 34.1].map((z) => (
        <mesh key={z} position={[0, 0.06, z]} receiveShadow castShadow>
          <boxGeometry args={[FAR * 2, 0.16, 0.22]} />
          <meshStandardMaterial color="#c9c5bc" roughness={1} />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 28.1]} receiveShadow>
        <planeGeometry args={[FAR * 2, 12]} />
        <PBR tex="stone/asphalt" repeat={[FAR / 2, 3]} />
      </mesh>
      {Array.from({ length: 24 }, (_, i) => -138 + i * 12).map((x) => (
        <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.005, 28.1]}>
          <planeGeometry args={[5, 0.16]} />
          <meshStandardMaterial color="#e2cf74" roughness={0.8} />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 35.45]} receiveShadow>
        <planeGeometry args={[FAR * 2, 2.5]} />
        <PBR tex="stone/concrete" repeat={[FAR, 1.2]} color={CONCRETE} />
      </mesh>
      <StreetLamp x={-24} z={22.6} light />
      <StreetLamp x={22} z={22.6} light />
      <StreetLamp x={0} z={33.6} />
      {/* mailbox */}
      <group position={[-16.2, 0, 19.1]}>
        <mesh position-y={0.55} castShadow>
          <boxGeometry args={[0.12, 1.1, 0.12]} />
          <meshStandardMaterial color="#f2efe8" />
        </mesh>
        <mesh position-y={1.18} castShadow>
          <boxGeometry args={[0.28, 0.28, 0.55]} />
          <meshStandardMaterial color="#1f2a26" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

const FENCE = new THREE.Color('#a58a6c').multiplyScalar(1.5); // weathered cedar
const FENCE_H = 1.8;

/** A 2.4 m panel: separate boards of slightly different tone, a cap rail, and rails behind. */
function panelGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const board = (w: number, h: number, d: number, x: number, y: number, z: number, tone: number, flatways = false) => {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv, p = g.attributes.position, off = rnd() * 4;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (flatways ? p.getY(i) : p.getX(i)) / 0.9 + off, (flatways ? p.getX(i) : p.getY(i)) / 0.9 + off * 0.7);
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(tone), 3));
    g.translate(x, y, z);
    parts.push(g);
  };
  const n = 16, w = 2.4 / n;
  for (let i = 0; i < n; i++) board(w - 0.007, FENCE_H + 0.42, 0.02, -1.2 + (i + 0.5) * w, FENCE_H / 2 - 0.25, (rnd() - 0.5) * 0.008, 0.78 + rnd() * 0.4);
  board(2.4, 0.035, 0.14, 0, FENCE_H - 0.02, 0, 0.95, true);
  board(2.4, 0.09, 0.02, 0, FENCE_H - 0.09, 0.022, 0.9, true);
  board(2.4, 0.09, 0.02, 0, FENCE_H - 0.09, -0.022, 0.9, true);
  board(2.4, 0.14, 0.022, 0, 0.12, 0.022, 0.85, true);
  return mergeGeometries(parts);
}

/** Privacy fence in level panels that step with the grade. Two draw calls for the whole boundary. */
function Fence({ runs, wall }: { runs: [P, P][]; wall: WallPlan }) {
  const panel = useMemo(panelGeometry, []);
  const { panels, posts } = useMemo(() => {
    const panels: THREE.Matrix4[] = [], posts: THREE.Matrix4[] = [], o = new THREE.Object3D();
    runs.forEach(([from, to]) => {
      const dx = to[0] - from[0], dz = to[1] - from[1], len = Math.hypot(dx, dz), n = Math.round(len / 2.4);
      o.rotation.y = -Math.atan2(dz, dx);
      const at = (t: number): P => [from[0] + (dx * t) / n, from[1] + (dz * t) / n];
      for (let i = 0; i < n; i++) {
        const y = Math.max(...[0, 0.5, 1].map((t) => groundY(wall, ...at(i + t))));
        const m = at(i + 0.5), a = at(i);
        o.scale.set(len / n / 2.4, 1, 1);
        o.position.set(m[0], y, m[1]);
        o.updateMatrix();
        panels.push(o.matrix.clone());
        o.scale.set(1, 1, 1);
        o.position.set(a[0], y + FENCE_H / 2, a[1]);
        o.updateMatrix();
        posts.push(o.matrix.clone());
      }
    });
    return { panels, posts };
  }, [runs, wall]);
  const place = (list: THREE.Matrix4[]) => (m: THREE.InstancedMesh | null) => {
    if (!m) return;
    list.forEach((q, i) => m.setMatrixAt(i, q));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  };
  return (
    <>
      <instancedMesh ref={place(panels)} args={[panel, undefined, panels.length]} castShadow receiveShadow>
        <PBR tex="stone/wood" repeat={[1, 1]} color={FENCE} vertexColors />
      </instancedMesh>
      <instancedMesh ref={place(posts)} args={[undefined, undefined, posts.length]} castShadow receiveShadow>
        <boxGeometry args={[0.12, FENCE_H + 0.22, 0.12]} />
        <PBR tex="stone/wood" repeat={[0.2, 1]} color={FENCE} />
      </instancedMesh>
    </>
  );
}

// x, z, height scale, kind (o = oak, q = oak b, p = pine)
type T = [number, number, number, 'o' | 'q' | 'p'];
const NEAR_TREES: T[] = [
  [-20.5, 11.5, 1.05, 'o'], [17.5, 13.5, 0.95, 'q'], [23.5, -6, 1.15, 'o'], [-23.5, -9, 1.1, 'q'],
  [-24, -36, 1.05, 'o'], [-14, -42, 1.1, 'q'], [27, -31, 0.95, 'o'], [-3, -47, 1, 'p'], [9, -50, 1, 'q'], [-27, -45, 1.1, 'p'],
];
const FAR_TREES: T[] = [
  [-32, -66, 1.2, 'o'], [-22, -70, 1.1, 'p'], [-12, -66, 1.3, 'q'], [-3, -71, 1.2, 'p'], [6, -66, 1.2, 'o'], [16, -70, 1.15, 'p'], [26, -66, 1.25, 'q'], [36, -71, 1.1, 'p'],
  [-41, -30, 1.2, 'q'], [-47, -48, 1.2, 'p'], [-60, -34, 1.3, 'o'], [41, -30, 1.25, 'o'], [48, -46, 1.1, 'p'], [60, -34, 1.3, 'q'],
  [-39, -13, 1.1, 'p'], [-62, 12, 1.2, 'o'], [-38, 15, 0.9, 'q'], [38, -14, 1.1, 'p'], [61, 10, 1.2, 'q'], [38, 15.5, 0.9, 'o'],
  [-46, 62, 1.2, 'o'], [-15, 64, 1.3, 'p'], [-14, 41, 0.8, 'q'], [15, 41, 0.85, 'o'], [15, 64, 1.2, 'q'], [48, 62, 1.2, 'p'],
  [-80, -60, 1.6, 'q'], [80, -60, 1.6, 'o'], [-92, 0, 1.6, 'p'], [92, -4, 1.6, 'p'], [-55, -84, 1.7, 'o'], [0, -90, 1.7, 'q'], [55, -84, 1.7, 'p'], [30, -92, 1.6, 'o'], [-28, -92, 1.7, 'p'],
];
const BACK = -60;
const FENCES: [P, P][] = [[[-29.6, -4], [-29.6, BACK]], [[29.6, -4], [29.6, BACK]], [[-29.6, BACK], [29.6, BACK]]];
const TREE = { o: MODELS.oakA, q: MODELS.oakB, p: MODELS.pine };

/** Listens to the design; the houses and trees only follow once the visitor lets go. */
export function Neighborhood() {
  const { wall, design } = useScene();
  return (
    <>
      <Ground />
      <Surroundings wall={useSettled(wall)} patio={design.zones.patio.on} />
    </>
  );
}

const Surroundings = React.memo(function Surroundings({ wall, patio }: { wall: WallPlan; patio: boolean }) {
  const { quality } = useEnv();
  const far = useMemo(() => (quality === 'high' ? FAR_TREES : FAR_TREES.filter((_, i) => i % 2 === 0)), [quality]);
  const shrubs: [number, number, string, number][] = useMemo(() => [
    [-4.4, 6.05, MODELS.boxwood, 1.05], [-3.45, 6.2, MODELS.boxwood, 0.95], [-2.4, 6.05, MODELS.boxwood, 1.05], [-1.35, 6.2, MODELS.boxwood, 0.95], [-0.4, 6.3, MODELS.tallGrass, 0.85],
    [6.2, 6.1, MODELS.boxwood, 1], [7.15, 6.2, MODELS.boxwood, 1.05], [8.1, 6.0, MODELS.tallGrass, 0.95],
    [9.3, 3.5, MODELS.shrubB, 1.2], [9.2, 1.8, MODELS.boxwood, 1.2], [-13.4, 3, MODELS.boxwood, 1.1], [-13.4, 1.4, MODELS.boxwood, 1.1], [-13.4, -0.2, MODELS.shrubB, 1.1],
    ...NEIGHBORS.flatMap(({ at: [x, , z], turn }): [number, number, string, number][] => [-4.6, -2.8, 2.8, 4.6].map((q) => [x + (turn ? -q : q), z + (turn ? -5.6 : 5.6), MODELS.boxwood, 1.3])),
    ...(patio ? [] : ([[-3.5, -5.8, MODELS.boxwood, 1.1], [6.5, -5.8, MODELS.boxwood, 1.1]] as [number, number, string, number][])),
  ], [patio]);
  const groups = useMemo(() => {
    const by = (list: [string, Spot][]) => Object.entries(list.reduce<Record<string, Spot[]>>((m, [u, s]) => { (m[u] ??= []).push(s); return m; }, {}));
    return {
      shrubs: by(shrubs.map(([x, z, u, s]) => [u, { at: [x, 0, z], scale: s, turn: x * 3 }])),
      near: by(NEAR_TREES.map(([x, z, s, k]) => [TREE[k], { at: [x, groundY(wall, x, z) - 0.05, z], scale: s, turn: x * 1.7 }])),
      far: by(far.map(([x, z, s, k]) => [TREE[k], { at: [x, groundY(wall, x, z) - 0.1, z], scale: s, turn: x * 0.37 + z }])),
    };
  }, [shrubs, far, wall]);
  return (
    <group>
      <Street />
      <Fence wall={wall} runs={FENCES} />
      <Homes />
      {NEIGHBORS.map(({ at: [x, , z], turn }) => (
        <mesh key={x} rotation-x={-Math.PI / 2} position={[x + (turn ? 1 : -1) * 8.6, 0.015, z + (turn ? -1 : 1) * 11.5]} receiveShadow>
          <planeGeometry args={[5.6, 16]} />
          <PBR tex="stone/concrete" repeat={[2.5, 7]} color={CONCRETE} />
        </mesh>
      ))}
      {groups.shrubs.map(([u, s]) => <Batch key={u} url={u} spots={s} />)}
      {groups.near.map(([u, s]) => <Batch key={u} url={u} spots={s} />)}
      {groups.far.map(([u, s]) => <Batch key={u} url={u} spots={s} shadow={false} far />)}
    </group>
  );
});
