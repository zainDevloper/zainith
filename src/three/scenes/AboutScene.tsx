"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AnchoredGroup } from "../shared/AnchoredGroup";
import { sceneStore } from "../store";
import { useDisposable } from "../shared/useDisposable";

type Props = { low: boolean; animate: boolean };

/** Vertical fade used by the light "blades" (drawn once, no image file). */
function makeBladeTexture() {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.5, "rgba(255,255,255,1)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const BLADES = [
  { x: -1.25, w: 0.025, h: 3.2, color: "#8b6cff", speed: 0.6, o: 0.55 },
  { x: -0.95, w: 0.012, h: 2.4, color: "#c9d2e3", speed: 0.9, o: 0.4 },
  { x: 1.1, w: 0.02, h: 3.0, color: "#8b6cff", speed: 0.5, o: 0.5 },
  { x: 1.38, w: 0.01, h: 2.2, color: "#3ee0ff", speed: 1.1, o: 0.4 },
];

/**
 * 02 — ABOUT scene: violet and silver.
 * A chrome torus knot (a single continuous line folding through space,
 * like a mind at work), a halo echoing the arched portrait,
 * light blades and drifting crystal fragments.
 */
export function AboutScene({ low, animate }: Props) {
  const progress = useRef(0);
  const visible = useRef(false);
  const knot = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Group>(null);
  const shards = useRef<THREE.InstancedMesh>(null);
  const blades = useRef<THREE.Group>(null);
  const blade = useMemo(() => makeBladeTexture(), []);
  useDisposable(blade);
  const shardCount = low ? 8 : 16;

  const shardData = useMemo(
    () =>
      Array.from({ length: shardCount }, (_, i) => ({
        r: 1.2 + ((i * 37) % 10) / 14,
        a: (i / shardCount) * Math.PI * 2,
        y: (((i * 53) % 20) / 10 - 1) * 1.1,
        s: 0.04 + ((i * 29) % 7) / 120,
        sp: 0.08 + ((i * 17) % 5) / 60,
      })),
    [shardCount],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const time = useRef(0);

  const placeShards = (t: number) => {
    if (!shards.current) return;
    shardData.forEach((d, i) => {
      const a = d.a + t * d.sp;
      dummy.position.set(Math.cos(a) * d.r, d.y + Math.sin(t * 0.5 + i) * 0.05, Math.sin(a) * d.r * 0.6);
      dummy.rotation.set(t * 0.4 + i, t * 0.3 + i, 0);
      dummy.scale.setScalar(d.s);
      dummy.updateMatrix();
      shards.current!.setMatrixAt(i, dummy.matrix);
    });
    shards.current.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => {
    placeShards(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shardData]);

  useFrame((_, delta) => {
    if (!visible.current) return; // off-screen: skip the work
    const p = progress.current;
    if (animate) time.current += delta;
    const t = time.current;
    if (knot.current) {
      knot.current.rotation.x = 0.4 + t * 0.12 + p * 1.2;
      knot.current.rotation.y = t * 0.18 + p * 2.0 + sceneStore.pointer.x * 0.3;
    }
    if (halo.current) halo.current.rotation.z = -t * 0.05 - p * 0.8;
    if (blades.current) {
      blades.current.children.forEach((b, i) => {
        b.position.y = Math.sin(t * BLADES[i].speed + i) * 0.35 + (p - 0.5) * 0.8;
      });
    }
    if (animate) placeShards(t);
  });

  return (
    <AnchoredGroup name="about" scale={0.5} progressRef={progress} visibleRef={visible}>
      {/* chrome knot, upper right of the arch */}
      <mesh ref={knot} position={[0.78, 0.78, 0.4]}>
        <torusKnotGeometry args={[0.3, 0.085, low ? 120 : 220, low ? 14 : 24, 2, 3]} />
        <meshStandardMaterial
          color="#b9b0ff"
          metalness={1}
          roughness={0.16}
          envMapIntensity={1.6}
          emissive="#2a1d66"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* halo around the top of the arch */}
      <group ref={halo} position={[0, 0.2, -0.2]}>
        <mesh>
          <torusGeometry args={[1.0, 0.004, 6, 180]} />
          <meshBasicMaterial color="#8b6cff" transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh rotation={[0, 0, 0.4]}>
          <torusGeometry args={[1.12, 0.002, 6, 180, Math.PI * 1.2]} />
          <meshBasicMaterial color="#c9d2e3" transparent opacity={0.45} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.06, Math.sin(a) * 1.06, 0]} rotation={[0, 0, a]}>
              <planeGeometry args={[i % 6 === 0 ? 0.09 : 0.04, 0.006]} />
              <meshBasicMaterial color="#c9d2e3" transparent opacity={0.6} depthWrite={false} />
            </mesh>
          );
        })}
      </group>

      {/* vertical light blades */}
      <group ref={blades} position={[0, 0, -0.6]}>
        {BLADES.map((b, i) => (
          <mesh key={i} position={[b.x, 0, 0]}>
            <planeGeometry args={[b.w, b.h]} />
            <meshBasicMaterial
              map={blade}
              color={b.color}
              transparent
              opacity={b.o}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      {/* drifting crystal fragments */}
      <instancedMesh ref={shards} args={[undefined, undefined, shardCount]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#d9d4ff" metalness={0.9} roughness={0.2} envMapIntensity={1.4} flatShading />
      </instancedMesh>
    </AnchoredGroup>
  );
}
