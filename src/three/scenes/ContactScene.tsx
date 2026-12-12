"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AnchoredGroup } from "../shared/AnchoredGroup";
import { sceneStore } from "../store";
import { getGlowTexture } from "../shared/glowTexture";

type Props = { low: boolean; animate: boolean };

const RIPPLES = 4;

/**
 * 07 — CONTACT scene: a signal beacon.
 * A crystal transmitter sends out rings of signal, like a message travelling outward.
 */
export function ContactScene({ low, animate }: Props) {
  const crystal = useRef<THREE.Group>(null);
  const ripples = useRef<THREE.Group>(null);
  const t = useRef(0);
  const visible = useRef(false);
  const glow = getGlowTexture();

  useFrame((_, delta) => {
    if (!visible.current) return;
    if (animate) t.current += delta;
    const tt = t.current;
    if (crystal.current) {
      crystal.current.rotation.y = tt * 0.5 + sceneStore.pointer.x * 0.4;
      crystal.current.position.y = Math.sin(tt * 1.2) * 0.05;
    }
    ripples.current?.children.forEach((r, i) => {
      const u = animate ? (tt * 0.28 + i / RIPPLES) % 1 : (i + 0.5) / RIPPLES;
      r.scale.setScalar(0.35 + u * 1.5);
      const m = (r as THREE.Mesh).material as THREE.MeshBasicMaterial;
      m.opacity = (1 - u) * 0.7;
    });
  });

  return (
    <AnchoredGroup name="contact" scale={0.42} visibleRef={visible}>
      <sprite scale={2.4}>
        <spriteMaterial map={glow} color="#2f6bff" transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>

      <group ref={crystal}>
        <mesh>
          <octahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial
            color="#c9d2e3"
            metalness={1}
            roughness={0.12}
            envMapIntensity={1.8}
            emissive="#0e3a66"
            emissiveIntensity={0.5}
            flatShading
          />
        </mesh>
        <mesh scale={1.35}>
          <octahedronGeometry args={[0.32, 0]} />
          <meshBasicMaterial color="#3ee0ff" wireframe transparent opacity={0.45} />
        </mesh>
      </group>

      {/* signal rings, tilted toward the viewer */}
      <group ref={ripples} rotation={[1.15, 0, 0]}>
        {Array.from({ length: RIPPLES }, (_, i) => (
          <mesh key={i}>
            <ringGeometry args={[0.98, 1, low ? 64 : 128]} />
            <meshBasicMaterial
              color={i % 2 ? "#8b6cff" : "#3ee0ff"}
              transparent
              opacity={0.5}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      {/* beam */}
      <mesh position={[0, -0.9, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 1.3, 6]} />
        <meshBasicMaterial color="#3ee0ff" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </AnchoredGroup>
  );
}
