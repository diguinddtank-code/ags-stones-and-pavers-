import React, { useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { CameraControls, Environment, Html, useEnvironment, useGLTF } from '@react-three/drei';
import { BLENDS, ZONES, type Design, type Quantity, type ZoneId } from '../../lib/yardDesign';
import { House } from './House';
import { Neighborhood } from './Neighborhood';
import { ConfigurableYard } from './Zones';
import { Dimensions } from './Dimensions';
import { Effects } from './Effects';
import { FIRE_C, LEVEL, POOL_C, firePlan, patioPlan, pinOf, viewOf, wallPlan, type ViewMode, type WallPlan } from './layout';
import { BASE_SETS, HOMES, Loaded, LoadedModel, MODELS, SceneContext, EnvContext, preloadPBR, type EnvState, type SceneState } from './materials';

/*
 * The property. Units are meters; +z points to the street and the house sits at
 * the origin. Stone surfaces, HDR skies and some plants are CC0 scans
 * (ambientCG, Poly Haven); stones, trees and furniture are generated.
 */

function CameraRig({ design, active, mode, still }: { design: Design; active: ZoneId | null; mode: ViewMode; still: boolean }) {
  const ref = useRef<CameraControls>(null);
  const first = useRef(true);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const latest = useRef(design);
  latest.current = design;
  // Dragging a size must not move the camera under the visitor's hand: only
  // opening an area, changing its shape or picking a view reframes.
  const shape = active ? design.zones[active].layout : '';
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const v = viewOf(latest.current, active, mode);
    // Portrait screens see less sideways: back the camera off along its view line.
    const k = aspect < 1.25 ? Math.min(1.75, 1.25 / aspect) * (mode === 'eye' ? 0.75 : 1) : 1;
    const p = v.position.map((q, i) => v.target[i] + (q - v.target[i]) * k) as [number, number, number];
    if (mode === 'eye') p[1] = v.position[1];
    if (first.current) {
      first.current = false;
      if (!still) c.setLookAt(p[0] * 1.5, p[1] * 1.7, p[2] * 1.35, ...v.target, false);
    }
    c.smoothTime = 0.62;
    c.maxPolarAngle = mode === 'plan' ? 0.35 : Math.PI / 2.06;
    c.setLookAt(...p, ...v.target, !still);
  }, [active, shape, mode, aspect, still]);
  return <CameraControls ref={ref} makeDefault minDistance={2.2} maxDistance={78} draggingSmoothTime={0.1} dollySpeed={0.6} />;
}

/** Sun whose shadow frustum tightens around what is being looked at, so joints stay crisp up close. */
const SKY = '/yard/sky.hdr', DUSK = '/yard/sky-dusk.hdr';
const DAY: Record<string, [number, number, number]> = {
  // Raking light: across the face of the wall, over the paving toward the camera.
  home: [-27, 27, -11], driveway: [-24, 25, 6], walkway: [24, 24, -2], patio: [-24, 26, -17], poolDeck: [-22, 27, -12], firePit: [-20, 25, -14], wall: [-30, 27, 15],
};
function Sun({ night, quality, active, still }: { night: boolean; quality: 'high' | 'low'; active: ZoneId | null; still: boolean }) {
  const ref = useRef<THREE.DirectionalLight>(null);
  const at = useRef({ x: 1e9, z: 1e9, r: 0 });
  const v = useMemo(() => new THREE.Vector3(), []);
  const goal = useMemo(() => new THREE.Vector3(...(night ? ([34, 15, -26] as const) : DAY[active ?? 'home'])), [night, active]);
  const offset = useMemo(() => new THREE.Vector3(...DAY.home), []);
  useFrame((s, dt) => {
    const l = ref.current;
    const c = s.controls as unknown as { getTarget?: (v: THREE.Vector3) => THREE.Vector3; distance?: number } | null;
    if (!l || !c?.getTarget) return;
    c.getTarget(v);
    const r = Math.min(46, Math.max(11, (c.distance ?? 30) * 0.95));
    const q = at.current;
    const turning = offset.distanceToSquared(goal) > 0.02;
    if (turning) offset.lerp(goal, still ? 1 : 1 - Math.exp(-dt * 2.6));
    if (!turning && Math.hypot(q.x - v.x, q.z - v.z) < r * 0.12 && Math.abs(q.r - r) < r * 0.15) return;
    q.x = v.x; q.z = v.z; q.r = r;
    l.target.position.set(v.x, 0, v.z);
    l.position.copy(l.target.position).add(offset);
    l.target.updateMatrixWorld();
    const cam = l.shadow.camera;
    cam.left = cam.bottom = -r;
    cam.right = cam.top = r;
    cam.updateProjectionMatrix();
  });
  const size = quality === 'high' ? 4096 : 1536;
  return (
    <directionalLight
      ref={ref}
      intensity={night ? 0.5 : 3.5}
      color={night ? '#ffb27a' : '#fff1dc'}
      castShadow
      shadow-mapSize={[size, size]}
      shadow-camera-near={1}
      shadow-camera-far={130}
      shadow-bias={-0.00025}
      shadow-normalBias={0.025}
      shadow-radius={2.2}
    />
  );
}

