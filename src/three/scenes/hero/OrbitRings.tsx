"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sceneStore } from "../../store";

const RINGS = [
  { radius: 1.45, tilt: [1.2, 0.2, 0], speed: 0.35, color: "#3ee0ff", opacity: 0.75 },
  { radius: 1.7, tilt: [1.75, -0.55, 0.3], speed: -0.22, color: "#2f6bff", opacity: 0.6 },
  { radius: 1.95, tilt: [0.9, 0.7, -0.4], speed: 0.14, color: "#8b6cff", opacity: 0.4 },
] as const;

type Props = { animate: boolean };

/** Thin orbital rings, each carrying a small glowing "data node". */
export function OrbitRings({ animate }: Props) {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const spinners = useRef<(THREE.Group | null)[]>([]);

  useFrame((_, delta) => {
    const p = sceneStore.heroProgress;
    RINGS.forEach((ring, i) => {
      const g = groups.current[i];
      const s = spinners.current[i];
      if (!g || !s) return;
      // rings slowly "open up" as the visitor scrolls past the Hero
      g.rotation.x = ring.tilt[0] + p * (0.6 + i * 0.25);
      g.rotation.y = ring.tilt[1] + p * 0.4 * (i % 2 ? -1 : 1);
      if (animate) s.rotation.z += delta * ring.speed;
    });
  });

  return (
    <group>
      {RINGS.map((ring, i) => (
        <group
          key={i}
          ref={(el) => {
            groups.current[i] = el;
          }}
          rotation={ring.tilt as unknown as THREE.Euler}
        >
          <mesh>
            <torusGeometry args={[ring.radius, 0.0065, 8, 160]} />
            <meshBasicMaterial
              color={ring.color}
              transparent
              opacity={ring.opacity}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <group
            ref={(el) => {
              spinners.current[i] = el;
            }}
            rotation={[0, 0, i * 2.1]}
          >
            <mesh position={[ring.radius, 0, 0]}>
              <sphereGeometry args={[0.035, 12, 12]} />
              <meshBasicMaterial color="#e8fbff" />
            </mesh>
            <mesh position={[ring.radius, 0, 0]}>
              <sphereGeometry args={[0.09, 12, 12]} />
              <meshBasicMaterial
                color={ring.color}
                transparent
                opacity={0.35}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
