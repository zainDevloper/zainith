"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { technologies } from "@/content/site";
import { AnchoredGroup } from "../shared/AnchoredGroup";
import { sceneStore } from "../store";

type Props = { low: boolean; animate: boolean };

const hues = ["#3ee0ff", "#2f6bff", "#8b6cff", "#6aa8ff", "#7dd3fc", "#c9d2e3"];

/**
 * 04 — TECHNOLOGIES scene: a constellation. One crystal per tool in
 * "builtWith", arranged on a tilted orbit and linked together.
 * Hovering a tool on the page lifts and brightens its crystal.
 */
export function TechScene({ low, animate }: Props) {
  const tools = technologies.builtWith;
  const n = tools.length;
  const ring = useRef<THREE.Group>(null);
  const crystals = useRef<(THREE.Mesh | null)[]>([]);
  const t = useRef(0);
  const visible = useRef(false);

  const points = useMemo(
    () =>
      tools.map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r = 0.82 + (i % 2) * 0.12;
        return new THREE.Vector3(Math.cos(a) * r, Math.sin(i * 1.7) * 0.18, Math.sin(a) * r);
      }),
    [tools, n],
  );

  const links = useMemo(() => {
    const arr: number[] = [];
    points.forEach((p, i) => {
      const q = points[(i + 1) % n];
      const c = points[(i + 3) % n];
      arr.push(p.x, p.y, p.z, q.x, q.y, q.z, p.x, p.y, p.z, c.x, c.y, c.z);
    });
    return new Float32Array(arr);
  }, [points, n]);

  useFrame((_, delta) => {
    if (!visible.current) return;
    if (animate) t.current += delta;
    if (ring.current) {
      ring.current.rotation.y = t.current * 0.15 + sceneStore.pointer.x * 0.3;
      ring.current.rotation.x = 0.35 + sceneStore.pointer.y * 0.15;
    }
    const k = animate ? 1 - Math.exp(-delta * 8) : 1;
    crystals.current.forEach((m, i) => {
      if (!m) return;
      const on = sceneStore.activeTech === i;
      const target = on ? 1.9 : 1;
      const s = m.scale.x + (target - m.scale.x) * k;
      m.scale.setScalar(s);
      m.rotation.y = t.current * 0.8 + i;
      m.rotation.x = t.current * 0.4;
      (m.material as THREE.MeshStandardMaterial).emissiveIntensity = on ? 1.4 : 0.25;
    });
  });

  return (
    <AnchoredGroup name="technologies" scale={0.42} visibleRef={visible}>
      {/* central core */}
      <mesh>
        <icosahedronGeometry args={[0.2, low ? 1 : 3]} />
        <meshStandardMaterial color="#0b1430" metalness={0.9} roughness={0.25} emissive="#2f6bff" emissiveIntensity={0.6} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.3, 1]} />
        <meshBasicMaterial color="#3ee0ff" wireframe transparent opacity={0.25} />
      </mesh>

      <group ref={ring}>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[links, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color="#2f6bff" transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
        </lineSegments>
        {points.map((p, i) => (
          <mesh
            key={i}
            position={p}
            ref={(el) => {
              crystals.current[i] = el;
            }}
          >
            <octahedronGeometry args={[0.07, 0]} />
            <meshStandardMaterial
              color={hues[i % hues.length]}
              emissive={hues[i % hues.length]}
              emissiveIntensity={0.25}
              metalness={0.6}
              roughness={0.25}
              flatShading
            />
          </mesh>
        ))}
        {/* orbit guide */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.88, 0.003, 6, 160]} />
          <meshBasicMaterial color="#c9d2e3" transparent opacity={0.25} depthWrite={false} />
        </mesh>
      </group>
    </AnchoredGroup>
  );
}