/**
 * Five lamps that are always in the scene and get moved to where they are needed.
 * A fixed count matters: adding or removing a light would recompile every shader.
 */
function Lamps({ design, wall, night, active, still }: { design: Design; wall: WallPlan; night: boolean; active: ZoneId | null; still: boolean }) {
  const refs = useRef<(THREE.PointLight | null)[]>([]);
  const Z = design.zones;
  const slots = useMemo(() => {
    const front = active === 'driveway' || active === 'walkway';
    const p = patioPlan(Z.patio), r = firePlan(Z.firePit).r, [fx, fz] = FIRE_C;
    const pergola = Z.patio.on && Z.patio.layout === 'pergola';
    const kitchen = Z.firePit.layout === 'kitchen';
    const wash = (x: number) => ({ at: [x, 0.3, wall.z(x) + 0.6], color: '#ffc98a', day: 0, night: Z.wall.on ? 2.6 : 0, reach: 3 + wall.top * 1.4 });
    return [
      { at: kitchen ? [fx, 2.4, fz - r * 0.86 + 1.4] : Z.firePit.layout === 'fireplace' ? [fx, 1.1, fz - r * 0.86 + 1.9] : [fx, 1, fz], color: kitchen ? '#ffcf8a' : '#ff9440', day: kitchen ? 0 : 2.2, night: kitchen ? 8 : 12, reach: 13, flicker: !kitchen },
      { at: [pergola ? p.cx : 2.5, pergola ? 2.5 : p.top + 2.5, pergola ? p.z0 - p.d / 2 : -7.3], color: '#ffcf8a', day: 0, night: pergola ? 13 : 9, reach: 11 },
      { at: [POOL_C[0], -0.7, POOL_C[1]], color: '#7fe0ff', day: 0, night: Z.poolDeck.on ? 16 : 0, reach: 8 },
      front ? { at: [3, 2.7, 6.6], color: '#ffcf8a', day: 0, night: 9, reach: 9 } : wash(-5.5),
      front ? { at: [-8.8, 2.9, 7.4], color: '#ffcf8a', day: 0, night: 12, reach: 11 } : wash(5.5),
    ] as { at: [number, number, number]; color: string; day: number; night: number; reach: number; flicker?: boolean }[];
  }, [Z, wall, active]);
  useFrame((s) => {
    const l = refs.current[0], q = slots[0];
    if (!l || !q.flicker || still) return;
    const t = s.clock.elapsedTime;
    l.intensity = (Z.firePit.on ? (night ? q.night : q.day) : 0) * (1 + 0.14 * Math.sin(t * 11) + 0.09 * Math.sin(t * 17.3));
  });
  return (
    <>
      {slots.map((q, i) => (
        <pointLight key={i} ref={(l) => { refs.current[i] = l; }} position={q.at} color={q.color} intensity={i === 0 && !Z.firePit.on ? 0 : night ? q.night : q.day} distance={q.reach} decay={i === 2 ? 1.6 : 2} />
      ))}
    </>
  );
}

