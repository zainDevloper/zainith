"use client";

import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type Props = { count: number; animate: boolean };

/**
 * A ring of polished metal segments, lit by the scene's blue/cyan lights.
 * One InstancedMesh = one draw call, however many segments.
 */
export function SegmentHalo({ count, animate }: Props) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const m = new THREE.Object3D();
    const radius = 1.24;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      m.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      m.rotation.set(0, 0, a);
      // every 4th segment is longer, like marks on a precision instrument
      const long = i % 4 === 0;
      m.scale.set(long ? 1.6 : 1, 1, 1);
      m.updateMatrix();
      mesh.current.setMatrixAt(i, m.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [count]);

  useFrame((_, delta) => {
    if (!animate || !group.current) return;
    group.current.rotation.z -= delta * 0.06;
  });

  return (
    <group ref={group} rotation={[0.2, -0.35, 0]}>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.075, 0.016, 0.04]} />
        <meshStandardMaterial
          color="#c9d2e3"
          metalness={0.95}
          roughness={0.22}
          envMapIntensity={0.9}
        />
      </instancedMesh>
    </group>
  );
}
