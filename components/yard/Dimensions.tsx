import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { dimText, getZone, type ZoneId } from '../../lib/yardDesign';
import { dimLines, type DimLine } from './layout';
import { FT } from './stone';
import { useScene } from './materials';

/*
 * Tape-measure lines for the open area. The gold end is a handle: drag it and
 * the stones are re-laid to the new size.
 */

interface Props {
  zone: ZoneId;
  onDim: (id: ZoneId, key: string, value: number) => void;
}

export function Dimensions({ zone, onDim }: Props) {
  const { design } = useScene();
  const lines = useMemo(() => dimLines(design, zone), [design, zone]);
  return <>{lines.map((l) => <Tape key={`${zone}${l.key}`} zone={zone} line={l} onDim={onDim} />)}</>;
}

function Tape({ zone, line, onDim }: { zone: ZoneId; line: DimLine; onDim: Props['onDim'] }) {
  const { design } = useScene();
  const controls = useThree((s) => s.controls) as unknown as { enabled: boolean } | null;
  const camera = useThree((s) => s.camera);
  const dim = getZone(zone).dims.find((d) => d.key === line.key)!;
  const value = design.zones[zone].dims[line.key];
  const [hot, setHot] = useState(false);
  const drag = useRef<{ start: number; from: number } | null>(null);
  const knob = useRef<THREE.Group>(null);
  const ends = useRef<THREE.Group[]>([]);

  const a = useMemo(() => new THREE.Vector3(...line.a), [line.a]);
  const b = useMemo(() => new THREE.Vector3(...line.b), [line.b]);
  const dir = useMemo(() => new THREE.Vector3(...line.dir), [line.dir]);
  const mid = a.clone().lerp(b, 0.5);
  const len = a.distanceTo(b);
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()), [a, b]);

  // keep line weight and handle size constant on screen
  useFrame(() => {
    const k = Math.min(3, Math.max(0.5, camera.position.distanceTo(b) / 13));
    knob.current?.scale.setScalar(k * (hot || drag.current ? 1.25 : 1));
    ends.current.forEach((g) => g?.scale.set(k, 1, k));
  });

  /** Where the pointer ray comes closest to the handle's axis, in meters along it. */
  const along = (ray: THREE.Ray) => {
    const w = b.clone().sub(ray.origin);
    const dd = dir.dot(ray.direction);
    const den = 1 - dd * dd;
    if (Math.abs(den) < 1e-3) return null;
    return (ray.direction.dot(w) * dd - dir.dot(w)) / den;
  };
  const down = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const s = along(e.ray);
    if (s === null) return;
    (e.target as Element).setPointerCapture(e.pointerId);
    drag.current = { start: b.dot(dir) + s, from: value };
    if (controls) controls.enabled = false;
  };
  const move = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    e.stopPropagation();
    const s = along(e.ray);
    if (s === null) return;
    const travel = b.dot(dir) + s - drag.current.start;
    const per = dim.unit === 'steps' ? travel / (0.1524) : (travel / FT) * line.gain;
    const raw = drag.current.from + per;
    const next = Math.min(dim.max, Math.max(dim.min, dim.min + Math.round((raw - dim.min) / dim.step) * dim.step));
    if (next !== value) onDim(zone, line.key, next);
  };
  const up = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    e.stopPropagation();
    (e.target as Element).releasePointerCapture(e.pointerId);
    drag.current = null;
    if (controls) controls.enabled = true;
  };

  return (
    <group>
      <group position={mid} quaternion={quat}>
        <group ref={(g) => { if (g) ends.current[0] = g; }}>
          <mesh renderOrder={10}><cylinderGeometry args={[0.013, 0.013, len, 6]} /><meshBasicMaterial color="#fff8ea" depthTest={false} transparent opacity={0.95} toneMapped={false} /></mesh>
        </group>
      </group>
      <mesh position={a} renderOrder={10}><sphereGeometry args={[0.05, 14, 10]} /><meshBasicMaterial color="#fff8ea" depthTest={false} transparent toneMapped={false} /></mesh>
      <group ref={knob} position={b}>
        <mesh renderOrder={11}><sphereGeometry args={[0.13, 20, 14]} /><meshBasicMaterial color="#17191c" depthTest={false} transparent toneMapped={false} /></mesh>
        <mesh renderOrder={12}><sphereGeometry args={[0.095, 20, 14]} /><meshBasicMaterial color={hot ? '#ffd083' : '#e2a33a'} depthTest={false} transparent toneMapped={false} /></mesh>
        <mesh
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onClick={(e) => e.stopPropagation()}
          onPointerOver={(e) => { e.stopPropagation(); setHot(true); document.body.style.cursor = Math.abs(line.dir[1]) > 0.5 ? 'ns-resize' : 'ew-resize'; }}
          onPointerOut={() => { setHot(false); document.body.style.cursor = ''; }}
        >
          <sphereGeometry args={[0.42, 10, 8]} />
          <meshBasicMaterial transparent opacity={0} depthTest={false} depthWrite={false} />
        </mesh>
      </group>
      <Html position={line.tag ? a.clone().lerp(b, line.tag) : mid} center zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
        <span className="studio-tape">{dimText(dim, value)}</span>
      </Html>
    </group>
  );
}
