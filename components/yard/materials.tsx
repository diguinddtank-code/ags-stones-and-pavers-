import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import type { Blend, Design, Quantity, ZoneId } from '../../lib/yardDesign';
import { flat, type P } from './geo';
import type { WallPlan } from './layout';

/* ---------------- scene-wide state ---------------- */

/** What changes with every edit. Only a few components listen to it. */
export interface SceneState {
  design: Design;
  wall: WallPlan;
}
export const SceneContext = createContext<SceneState>(null as unknown as SceneState);
export const useScene = () => useContext(SceneContext);

/** What stays put while a visitor drags a size. */
export interface EnvState {
  house: Design['house'];
  night: boolean;
  active: ZoneId | null;
  quality: 'high' | 'low';
  still: boolean;
  onSelect: (id: ZoneId) => void;
  report: (id: ZoneId, q: Quantity) => void;
}
export const EnvContext = createContext<EnvState>(null as unknown as EnvState);
export const useEnv = () => useContext(EnvContext);

/** The value once it has stopped changing, for costly things nobody watches during a drag. */
export function useSettled<T>(value: T, ms = 280): T {
  const [v, set] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => set(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return v;
}

/* ---------------- photographed surfaces ---------------- */

export const texUrl = (tex: string, map: 'diff' | 'nor' | 'arm') => `/yard/${tex}/${map}.webp`;

const setOf = (tex: string) => [texUrl(tex, 'diff'), texUrl(tex, 'nor'), texUrl(tex, 'arm')];
export const preloadPBR = (tex: string) => useTexture.preload(setOf(tex));
/** Surfaces the house, street and lawn always need. */
export const BASE_SETS = [
  'stone/asphalt', 'stone/concrete', 'stone/brick', 'stone/mulch', 'stone/wood', 'stone/gravel', 'stone/lawn', 'stone/split',
];
/** Suspends until one set is in memory; costs nothing to retry. */
export function Loaded({ tex }: { tex: string }) {
  useTexture(setOf(tex));
  return null;
}
export function LoadedModel({ url }: { url: string }) {
  useGLTF(url);
  return null;
}

/** Loads a CC0 PBR set and returns repeat-adjusted copies of its maps. */
export function usePBR(tex: string, repeat: [number, number], turned = false) {
  const [diff, nor, arm] = useTexture(setOf(tex));
  const [rx, ry] = repeat;
  return useMemo(() => {
    const prep = (t: THREE.Texture, srgb: boolean) => {
      const c = t.clone();
      c.wrapS = c.wrapT = THREE.RepeatWrapping;
      c.repeat.set(rx, ry);
      if (turned) c.rotation = Math.PI / 2;
      c.anisotropy = 8;
      c.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      c.needsUpdate = true;
      return c;
    };
    const ao = prep(arm, false);
    return { map: prep(diff, true), normalMap: prep(nor, false), aoMap: ao, roughnessMap: ao };
  }, [diff, nor, arm, rx, ry, turned]);
}

type MatProps = { tex: string; repeat?: [number, number]; tile?: number; turned?: boolean } & Record<string, unknown>;

/** Standard material from a texture set. `tile` = meters per repeat on meter-UV geometry; `turned` lays wood grain along u. */
export function PBR({ tex, repeat, tile, turned, ...rest }: MatProps) {
  const r: [number, number] = repeat ?? [1 / (tile ?? 2), 1 / (tile ?? 2)];
  const maps = usePBR(tex, r, turned);
  return <meshStandardMaterial {...maps} roughness={1} metalness={0} {...rest} />;
}

/* ---------------- stones that lay themselves ---------------- */

// Each stone carries its place in the laying sequence (aOrder). uBuild runs 0 → 1:
// a stone is hidden, then drops the last half meter into its bed and stops dead.
const LAY = `
  float layT = clamp((uBuild * 1.3 - aOrder) / 0.3, 0.0, 1.0);
  float layE = layT * layT * (3.0 - 2.0 * layT);
  transformed.y += (1.0 - layE) * 0.5;
  if (layT <= 0.0) transformed = vec3(0.0, -80.0, 0.0);
`;
const patchLay = (u: { value: number }) => (sh: THREE.WebGLProgramParametersWithUniforms) => {
  sh.uniforms.uBuild = u;
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float aOrder;\nuniform float uBuild;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>\n${LAY}`);
};

interface StoneMeshProps {
  geometry: THREE.BufferGeometry;
  blend: Blend;
  /** Changing this replays the laying sequence. */
  buildKey: string;
  seconds?: number;
  delay?: number;
}
export function StoneMesh({ geometry, blend, buildKey, seconds = 1.6, delay = 0 }: StoneMeshProps) {
  const { still } = useEnv();
  const maps = usePBR(`stone/${blend.surface}`, [1, 1]);
  const build = useRef({ value: still ? 1 : 0 });
  const clock = useRef(0);
  const { mat, depth } = useMemo(() => {
    const lay = patchLay(build.current);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0 });
    mat.onBeforeCompile = lay;
    mat.customProgramCacheKey = () => 'stone';
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    depth.onBeforeCompile = lay;
    depth.customProgramCacheKey = () => 'stone-depth';
    return { mat, depth };
  }, []);
  useMemo(() => {
    Object.assign(mat, maps);
    // the maps average ~0.55 in linear light; bring stones back to their own tone
    mat.color.setScalar(blend.surface === 'travertine' || blend.surface === 'marble' ? 1.5 : 1.72);
    mat.roughness = blend.roughness ?? (blend.surface === 'travertine' ? 1.6 : 1);
    mat.normalScale.setScalar(blend.surface === 'split' || blend.surface === 'ledge' ? 1.25 : 0.8);
    mat.needsUpdate = true;
  }, [mat, maps, blend]);
  useEffect(() => {
    build.current.value = still ? 1 : 0;
    clock.current = -delay;
  }, [buildKey, still, delay]);
  useFrame((_, dt) => {
    if (build.current.value >= 1) return;
    clock.current += Math.min(dt, 0.05);
    build.current.value = Math.max(0, Math.min(1, clock.current / seconds));
  });
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => { mat.dispose(); depth.dispose(); }, [mat, depth]);
  return <mesh geometry={geometry} material={mat} customDepthMaterial={depth} castShadow receiveShadow />;
}

/** Joint sand / mortar showing between the stones. */
export function Bedding({ outline, holes, y, color }: { outline: P[]; holes?: P[][]; y: number; color: string }) {
  const geo = useMemo(() => flat(outline, holes), [outline, holes]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo} rotation-x={-Math.PI / 2} position-y={y} receiveShadow>
      <PBR tex="stone/gravel" tile={0.35} color={color} />
    </mesh>
  );
}

/* ---------------- models ---------------- */

/** Leaves also live on this layer, so contact shading can draw them with their cut-outs (Effects.tsx). */
export const LEAF_LAYER = 3;
const fixed = new WeakSet<THREE.Material>();
/** Leaf cards: cut-out edges, light wrapping the crown and a little sun through the leaves. */
function foliage(m: THREE.MeshStandardMaterial) {
  if (fixed.has(m)) return;
  fixed.add(m);
  m.transparent = false;
  m.depthWrite = true;
  m.alphaTest = 0.42;
  m.side = THREE.DoubleSide;
  m.roughness = 0.75;
  m.envMapIntensity = 0.75;
  m.onBeforeCompile = (sh) => {
    // crown normals point outward: test shadows just outside the crown, or low-resolution maps stripe it
    sh.vertexShader = sh.vertexShader.replace('#include <shadowmap_vertex>', THREE.ShaderChunk.shadowmap_vertex.replace('directionalLightShadows[ i ].shadowNormalBias', '0.2'));
    sh.fragmentShader = sh.fragmentShader
      // smaller mips average the cut-out away: give the alpha back so distant crowns stay full
      .replace('#include <map_fragment>', '#include <map_fragment>\nvec2 lx = dFdx(vMapUv) * 512.0, ly = dFdy(vMapUv) * 512.0;\ndiffuseColor.a *= 1.0 + max(0.0, 0.5 * log2(max(dot(lx, lx), dot(ly, ly)))) * (0.4);')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0;\nvec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;')
      .replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * 0.05;\n#include <opaque_fragment>');
  };
}

export function Model({ url, shadow = true, ...props }: { url: string; shadow?: boolean } & Record<string, unknown>) {
  const { scene } = useGLTF(url);
  const obj = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = shadow;
      m.receiveShadow = true;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (mat.name === 'leaf') { foliage(mat); m.userData.noAO = true; m.layers.enable(LEAF_LAYER); }
      if (mat.name === 'blade') mat.side = THREE.DoubleSide;
    });
    return c;
  }, [scene, shadow]);
  return <primitive object={obj} {...props} />;
}

const M = (n: string) => `/yard/models/${n}.glb`;
export const MODELS = {
  oakA: M('oak_a'), oakB: M('oak_b'), pine: M('pine'), boxwood: M('boxwood'), tallGrass: M('tall_grass'),
  shrubA: M('shrub_02'), shrubB: M('shrub_04'), shrubC: M('shrub_03'), fern: M('fern_02'),
  dining: M('outdoor_table_chair_set_01'), planter: M('planter_box_01'), pot: M('potted_plant_04'),
  adirondack: M('adirondack'), lounger: M('lounger'), sofa: M('sofa'), lowTable: M('low_table'), umbrella: M('umbrella'), grill: M('grill'),
};

/** Homes from scripts/blender/house.py. The wall finish is its own small file per house color. */
export const HOMES = {
  house: M('house'), white: M('clad_white'), sage: M('clad_sage'), brick: M('clad_brick'), neighborA: M('neighbor_a'), neighborB: M('neighbor_b'),
};

export interface Spot { at: [number, number, number]; turn?: number; scale?: number; tint?: string }

/** Distance versions, made on the fly: half the leaf cards a little enlarged, and no twigs. */
const thinned = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
function thin(g: THREE.BufferGeometry, leaf: boolean) {
  const have = thinned.get(g);
  if (have) return have;
  if (!leaf) {
    const ix = g.index!, p = g.attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3(), keep: number[] = [];
    for (let i = 0; i < ix.count; i += 3) {
      const t = [0, 1, 2].map((k) => ix.getX(i + k));
      const edge = Math.min(...t.map((v, k) => a.fromBufferAttribute(p, v).distanceTo(b.fromBufferAttribute(p, t[(k + 1) % 3]))));
      if (edge > 0.045) keep.push(...t);
    }
    const out = g.clone();
    out.setIndex(keep);
    thinned.set(g, out);
    return out;
  }
  const ix = g.index!, pos = g.attributes.position.clone() as THREE.BufferAttribute, keep: number[] = [];
  const c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let q = 0; q < ix.count / 6; q++) {
    if ((q >> 1) % 2) continue;
    const six = Array.from({ length: 6 }, (_, k) => ix.getX(q * 6 + k)), four = [...new Set(six)];
    c.set(0, 0, 0);
    four.forEach((i) => c.add(v.fromBufferAttribute(pos, i)));
    c.divideScalar(four.length);
    four.forEach((i) => { v.fromBufferAttribute(pos, i).sub(c).multiplyScalar(1.32).add(c); pos.setXYZ(i, v.x, v.y, v.z); });
    keep.push(...six);
  }
  const out = g.clone();
  out.setAttribute('position', pos);
  out.setIndex(keep);
  thinned.set(g, out);
  return out;
}

const PLAIN_TINT = new THREE.Color('#ffffff');
/** One model at many places, in one draw call per material. */
export function Batch({ url, spots, materials, quiet, tinted, shadow = true, far = false }: {
  url: string; spots: Spot[]; materials?: Record<string, THREE.Material>;
  /** Material names that neither cast shadows nor take part in contact shading. */
  quiet?: Set<string>;
  /** Material name that takes each spot's tint. */
  tinted?: string; shadow?: boolean; far?: boolean;
}) {
  const { scene } = useGLTF(url);
  const group = useMemo(() => {
    const out = new THREE.Group();
    const o = new THREE.Object3D(), m = new THREE.Matrix4();
    scene.updateMatrixWorld(true);
    scene.traverse((n) => {
      const src = n as THREE.Mesh;
      if (!src.isMesh) return;
      const own = src.material as THREE.MeshStandardMaterial, name = own.name;
      const leaf = name === 'leaf';
      if (leaf) foliage(own);
      if (name === 'blade') own.side = THREE.DoubleSide;
      const mesh = new THREE.InstancedMesh(far ? thin(src.geometry, leaf) : src.geometry, materials?.[name] ?? own, spots.length);
      spots.forEach((s, i) => {
        o.position.set(...s.at);
        o.rotation.y = s.turn ?? 0;
        o.scale.setScalar(s.scale ?? 1);
        o.updateMatrix();
        mesh.setMatrixAt(i, m.multiplyMatrices(o.matrix, src.matrixWorld));
        if (tinted === name) mesh.setColorAt(i, s.tint ? new THREE.Color(s.tint) : PLAIN_TINT);
      });
      mesh.computeBoundingSphere();
      const hush = quiet?.has(name);
      mesh.castShadow = shadow && !hush;
      mesh.receiveShadow = !hush;
      mesh.userData.noAO = leaf || far;
      if (leaf) mesh.layers.enable(LEAF_LAYER);
      out.add(mesh);
    });
    return out;
  }, [scene, spots, materials, quiet, tinted, shadow, far]);
  useEffect(() => () => group.children.forEach((c) => (c as THREE.InstancedMesh).dispose()), [group]);
  return <primitive object={group} />;
}

/* ---------------- interaction ---------------- */

/** Click / hover handling for everything that belongs to an area. */
export function ZoneGroup({ id, children }: { id: ZoneId; children: React.ReactNode }) {
  const { onSelect } = useEnv();
  return (
    <group
      onClick={(e) => {
        if (e.delta > 6) return; // a drag of the camera, not a click
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      {children}
    </group>
  );
}

/* ---------------- lights that only exist at dusk ---------------- */

let glowTex: THREE.Texture | null = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,214,150,0.9)');
  grd.addColorStop(0.35, 'rgba(255,190,110,0.35)');
  grd.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}

/** Cheap fake light pool on the ground (no real light, no shader cost). */
export function GlowDisc({ position, radius = 1.2, opacity = 0.75 }: { position: [number, number, number]; radius?: number; opacity?: number }) {
  const { night } = useEnv();
  if (!night) return null;
  return (
    <mesh position={position} rotation-x={-Math.PI / 2} renderOrder={2}>
      <planeGeometry args={[radius * 2, radius * 2]} />
      <meshBasicMaterial map={glowTexture()} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
}

/**
 * Bulb that glows at dusk. Only pass `light` for the handful of fixtures that
 * should cast real light (each real light costs shader time on every pixel).
 */
export function NightLight({
  position,
  color = '#ffcf8a',
  bulb = true,
}: {
  position: [number, number, number];
  color?: string;
  intensity?: number;
  distance?: number;
  bulb?: boolean;
  light?: boolean;
}) {
  const { night } = useEnv();
  return (
    <group position={position}>
      {bulb && (
        <mesh>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshBasicMaterial color={night ? color : '#d8d2c4'} toneMapped={!night} />
        </mesh>
      )}
    </group>
  );
}

/** Low bollard path light with a fake light pool. */
export function PathLight({ position }: { position: [number, number, number] }) {
  const { night } = useEnv();
  return (
    <group position={position}>
      <mesh position-y={0.3} castShadow>
        <cylinderGeometry args={[0.028, 0.034, 0.6, 10]} />
        <meshStandardMaterial color="#2b2b2b" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position-y={0.62}>
        <cylinderGeometry args={[0.095, 0.05, 0.05, 14]} />
        <meshStandardMaterial color="#2b2b2b" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position-y={0.56}>
        <cylinderGeometry args={[0.06, 0.06, 0.06, 10]} />
        <meshBasicMaterial color={night ? '#ffd9a0' : '#cfc7b8'} toneMapped={!night} />
      </mesh>
      <GlowDisc position={[0, 0.1, 0]} radius={1.1} />
    </group>
  );
}
