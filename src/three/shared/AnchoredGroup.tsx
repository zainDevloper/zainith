"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { screenToWorld } from "./anchor";

type Props = {
  /** Matches an element with data-scene-anchor="<name>" on the page. */
  name: string;
  /** Size of the 3D content relative to the anchor element's height. */
  scale?: number;
  /** Receives 0 → 1 as the anchor scrolls from the bottom to the top of the screen. */
  progressRef?: RefObject<number>;
  /** Set to true/false each frame so the scene can skip its own work while hidden. */
  visibleRef?: RefObject<boolean>;
  children: ReactNode;
};

const top = new THREE.Vector3();
const bottom = new THREE.Vector3();

/**
 * Positions its children over a page element (marked with data-scene-anchor),
 * so the HTML layout decides where each section's 3D scene appears on every
 * screen size. Hidden automatically while the element is off-screen, so it
 * costs nothing to render then.
 */
export function AnchoredGroup({ name, scale = 0.5, progressRef, visibleRef, children }: Props) {
  const group = useRef<THREE.Group>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const misses = useRef(0);

  useEffect(() => {
    anchor.current = document.querySelector<HTMLElement>(`[data-scene-anchor="${name}"]`);
  }, [name]);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    if (!anchor.current || !anchor.current.isConnected) {
      // look the element up again, but not on every single frame
      if (misses.current++ % 30 !== 0) return;
      anchor.current = document.querySelector<HTMLElement>(`[data-scene-anchor="${name}"]`);
      if (!anchor.current) return;
    }

    const r = anchor.current.getBoundingClientRect();
    const { width: w, height: h } = state.size;
    const visible = r.height > 0 && r.bottom > -h * 0.25 && r.top < h * 1.25;
    g.visible = visible;
    if (visibleRef) visibleRef.current = visible;
    if (progressRef) {
      progressRef.current = THREE.MathUtils.clamp((h - r.top) / (h + r.height), 0, 1);
    }
    if (!visible) return;

    state.camera.updateMatrixWorld();
    screenToWorld(r.left + r.width / 2, r.top, w, h, state.camera, top);
    screenToWorld(r.left + r.width / 2, r.bottom, w, h, state.camera, bottom);
    g.position.lerpVectors(top, bottom, 0.5);
    g.scale.setScalar(top.distanceTo(bottom) * scale);
  });

  return (
    <group ref={group} visible={false}>
      {children}
    </group>
  );
}