function Lights({ night, quality, active, still }: { night: boolean; quality: 'high' | 'low'; active: ZoneId | null; still: boolean }) {
  return (
    <>
      <Environment
        files={night ? DUSK : SKY}
        background
        backgroundBlurriness={0.03}
        environmentIntensity={night ? 0.34 : 0.85}
        backgroundIntensity={night ? 0.6 : 0.95}
      />
      <fog attach="fog" args={[night ? '#262a37' : '#c3d0d8', 130, 520]} />
      <hemisphereLight args={['#5c6c96', '#1c1a14']} intensity={night ? 0.55 : 0} />
      <Sun night={night} quality={quality} active={active} still={still} />
    </>
  );
}

/**
 * Compiles every shader in the background, then starts drawing. Without this the
 * first frame would freeze the page for seconds on Windows (ANGLE / Direct3D).
 */
function Ready({ onReady, night, onDrawn }: { onReady: () => void; night: boolean; onDrawn: () => void }) {
  const { gl, scene, camera, setFrameloop, get } = useThree();
  const n = useRef(0);
  const first = useRef(true);
  // Layout effect: the loop has to stop before a frame can slip in with the new lights.
  useLayoutEffect(() => {
    let live = true;
    if (process.env.NODE_ENV !== 'production') Object.assign(window, { __yard: { gl, scene, camera, get } });
    gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
    if (!first.current) setFrameloop('never'); // the last picture stays on screen meanwhile
    // same output settings as the composer's own target, or the programs would not match
    const like = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    const go = () => {
      if (!live) return;
      live = false;
      like.dispose();
      n.current = 0;
      if (first.current) onReady();
      else setFrameloop('always');
      first.current = false;
    };
    const t = window.setTimeout(go, 9000);
    // one task later, so the lights and environment of this commit are in the scene
    const k = window.setTimeout(() => {
      gl.setRenderTarget(like);
      const done = gl.compileAsync(scene, camera);
      gl.setRenderTarget(null);
      done.then(go, go);
    }, 30);
    return () => { live = false; window.clearTimeout(t); window.clearTimeout(k); };
  }, [gl, scene, camera, night, onReady, setFrameloop]);
  useFrame(() => { if (++n.current === 3) onDrawn(); });
  return null;
}

/** Hands the current frame to the page, for the estimate card. */
/** Two pictures for the estimate request: the whole property and, with an area open, what the visitor is looking at. */
export type Shots = { overview: string; detail?: string };
function Snapshot({ api, design, active }: { api: React.RefObject<(() => Shots | undefined) | null>; design: Design; active: ZoneId | null }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    api.current = () => {
      // Drawn at its own size, so a phone sends as sharp a picture as a desktop.
      const size = gl.getSize(new THREE.Vector2()), ratio = gl.getPixelRatio();
      const take = (w: number, h: number, aim?: (c: THREE.PerspectiveCamera) => void) => {
        const cam = (camera as THREE.PerspectiveCamera).clone();
        aim?.(cam);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld();
        gl.setPixelRatio(1);
        gl.setSize(w, h, false);
        gl.render(scene, cam);
        return gl.domElement.toDataURL('image/jpeg', 0.84);
      };
      try {
        const v = viewOf(design, null, 'orbit');
        return {
          detail: active ? take(1000, 625) : undefined,
          overview: take(1200, 750, (c) => { c.position.set(...v.position); c.lookAt(...v.target); }),
        };
      } catch {
        return undefined;
      } finally {
        gl.setPixelRatio(ratio);
        gl.setSize(size.x, size.y, false);
      }
    };
    return () => { api.current = null; };
  }, [api, gl, scene, camera, design, active]);
  return null;
}

export interface YardSceneProps {
  design: Design;
  active: ZoneId | null;
  mode: ViewMode;
  onSelect: (id: ZoneId | null) => void;
  onDim: (id: ZoneId, key: string, value: number) => void;
  report: (id: ZoneId, q: Quantity) => void;
  quality: 'high' | 'low';
  night: boolean;
  still: boolean;
  snapshot: React.RefObject<(() => Shots | undefined) | null>;
  /** Shaders are compiled: frames may be drawn. */
  onReady: () => void;
  /** A few frames are on screen in the current light. */
  onDrawn: () => void;
}

