"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { markSceneReady, sceneStore } from "../store";

/**
 * Makes each section feel like its own 3D environment:
 * - the background and fog colour drift to that section's palette
 * - the camera dollies slightly closer or further (a gentle "travel" between rooms)
 * All values are eased every frame, so crossing sections is a smooth transition.
 */
const ENVIRONMENTS = [
  { bg: "#03040a", fog: "#060b1a", z: 8.0 }, // 01 Hero      — deep night
  { bg: "#070517", fog: "#130b2e", z: 7.6 }, // 02 About     — violet dusk
  { bg: "#020814", fog: "#061634", z: 8.2 }, // 03 Services  — electric blue
  { bg: "#03060f", fog: "#0a1328", z: 7.8 }, // 04 Tech      — steel
  { bg: "#020a10", fog: "#05191f", z: 8.0 }, // 05 Projects  — holographic teal
  { bg: "#060418", fog: "#100a26", z: 8.4 }, // 06 Journey   — indigo
  { bg: "#020617", fog: "#071a3a", z: 7.7 }, // 07 Contact   — signal blue
];

type Props = { animate: boolean };

export function SceneAtmosphere({ animate }: Props) {
  const invalidate = useThree((s) => s.invalidate);
  const palette = useMemo(
    () => ENVIRONMENTS.map((e) => ({ bg: new THREE.Color(e.bg), fog: new THREE.Color(e.fog), z: e.z })),
    [],
  );

  // With reduced motion the canvas only redraws on request: redraw when the section changes.
  useEffect(() => {
    if (animate) return;
    let last = -1;
    const id = window.setInterval(() => {
      if (sceneStore.section !== last) {
        last = sceneStore.section;
        invalidate();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [animate, invalidate]);

  useFrame((state, delta) => {
    const env = palette[sceneStore.section] ?? palette[0];
    const k = animate ? 1 - Math.exp(-delta * 1.6) : 1;
    const { scene, camera } = state;
    if (scene.background instanceof THREE.Color) scene.background.lerp(env.bg, k);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.lerp(env.fog, k);
    camera.position.z += (env.z - camera.position.z) * k;
    markSceneReady();
  });

  return null;
}
