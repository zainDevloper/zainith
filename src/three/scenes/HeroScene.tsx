"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sceneStore } from "../store";
import { screenToWorld } from "../shared/anchor";
import { EnergyCore } from "./hero/EnergyCore";
import { OrbitRings } from "./hero/OrbitRings";
import { NeuralShell } from "./hero/NeuralShell";
import { SegmentHalo } from "./hero/SegmentHalo";

type Props = { low: boolean; animate: boolean };

/**
 * The Hero's 3D centerpiece. It stays locked to the element marked
 * `data-hero-anchor` on the page (the portrait frame), so the HTML layout
 * decides where it sits on desktop, tablet and mobile.
 * Its lights stay switched on even when the Hero is off-screen: turning lights
 * on and off forces every material to recompile, which would cause stutters.
 */
export function HeroScene({ low, animate }: Props) {
  const root = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const top = useRef(new THREE.Vector3());
  const bottom = useRef(new THREE.Vector3());

  useEffect(() => {
    anchor.current = document.querySelector<HTMLElement>("[data-hero-anchor]");
  }, []);

  useFrame((state, delta) => {
    const g = root.current;
    const content = tilt.current;
    const el = anchor.current;
    if (!g || !content || !el) return;

    const r = el.getBoundingClientRect();
    const { width: w, height: h } = state.size;
    const visible = r.bottom > -h * 0.6 && r.top < h * 1.6;
    content.visible = visible;
    if (!visible) return;

    // Follow the anchor's centre and size it relative to the anchor's height.
    state.camera.updateMatrixWorld();
    screenToWorld(r.left + r.width / 2, r.top, w, h, state.camera, top.current);
    screenToWorld(r.left + r.width / 2, r.bottom, w, h, state.camera, bottom.current);
    const worldHeight = top.current.distanceTo(bottom.current);
    g.position.lerpVectors(top.current, bottom.current, 0.5);

    const p = sceneStore.heroProgress;
    const base = worldHeight * (low ? 0.6 : 0.56);
    g.scale.setScalar(base * (1 + p * 0.35));

    // Gentle tilt toward the pointer + a turn as the page scrolls.
    if (tilt.current) {
      const k = animate ? 1 - Math.exp(-delta * 3) : 1;
      const tx = animate ? sceneStore.pointer.y * 0.25 : 0;
      const ty = animate ? sceneStore.pointer.x * 0.35 : 0;
      tilt.current.rotation.x += (tx + p * 0.5 - tilt.current.rotation.x) * k;
      tilt.current.rotation.y += (ty + p * 1.1 - tilt.current.rotation.y) * k;
    }
  });

  return (
    <group ref={root}>
      <pointLight position={[2.5, 1.5, 2.5]} color="#3ee0ff" intensity={14} distance={9} />
      <pointLight position={[-2.5, -1.2, 2]} color="#2f6bff" intensity={12} distance={9} />
      <pointLight position={[0, 2.5, -1.5]} color="#8b6cff" intensity={6} distance={8} />
      <group ref={tilt} visible={false}>
        <EnergyCore animate={animate} detail={low ? 24 : 48} />
        <SegmentHalo count={low ? 36 : 64} animate={animate} />
        <OrbitRings animate={animate} />
        <NeuralShell count={low ? 70 : 150} animate={animate} />
      </group>
    </group>
  );
}
