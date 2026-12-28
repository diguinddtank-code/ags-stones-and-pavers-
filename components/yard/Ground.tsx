import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { flat, rect, type P } from './geo';
import { hardOutlines, hillY, groundY, poolPlan, type WallPlan } from './layout';
import { bounds, classifier, rng } from './stone';
import { PBR, usePBR, useEnv, useScene, useSettled } from './materials';

const FAR = 240;

/**
 * Lawn: the photographed grass sampled at two scales and rotations so it never
 * tiles visibly, plus broad tone changes and faint mower stripes.
 */
function useLawnMaterial(hole?: { x: number; z0: number; z1: number; w: number } | null) {
  const maps = usePBR('stone/lawn', [1, 1]);
  const hu = useRef({ value: new THREE.Vector4() });
  hu.current.value.set(hole ? hole.x - hole.w / 2 : 1e4, hole ? hole.x + hole.w / 2 : 1e4, hole?.z0 ?? 0, hole?.z1 ?? 0);
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ ...maps, roughness: 1, metalness: 0, normalScale: new THREE.Vector2(0.7, 0.7), envMapIntensity: 0.6 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uHole = hu.current;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW;\nuniform vec4 uHole;')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= 0.12;\nmaterial.specularF90 = 0.04;') // no wet sheen against the sun
        .replace(
          '#include <map_fragment>',
          `if (vW.x > uHole.x && vW.x < uHole.y && vW.z > uHole.z && vW.z < uHole.w) discard;
           vec2 g = vW.xz;
           vec3 ga = texture2D(map, g * 0.42).rgb;
           vec3 gb = texture2D(map, mat2(0.8, 0.6, -0.6, 0.8) * g * 0.171 + 0.37).rgb;
           float patchy = texture2D(map, g * 0.013).g * 0.6 + texture2D(map, g * 0.041 + 0.2).g * 0.4;
           float stripe = smoothstep(-0.25, 0.25, sin((g.x * 0.94 + g.y * 0.34) * 3.6));
           float near = 1.0 - smoothstep(18.0, 70.0, length(vViewPosition));
           vec3 lawn = mix(ga, gb, 0.5) * vec3(1.47, 1.1, 1.18);
           lawn *= 0.72 + patchy * 1.75 + (stripe - 0.5) * 0.16 * near;
           lawn = mix(lawn, lawn * vec3(1.16, 1.0, 0.8), smoothstep(0.12, 0.3, patchy) * 0.6);
           diffuseColor.rgb *= lawn;`
        );
    };
    return m;
  }, [maps]);
  useEffect(() => () => mat.dispose(), [mat]);
  return mat;
}

