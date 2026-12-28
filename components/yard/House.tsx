import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import type { Design } from '../../lib/yardDesign';
import { HOMES, Batch, usePBR, useEnv, type Spot } from './materials';

/*
 * Homes modelled in Blender (scripts/blender/house.py). The files carry geometry
 * and per-piece color only; the surfaces are assigned here by material name so
 * they share the textures the rest of the yard already uses.
 */

/** Meters covered by one texture-space unit in the packed files. Matches UV in house.py. */
const UV_SPAN = 64;

// The scan is a warm brown; poured walks around Atlanta are light gray.
export const CONCRETE = new THREE.Color(1.5, 1.72, 2.0);

const LOOK: Record<Design['house'], { wall: string; trim: string; door: string; shutter: string; garage: string }> = {
  white: { wall: '#f2ead8', trim: '#f8f3e8', door: '#25352f', shutter: '#2b3233', garage: '#a5764a' },
  sage: { wall: '#8b9482', trim: '#efece3', door: '#6b4128', shutter: '#39413a', garage: '#8a6a4b' },
  brick: { wall: '#e8dcd2', trim: '#eeeae0', door: '#1f2a33', shutter: '#20282b', garage: '#6e5540' },
};

function useSurface(tex: string, tile: number) {
  return usePBR(tex, [UV_SPAN / tile, UV_SPAN / tile]);
}

/** One material per name used in the Blender files. */
function useHomeMaterials(look: (typeof LOOK)['white'], brick: boolean, roofColor: string) {
  const { night } = useEnv();
  const wood = useSurface('stone/wood', 0.9), split = useSurface('stone/split', 0.9), grit = useSurface('stone/gravel', 0.42);
  const concrete = useSurface('stone/concrete', 2), bricks = useSurface('stone/brick', 1.15);
  const mats = useMemo(() => {
    const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, ...p });
    return {
      trim: std({ roughness: 0.55 }), clad: std({ roughness: 0.72 }), shutter: std({ roughness: 0.5 }), door: std({ roughness: 0.38 }),
      garage: std({ ...wood, roughness: 0.9 }), stone: std({ ...split, roughness: 1, normalScale: new THREE.Vector2(1.1, 1.1) }),
      roof: std({ ...grit, roughness: 1 }), cap: std({ ...concrete, color: CONCRETE }), concrete: std({ ...concrete, color: CONCRETE }),
      mortar: std({ color: '#8d877c', roughness: 1 }), seam: std({ color: '#3a3e41', roughness: 0.42, metalness: 0.55 }),
      black: std({ color: '#191a1b', roughness: 0.45, metalness: 0.3 }), metal: std({ color: '#a8a6a0', roughness: 0.4, metalness: 0.6 }), clay: std({ color: '#a4573a', roughness: 0.9 }),
      // A mirror added over the room behind it: what real glass does, without sorting or refraction.
      glass: new THREE.MeshStandardMaterial({ color: '#5d666c', metalness: 1, roughness: 0.03, envMapIntensity: 1.15, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
      room: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), curtain: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
      lamp: new THREE.MeshBasicMaterial(),
    };
  }, [wood, split, grit, concrete]);
  useMemo(() => {
    mats.trim.color.set(look.trim);
    mats.shutter.color.set(look.shutter);
    mats.door.color.set(look.door);
    mats.garage.color.set(look.garage).multiplyScalar(1.8);
    mats.stone.color.setRGB(1.85, 1.68, 1.42);
    mats.roof.color.set(roofColor).multiplyScalar(1.7);
    mats.clad.color.set(look.wall);
    if (brick) mats.clad.color.multiply(new THREE.Color(1.75, 1.5, 1.4)); // the scan is darker than Georgia red brick
    Object.assign(mats.clad, brick ? bricks : { map: null, normalMap: null, aoMap: null, roughnessMap: null });
    mats.clad.roughness = brick ? 1 : 0.72;
    mats.clad.needsUpdate = true;
  }, [mats, look, brick, bricks, roofColor]);
  useMemo(() => {
    if (night) { mats.room.color.setRGB(1.5, 0.98, 0.52); mats.curtain.color.setRGB(1.35, 0.95, 0.58); mats.lamp.color.setRGB(4, 2.5, 1.2); }
    else { mats.room.color.setRGB(0.2, 0.2, 0.2); mats.curtain.color.setRGB(0.56, 0.56, 0.55); mats.lamp.color.setRGB(0.75, 0.68, 0.55); }
    mats.glass.envMapIntensity = night ? 0.5 : 1.15;
  }, [mats, night]);
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);
  return mats as Record<string, THREE.Material>;
}

const QUIET = new Set(['room', 'curtain', 'lamp', 'glass', 'mortar']);

export const House = React.memo(function House() {
  const { house } = useEnv();
  const mats = useHomeMaterials(LOOK[house], house === 'brick', '#5d5e60');
  const at = useMemo<Spot[]>(() => [{ at: [0, 0, 0] }], []);
  return (
    <>
      <Batch url={HOMES.house} spots={at} materials={mats} quiet={QUIET} />
      <Batch url={HOMES[house]} spots={at} materials={mats} quiet={QUIET} />
    </>
  );
});

const STREET_A: Spot[] = [{ at: [-48, 0, 0] }, { at: [0, 0, 50], turn: Math.PI }];
const STREET_B: Spot[] = [{ at: [47, 0, -1], tint: '#cfd6d6' }, { at: [-28, 0, 49], turn: Math.PI, tint: '#e4dccb' }, { at: [33, 0, 49], turn: Math.PI, tint: '#aeb7a4' }];
const PLAIN = { ...LOOK.brick, shutter: '#23292b' }, BOARDS = { ...LOOK.white, wall: '#ffffff', garage: '#d9d5cc' };

/** The homes across the lawn and the street, two models drawn five times. */
export const Street = React.memo(function StreetHomes() {
  const a = useHomeMaterials(PLAIN, true, '#6a6662'), b = useHomeMaterials(BOARDS, false, '#5a5c5f');
  return (
    <>
      <Batch url={HOMES.neighborA} spots={STREET_A} materials={a} quiet={QUIET} />
      <Batch url={HOMES.neighborB} spots={STREET_B} materials={b} quiet={QUIET} tinted="clad" />
    </>
  );
});
export const NEIGHBORS = [...STREET_A, ...STREET_B];
