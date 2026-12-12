"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type Props = { count: number; animate: boolean };

/**
 * A sphere of connected nodes — a quiet nod to neural networks.
 * Points are spread evenly (Fibonacci sphere) and joined to close neighbours.
 */
export function NeuralShell({ count, animate }: Props) {
  const ref = useRef<THREE.Group>(null);

  const { points, lines } = useMemo(() => {
    const radius = 2.2;
    const pts: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      // small deterministic jitter so it doesn't look machine-perfect
      const j = 1 + Math.sin(i * 12.9898) * 0.06;
      pts.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(radius * j));
    }

    const maxDist = radius * (count > 100 ? 0.34 : 0.46);
    const seg: number[] = [];
    for (let a = 0; a < pts.length; a++) {
      let links = 0;
      for (let b = a + 1; b < pts.length && links < 3; b++) {
        if (pts[a].distanceTo(pts[b]) < maxDist) {
          seg.push(pts[a].x, pts[a].y, pts[a].z, pts[b].x, pts[b].y, pts[b].z);
          links++;
        }
      }
    }
    const pointArr = new Float32Array(pts.flatMap((p) => [p.x, p.y, p.z]));
    return { points: pointArr, lines: new Float32Array(seg) };
  }, [count]);

  useFrame((_, delta) => {
    if (!animate || !ref.current) return;
    ref.current.rotation.y += delta * 0.03;
  });

  return (
    <group ref={ref} rotation={[0.3, 0, 0.15]}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[lines, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          color="#2f6bff"
          transparent
          opacity={0.1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#9eeeff"
          size={0.035}
          sizeAttenuation
          transparent
          opacity={0.8}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