const YardScene: React.FC<YardSceneProps> = ({ design: wanted, active, mode, onSelect, onDim, report, quality, night, still, snapshot, onReady, onDrawn }) => {
  // Keep the current stones on screen while a new stone's textures load.
  const design = useDeferredValue(wanted);
  // ?clean hides measurements, for saving pictures of a design
  const [clean] = useState(() => new URLSearchParams(window.location.search).has('clean'));
  const wall = useMemo(() => (design.zones.wall.on ? wallPlan(design.zones.wall) : LEVEL), [design.zones.wall]);
  const ctx: SceneState = useMemo(() => ({ design, wall }), [design, wall]);
  const env: EnvState = useMemo(
    () => ({ house: design.house, night, active, quality, still, report, onSelect: (id: ZoneId) => onSelect(id) }),
    [design.house, night, active, quality, still, report, onSelect]
  );
  return (
    <EnvContext.Provider value={env}>
    <SceneContext.Provider value={ctx}>
      <Lights night={night} quality={quality} active={active} still={still} />
      <Lamps design={design} wall={wall} night={night} active={active} still={still} />
      <House />
      <ConfigurableYard />
      <Neighborhood />
      {active && !clean && design.zones[active].on && <Dimensions zone={active} onDim={onDim} />}
      {!active &&
        ZONES.filter((z) => design.zones[z.id].on).map((z) => (
          <Html key={z.id} position={pinOf(design, z.id)} center calculatePosition={pinOnScreen} zIndexRange={[12, 0]}>
            <button type="button" onClick={() => onSelect(z.id)} className="studio-pin">{z.name}</button>
          </Html>
        ))}
      <CameraRig design={design} active={active} mode={mode} still={still} />
      <Snapshot api={snapshot} design={design} active={active} />
      <Ready onReady={onReady} night={night} onDrawn={onDrawn} />
      {quality === 'high' && <Effects night={night} />}
    </SceneContext.Provider>
    </EnvContext.Provider>
  );
};

const v = new THREE.Vector3();
/** Projects a label, keeping it whole on narrow screens. */
const pinOnScreen = (el: THREE.Object3D, camera: THREE.Camera, size: { width: number; height: number }) => {
  v.setFromMatrixPosition(el.matrixWorld).project(camera);
  const x = (v.x * 0.5 + 0.5) * size.width;
  const near = x > -60 && x < size.width + 60;
  return [near ? Math.min(Math.max(x, 72), size.width - 72) : x, (0.5 - v.y * 0.5) * size.height];
};

const surfaces = (d: Design) => [...new Set(ZONES.flatMap((z) => [d.zones[z.id].blend, d.zones[z.id].border]).filter((b) => BLENDS[b]).map((b) => `stone/${BLENDS[b].surface}`))];

function Sky() {
  useEnvironment({ files: SKY });
  return null;
}
/** Everything is fetched side by side first, so the scene is built once instead of once per file. */
export const YardLoader: React.FC<YardSceneProps> = (props) => {
  const [sets] = useState(() => [...new Set([...BASE_SETS, ...surfaces(props.design)])]);
  const [models] = useState(() => [...Object.values(MODELS), HOMES.house, HOMES[props.design.house], HOMES.neighborA, HOMES.neighborB]);
  useMemo(() => {
    sets.forEach(preloadPBR);
    models.forEach((u) => useGLTF.preload(u));
    useEnvironment.preload({ files: SKY });
  }, [sets, models]);
  const later = useCallback(() => {
    props.onReady();
    window.setTimeout(() => {
      Object.values(BLENDS).forEach((b) => preloadPBR(`stone/${b.surface}`));
      useEnvironment.preload({ files: DUSK });
      Object.values(HOMES).forEach((u) => useGLTF.preload(u));
    }, 1500);
  }, [props.onReady]);
  return (
    <>
      {sets.map((t) => <Loaded key={t} tex={t} />)}
      {models.map((u) => <LoadedModel key={u} url={u} />)}
      <Sky />
      <Built {...props} onReady={later} />
    </>
  );
};
/** Mounts the scene only after its siblings above have stopped suspending. */
function Built(props: YardSceneProps) {
  const [go, setGo] = useState(false);
  useEffect(() => setGo(true), []);
  return go ? <YardScene {...props} /> : null;
}
