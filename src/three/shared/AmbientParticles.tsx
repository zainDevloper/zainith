"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sceneStore } from "../store";

type Props = { count: number; animate: boolean };

/**
 * A slow-drifting field of blue/cyan/violet light specks shared by every section.
 * Scroll parallax: the whole field turns as you move down the page, and swings
 * a little further at each new section — it feels like travelling through space.
 */
export function AmbientParticles({ count, animate }: Props) {
  const ref = useRef<THREE.Points>(null);
  const scroll = useRef(0);
  const drift = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scroll.current = max > 0 ? window.scrollY / max : 0;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#3ee0ff"),
      new THREE.Color("#2f6bff"),
      new THREE.Color("#c9d2e3"),
      new THREE.Color("#8b6cff"),
    ];
    // Simple seeded random so the field looks the same on every load.
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

    for (let i = 0; i < count; i++) {
      const r = 6 + rand() * 18;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
      positions[i * 3 + 2] = r * Math.cos(phi) - 6;
      const c = palette[Math.floor(rand() * palette.length)];
      colors.set([c.r, c.g, c.b], i * 3);
    }
    return { positions, colors };
  }, [count]);

  useFrame((_, delta) => {
    const p = ref.current;
    if (!p) return;
    if (animate) drift.current += delta * 0.012;
    const k = animate ? 1 - Math.exp(-delta * 2.5) : 1;
    // reduced motion: keep the field still
    const targetX = animate ? scroll.current * 0.9 + drift.current * 0.3 : 0;
    const targetY = animate ? drift.current + sceneStore.section * 0.22 : 0;
    p.rotation.x += (targetX - p.rotation.x) * k;
    p.rotation.y += (targetY - p.rotation.y) * k;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        vertexColors
        transparent
        opacity={0.75}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
