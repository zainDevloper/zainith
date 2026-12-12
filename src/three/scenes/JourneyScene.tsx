"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AnchoredGroup } from "../shared/AnchoredGroup";

type Props = { low: boolean; animate: boolean };

/**
 * 06 — JOURNEY scene: a double helix running down the timeline —
 * two strands that grow together, a quiet metaphor for learning + building.
 */
export function JourneyScene({ low, animate }: Props) {
  const helix = useRef<THREE.Group>(null);
  const progress = useRef(0);
  const t = useRef(0);
  const visible = useRef(false);
  const n = low ? 70 : 140;

  const { a, b, rungs } = useMemo(() => {
    const radius = 0.07;
    const turns = 7;
    const pa: number[] = [];
    const pb: number[] = [];
    const rg: number[] = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const y = 1 - u * 2;
      const ang = u * turns * Math.PI * 2;
      const ax = Math.cos(ang) * radius;
      const az = Math.sin(ang) * radius;
      pa.push(ax, y, az);
      pb.push(-ax, y, -az);
      if (i % 4 === 0) rg.push(ax, y, az, -ax, y, -az);
    }
    return { a: new Float32Array(pa), b: new Float32Array(pb), rungs: new Float32Array(rg) };
  }, [n]);

  useFrame((_, delta) => {
    if (!visible.current) return;
    if (animate) t.current += delta;
    if (helix.current) helix.current.rotation.y = t.current * 0.6 + progress.current * 6;
  });

  const pointMat = (color: string) => (
    <pointsMaterial
      color={color}
      size={0.05}
      sizeAttenuation
      transparent
      opacity={0.9}
      depthWrite={false}
      blending={THREE.AdditiveBlending}
    />
  );

  return (
    <AnchoredGroup name="journey" scale={0.5} progressRef={progress} visibleRef={visible}>
      <group ref={helix}>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[a, 3]} />
          </bufferGeometry>
          {pointMat("#3ee0ff")}
        </points>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[b, 3]} />
          </bufferGeometry>
          {pointMat("#8b6cff")}
        </points>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[rungs, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color="#2f6bff" transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} />
        </lineSegments>
      </group>
    </AnchoredGroup>
  );
}
