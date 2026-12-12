"use client";

import { useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import * as THREE from "three";
import { sceneStore } from "../store";

type Props = { animate: boolean };

/**
 * - Tracks the mouse / touch position for every scene.
 * - Drifts the camera slightly with the pointer (parallax depth).
 * - Creates a soft procedural reflection environment for metal surfaces
 *   (generated in code, nothing downloaded).
 * - With reduced motion, redraws the (otherwise paused) canvas on scroll.
 */
export function CameraRig({ animate }: Props) {
  const get = useThree((s) => s.get);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const { gl, scene } = get();
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.35;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [get]);

  useEffect(() => {
    sceneStore.invalidate = () => invalidate();
    if (animate) return;
    const redraw = () => invalidate();
    window.addEventListener("scroll", redraw, { passive: true });
    window.addEventListener("resize", redraw);
    return () => {
      window.removeEventListener("scroll", redraw);
      window.removeEventListener("resize", redraw);
    };
  }, [animate, invalidate]);

  useEffect(() => {
    if (!animate) return;
    const move = (e: PointerEvent) => {
      sceneStore.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      sceneStore.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [animate]);

  useFrame((state, delta) => {
    if (!animate) return;
    const cam = state.camera;
    const k = 1 - Math.exp(-delta * 2);
    const tx = sceneStore.pointer.x * 0.35;
    const ty = -sceneStore.pointer.y * 0.22;
    cam.position.x += (tx - cam.position.x) * k;
    cam.position.y += (ty - cam.position.y) * k;
    cam.lookAt(0, 0, 0);
  });

  return null;
}