/** The hill the wall holds back: one surface that follows wall height, length, terraces and end banks. */
function Hill({ w }: { w: WallPlan }) {
  const { lawn, bed, sides } = useMemo(() => {
    const all: number[] = [];
    for (let x = -31; x <= 31.01; x += 0.4) all.push(x);
    for (const x of [33, 36, 41, 48, 58, 72, 95, 140, 200]) { all.push(x); all.unshift(-x); }
    const strip = (ds: [number, 'before' | 'after'][], xs = all) => {
      const p: number[] = [], uv: number[] = [], ix: number[] = [];
      ds.forEach(([d, side]) =>
        xs.forEach((x) => {
          const z = w.z(x) - d;
          p.push(x, hillY(w, x, d, side), z);
          uv.push(x, z);
        })
      );
      const n = xs.length;
      for (let r = 0; r < ds.length - 1; r++) for (let i = 0; i < n - 1; i++) {
        const a = r * n + i;
        ix.push(a, a + 1, a + n + 1, a, a + n + 1, a + n);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(ix);
      g.computeVertexNormals();
      return g;
    };
    const start = 0.16;
    const rows = [0, 0.25, 0.5, 0.9, 1.4, 2, 2.7, 3.5, 4.5, 6, 8, 10.5, 14, 19, 26, 36, 60, 110, 190];
    const edge = w.half - 0.9;
    const front = [start, 0.5, 0.9, 1.3, 1.7, w.bed + start].map((d) => [d, 'before'] as [number, 'before']);
    return {
      // past the ends of a terraced wall the planting bed turns back into lawn
      sides: w.bed ? [strip(front, all.filter((x) => x <= -edge + 0.4)), strip(front, all.filter((x) => x >= edge - 0.4))] : [],
      lawn: strip(rows.map((r) => [w.bed + start + r, 'after'])),
      bed: w.bed ? strip(front, all.filter((x) => Math.abs(x) <= edge)) : null,
    };
  }, [w]);
  useEffect(() => () => { lawn.dispose(); bed?.dispose(); sides.forEach((g) => g.dispose()); }, [lawn, bed, sides]);
  const s = w.stairs;
  const mat = useLawnMaterial(s ? { x: s.x, w: s.w + 0.3, z0: w.z(0) - s.run - 0.02, z1: w.z(0) + 1 } : null);
  return (
    <>
      <mesh geometry={lawn} material={mat} position-y={0.012} receiveShadow />
      {sides.map((g, i) => <mesh key={i} geometry={g} material={mat} position-y={0.012} receiveShadow />)}
      {bed && (
        <mesh geometry={bed} receiveShadow>
          <PBR tex="stone/mulch" tile={1.6} color="#8d7460" />
        </mesh>
      )}
    </>
  );
}

/** Real blades over the parts of the lawn a visitor stands close to. */
const Blades = React.memo(function Blades({ w, hard }: { w: WallPlan; hard: P[][] }) {
  const { quality, still } = useEnv();
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const time = useRef({ value: 0 });
  const per = quality === 'high' ? 2600 : 620;
  const geo = useMemo(() => {
    const p: number[] = [], c: number[] = [], ix: number[] = [];
    const r = rng(5);
    for (let b = 0; b < 7; b++) {
      const a = r() * 6.283, q = r() * 0.1, h = 0.045 + r() * 0.04, lean = 0.015 + r() * 0.035, wd = 0.0042;
      const x = Math.cos(a * 2.1) * q, z = Math.sin(a * 2.1) * q;
      const sx = -Math.sin(a) * wd, sz = Math.cos(a) * wd;
      const o = p.length / 3;
      p.push(x - sx, 0, z - sz, x + sx, 0, z + sz, x + Math.cos(a) * lean * 0.4 + sx * 0.7, h * 0.6, z + Math.sin(a) * lean * 0.4 + sz * 0.7, x + Math.cos(a) * lean * 0.4 - sx * 0.7, h * 0.6, z + Math.sin(a) * lean * 0.4 - sz * 0.7, x + Math.cos(a) * lean, h, z + Math.sin(a) * lean);
      const k = 0.85 + r() * 0.3;
      [0.5, 0.5, 0.95, 0.95, 1.35].forEach((v) => c.push(v * k, v * k, v * k));
      ix.push(o, o + 1, o + 2, o, o + 2, o + 3, o + 3, o + 2, o + 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setIndex(ix);
    return g;
  }, []);
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: '#6a7434', roughness: 0.8, side: THREE.DoubleSide, vertexColors: true, envMapIntensity: 0.5 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uT = time.current;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vec4 root = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
         float gust = sin(uT * 1.4 + root.x * 0.5 + root.z * 0.35) + 0.5 * sin(uT * 3.1 + root.x * 1.7);
         transformed.xz += gust * 0.09 * transformed.y;`
      );
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0;\nvec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= 0.12;\nmaterial.specularF90 = 0.04;');
    };
    return m;
  }, []);
  // The lawn is laid in tiles. Each one draws fewer blades the farther the camera is, and none
  // where a blade would be thinner than a pixel, so an overview costs next to nothing.
  useEffect(() => {
    const boxes = hard.map(bounds), tests = hard.map((h) => classifier(h));
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    TILES.forEach(([tx, tz], t) => {
      const mesh = refs.current[t];
      if (!mesh) return;
      const r = rng(21 + t * 7);
      let n = 0;
      for (let i = 0; i < per; i++) {
        const x = tx + (r() - 0.5) * TILE, z = tz + (r() - 0.5) * TILE;
        if (z > 19.4 || (x > -13 && x < 8.6 && z > -5 && z < 7.7)) continue; // sidewalk, house
        const d = w.z(x) - z;
        if (d > -0.34 && d < w.bed + 0.4) continue;
        if (w.stairs && Math.abs(x - w.stairs.x) < w.stairs.w / 2 + 0.35 && d > -1 && d < w.stairs.run + 0.2) continue;
        const p: P = [x, z];
        if (hard.some((h, k) => x > boxes[k][0] - 0.05 && x < boxes[k][2] + 0.05 && z > boxes[k][1] - 0.05 && z < boxes[k][3] + 0.05 && tests[k](p, 0.05) !== 'out')) continue;
        o.position.set(x, groundY(w, x, z), z);
        o.rotation.y = r() * 6.283;
        o.scale.setScalar(0.75 + r() * 0.6);
        o.updateMatrix();
        mesh.setMatrixAt(n, o.matrix);
        mesh.setColorAt(n, col.setHSL(0.2 + r() * 0.05, 0.34 + r() * 0.14, 0.5 + r() * 0.16));
        n++;
      }
      mesh.userData.n = mesh.count = n;
      if (n) mesh.computeBoundingSphere();
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  }, [w, hard, per]);
  useFrame(({ clock, camera }) => {
    if (!still) time.current.value = clock.elapsedTime;
    TILES.forEach(([x, z], t) => {
      const mesh = refs.current[t];
      if (!mesh) return;
      const d = Math.hypot(camera.position.x - x, camera.position.y, camera.position.z - z) - TILE * 0.6;
      mesh.count = Math.round((mesh.userData.n ?? 0) * Math.min(1, Math.max(0, (REACH - d) / (REACH * 0.55))));
      mesh.visible = mesh.count > 0;
    });
  });
  return (
    <>
      {TILES.map((_, t) => <instancedMesh key={t} ref={(m) => { refs.current[t] = m; }} args={[geo, mat, per]} receiveShadow userData={{ noAO: true }} />)}
    </>
  );
});
const TILE = 8, REACH = 30;
const TILES: P[] = [-16, -8, 0, 8, 16].flatMap((x) => [-32, -24, -16, -8, 0, 8, 16].map((z): P => [x, z]));

const ROAD = rect(-FAR + 1, 22.1, FAR - 1, 34.1);

export function Ground() {
  const { design, wall } = useScene();
  const pool = design.zones.poolDeck;
  const hole = useMemo(() => (pool.on ? poolPlan(pool).coping : null), [pool]);
  const wallOn = design.zones.wall.on;
  const geo = useMemo(() => flat(rect(-FAR, wallOn ? -40 : -FAR, FAR, FAR), hole ? [ROAD, hole] : [ROAD]), [hole, wallOn]);
  const mat = useLawnMaterial();
  const hard = useMemo(() => hardOutlines(design), [design]);
  const calm = useSettled(hard), calmWall = useSettled(wall);
  return (
    <group>
      <mesh geometry={geo} material={mat} rotation-x={-Math.PI / 2} receiveShadow />
      {wallOn && <Hill w={wall} />}
      <Blades w={calmWall} hard={calm} />
    </group>
  );
}
