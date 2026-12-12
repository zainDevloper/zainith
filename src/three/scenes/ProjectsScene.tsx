"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AnchoredGroup } from "../shared/AnchoredGroup";
import { sceneStore } from "../store";
import { useDisposable } from "../shared/useDisposable";

type Props = { low: boolean; animate: boolean };

/**
 * 05 — PROJECTS scene: a holographic build chamber.
 * A wireframe container with a scanning light, a core being assembled inside,
 * and data "cards" orbiting it — a concept visual for a project that is
 * still being built (not a product screenshot).
 */
export function ProjectsScene({ low, animate }: Props) {
  const progress = useRef(0);
  const visible = useRef(false);
  const box = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const scan = useRef<THREE.Mesh>(null);
  const cards = useRef<THREE.Group>(null);
  const t = useRef(0);

  const boxEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.5, 1.5, 1.5)), []);
  const cardEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.42, 0.3)), []);
  const grid = useMemo(() => {
    const g = new THREE.PolarGridHelper(1.6, 12, 5, 64, "#2f6bff", "#2f6bff");
    const mats = Array.isArray(g.material) ? g.material : [g.material];
    mats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.25;
    });
    return g;
  }, []);

  useDisposable(boxEdges, cardEdges, grid);

  useFrame((_, delta) => {
    if (!visible.current) return;
    if (animate) t.current += delta;
    const tt = t.current;
    const p = progress.current;
    if (box.current) {
      box.current.rotation.y = tt * 0.2 + p * 1.2 + sceneStore.pointer.x * 0.2;
      box.current.rotation.x = 0.3 + sceneStore.pointer.y * 0.1;
    }
    if (core.current) {
      core.current.rotation.set(tt * 0.5, tt * 0.7, 0);
      // the core "assembles" as you scroll the project into view
      core.current.scale.setScalar(0.4 + Math.min(1, p * 1.6) * 0.6);
    }
    if (scan.current) scan.current.position.y = Math.sin(tt * 0.9) * 0.7;
    if (cards.current) {
      cards.current.rotation.y = -tt * 0.35;
      cards.current.children.forEach((c, i) => (c.position.y = Math.sin(tt + i * 2) * 0.12));
    }
  });

  return (
    <AnchoredGroup name="projects" scale={0.34} progressRef={progress} visibleRef={visible}>
      <group ref={box}>
        <lineSegments geometry={boxEdges}>
          <lineBasicMaterial color="#3ee0ff" transparent opacity={0.6} />
        </lineSegments>
        <mesh>
          <boxGeometry args={[1.5, 1.5, 1.5]} />
          <meshBasicMaterial color="#2f6bff" transparent opacity={0.04} depthWrite={false} side={THREE.BackSide} />
        </mesh>
        <mesh ref={scan} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.48, 1.48]} />
          <meshBasicMaterial
            color="#3ee0ff"
            transparent
            opacity={0.12}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh ref={core}>
          <octahedronGeometry args={[0.38, low ? 0 : 1]} />
          <meshStandardMaterial
            color="#c9d2e3"
            metalness={1}
            roughness={0.15}
            envMapIntensity={1.6}
            emissive="#1b2a66"
            emissiveIntensity={0.4}
            flatShading
          />
        </mesh>
      </group>

      <group ref={cards}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(a) * 1.35, 0, Math.sin(a) * 1.35]} rotation={[0, -a + Math.PI / 2, 0]}>
              <mesh>
                <planeGeometry args={[0.42, 0.3]} />
                <meshBasicMaterial color="#0b1430" transparent opacity={0.85} side={THREE.DoubleSide} />
              </mesh>
              <lineSegments geometry={cardEdges}>
                <lineBasicMaterial color="#8b6cff" />
              </lineSegments>
              {[0.08, 0, -0.08].map((y, j) => (
                <mesh key={j} position={[-0.04 * j, y, 0.002]}>
                  <planeGeometry args={[0.3 - j * 0.06, 0.025]} />
                  <meshBasicMaterial color={j === 0 ? "#3ee0ff" : "#7d89a6"} side={THREE.DoubleSide} />
                </mesh>
              ))}
            </group>
          );
        })}
      </group>

      <primitive object={grid} position={[0, -1.05, 0]} />
    </AnchoredGroup>
  );
}
