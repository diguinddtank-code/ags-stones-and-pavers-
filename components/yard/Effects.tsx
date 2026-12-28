import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { LEAF_LAYER } from './materials';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/** Desktop only: contact shading in joints and under caps, and a soft glow around lights at dusk. */
export function Effects({ night }: { night: boolean }) {
  const { gl, scene, camera, size } = useThree();
  const dpr = useThree((s) => s.viewport.dpr);
  const fx = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    const composer = new EffectComposer(gl, target);
    composer.addPass(new RenderPass(scene, camera));
    const ao = new GTAOPass(scene, camera, 4, 4);
    ao.updateGtaoMaterial({ radius: 0.32, distanceExponent: 1.4, thickness: 1, scale: 1.25, samples: 12 });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
    // Leaf cards and grass are cut-outs: the normal pass would see them as solid sheets.
    const internals = ao as unknown as { _overrideVisibility: () => void; _visibilityCache: THREE.Object3D[] };
    internals._overrideVisibility = () => {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!o.visible) return;
        if (m.userData.noAO || (m.isMesh && (m.material as THREE.Material).transparent)) {
          o.visible = false;
          internals._visibilityCache.push(o);
        }
      });
    };
    // Then draw the leaves into that pass with their real outlines. Skipping them altogether would
    // print the contact shading of whatever stands behind a shrub onto the shrub.
    const masks = new WeakMap<THREE.Material, THREE.MeshBasicMaterial>();
    const mask = (m: THREE.MeshStandardMaterial) => {
      let k = masks.get(m);
      if (!k) masks.set(m, (k = new THREE.MeshBasicMaterial({ map: m.map, alphaTest: 0.32, side: THREE.DoubleSide, toneMapped: false, fog: false })));
      k.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0);').replace('#include <colorspace_fragment>', ''); };
      return k;
    };
    const raw = ao as unknown as { _renderOverride: (...a: unknown[]) => void; };
    const solid = raw._renderOverride.bind(ao);
    raw._renderOverride = (...a) => {
      solid(...a);
      const leaves: [THREE.Mesh, THREE.Material][] = [];
      scene.traverse((o) => { if (o.layers.isEnabled(LEAF_LAYER) && (o as THREE.Mesh).isMesh) leaves.push([o as THREE.Mesh, (o as THREE.Mesh).material as THREE.Material]); });
      const { background } = scene, seen = camera.layers.mask, clear = gl.autoClear, shadows = gl.shadowMap.autoUpdate;
      leaves.forEach(([o, m]) => { o.visible = true; o.material = mask(m as THREE.MeshStandardMaterial); });
      scene.background = null;
      camera.layers.set(LEAF_LAYER);
      gl.autoClear = false;
      gl.shadowMap.autoUpdate = false;
      gl.setRenderTarget(a[2] as THREE.WebGLRenderTarget);
      gl.render(scene, camera);
      gl.shadowMap.autoUpdate = shadows;
      gl.autoClear = clear;
      camera.layers.mask = seen;
      scene.background = background;
      leaves.forEach(([o, m]) => { o.material = m; });
    };
    composer.addPass(ao);
    const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.35, 0.5, 1);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    return { composer, bloom };
  }, [gl, scene, camera]);
  useEffect(() => {
    fx.composer.setPixelRatio(dpr);
    fx.composer.setSize(size.width, size.height);
  }, [fx, size, dpr]);
  useEffect(() => { fx.bloom.enabled = night; }, [fx, night]);
  useEffect(() => () => fx.composer.dispose(), [fx]);
  useFrame(() => fx.composer.render(), 1);
  return null;
}
