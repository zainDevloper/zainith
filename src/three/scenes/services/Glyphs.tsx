"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDisposable } from "../../shared/useDisposable";

/**
 * One small 3D "glyph" per service. Each is about 1 unit in radius and
 * gets its colour from the service's accent in site.ts.
 */
export type GlyphProps = { color: string; animate: boolean };

const add = THREE.AdditiveBlending;

function Glow({ color, opacity = 0.6 }: { color: string; opacity?: number }) {
  return (
    <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={add} />
  );
}

/* 1 — AI agents: a mind at the centre with agents orbiting on their own paths */
export function AgentsGlyph({ color, animate }: GlyphProps) {
  const orbits = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const paths = useMemo(
    () => [
      { r: 0.95, tilt: [1.2, 0, 0.2], sp: 0.7 },
      { r: 0.8, tilt: [0.3, 0.9, 0], sp: -0.9 },
      { r: 1.05, tilt: [-0.6, 0.3, 1.1], sp: 0.5 },
      { r: 0.7, tilt: [1.9, -0.4, 0.5], sp: 1.1 },
      { r: 0.9, tilt: [0.8, 1.6, -0.3], sp: -0.6 },
    ],
    [],
  );
  useFrame((_, d) => {
    if (!animate) return;
    orbits.current?.children.forEach((g, i) => (g.children[1].rotation.z += d * paths[i].sp));
    if (core.current) core.current.rotation.y += d * 0.3;
  });
  return (
    <group>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.34, 1]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.8} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.16, 24, 24]} />
        <Glow color={color} opacity={0.9} />
      </mesh>
      <group ref={orbits}>
        {paths.map((p, i) => (
          <group key={i} rotation={p.tilt as unknown as THREE.Euler}>
            <mesh>
              <torusGeometry args={[p.r, 0.004, 6, 120]} />
              <Glow color={color} opacity={0.35} />
            </mesh>
            <group rotation={[0, 0, i * 1.3]}>
              <mesh position={[p.r, 0, 0]}>
                <octahedronGeometry args={[0.06, 0]} />
                <meshBasicMaterial color="#e8fbff" />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

/* 2 — Intelligent automation: a self-balancing gyroscope */
export function GyroGlyph({ color, animate }: GlyphProps) {
  const rings = useRef<THREE.Group>(null);
  useFrame((_, d) => {
    if (!animate || !rings.current) return;
    const [a, b, c] = rings.current.children;
    a.rotation.x += d * 0.6;
    b.rotation.y += d * 0.45;
    c.rotation.z += d * 0.3;
  });
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.2, 32, 32]} />
        <Glow color={color} opacity={0.95} />
      </mesh>
      <group ref={rings}>
        {[0.95, 0.75, 0.55].map((r, i) => (
          <mesh key={i} rotation={[i * 0.7, i * 0.9, 0]}>
            <torusGeometry args={[r, 0.035, 16, 96]} />
            <meshStandardMaterial color={color} metalness={0.95} roughness={0.2} envMapIntensity={1.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* 3 — Software: clean layers of architecture, stacked and aligned */
export function LayersGlyph({ color, animate }: GlyphProps) {
  const stack = useRef<THREE.Group>(null);
  const t = useRef(0);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.3, 0.05, 0.9)), []);
  useDisposable(edges);
  useFrame((_, d) => {
    if (!stack.current) return;
    if (animate) t.current += d;
    stack.current.rotation.y = 0.6 + t.current * 0.25;
    stack.current.children.forEach((c, i) => {
      c.position.y = (i - 1.5) * (0.32 + Math.sin(t.current * 1.2) * 0.05);
    });
  });
  return (
    <group rotation={[0.45, 0, 0]}>
      <group ref={stack}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i}>
            <mesh>
              <boxGeometry args={[1.3, 0.05, 0.9]} />
              <meshStandardMaterial
                color={i === 3 ? color : "#1a2340"}
                metalness={0.8}
                roughness={0.3}
                transparent
                opacity={0.85}
                envMapIntensity={1.2}
              />
            </mesh>
            <lineSegments geometry={edges}>
              <lineBasicMaterial color={color} transparent opacity={0.9} />
            </lineSegments>
          </group>
        ))}
      </group>
    </group>
  );
}

/* 4 — Web applications: a curved wall of interface panels */
export function PanelsGlyph({ color, animate }: GlyphProps) {
  const wall = useRef<THREE.Group>(null);
  const t = useRef(0);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.52, 0.36)), []);
  useDisposable(edges);
  const cells = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const col = (i % 3) - 1;
        const row = Math.floor(i / 3) - 1;
        return { col, row };
      }),
    [],
  );
  useFrame((_, d) => {
    if (!wall.current) return;
    if (animate) t.current += d;
    wall.current.children.forEach((c, i) => {
      const { col } = cells[i];
      c.position.z = Math.cos(col * 0.7) * 0.3 - 0.3 + Math.sin(t.current * 1.5 + i) * 0.05;
    });
    wall.current.rotation.y = Math.sin(t.current * 0.4) * 0.35;
  });
  return (
    <group ref={wall}>
      {cells.map(({ col, row }, i) => (
        <group key={i} position={[col * 0.6, row * 0.44, 0]} rotation={[0, -col * 0.35, 0]}>
          <mesh>
            <planeGeometry args={[0.52, 0.36]} />
            <meshBasicMaterial
              color={i === 4 ? color : "#0b1430"}
              transparent
              opacity={i === 4 ? 0.45 : 0.7}
              side={THREE.DoubleSide}
            />
          </mesh>
          <lineSegments geometry={edges}>
            <lineBasicMaterial color={color} transparent opacity={0.85} />
          </lineSegments>
          <mesh position={[-0.14, 0.11, 0.001]}>
            <planeGeometry args={[0.18, 0.03]} />
            <meshBasicMaterial color="#c9d2e3" transparent opacity={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* 5 — AI integration: two different systems joined by a live connection */
export function BridgeGlyph({ color, animate }: GlyphProps) {
  const pulses = useRef<THREE.Group>(null);
  const left = useRef<THREE.Mesh>(null);
  const right = useRef<THREE.Mesh>(null);
  const t = useRef(0);
  useFrame((_, d) => {
    if (animate) t.current += d;
    pulses.current?.children.forEach((p, i) => {
      p.position.x = (((t.current * 0.5 + i / 5) % 1) - 0.5) * 1.3;
    });
    if (left.current) left.current.rotation.set(t.current * 0.4, t.current * 0.5, 0);
    if (right.current) right.current.rotation.y = -t.current * 0.4;
  });
  return (
    <group rotation={[0, 0, 0.12]}>
      <mesh ref={left} position={[-0.8, 0, 0]}>
        <boxGeometry args={[0.42, 0.42, 0.42]} />
        <meshStandardMaterial color="#c9d2e3" metalness={1} roughness={0.18} envMapIntensity={1.4} />
      </mesh>
      <mesh ref={right} position={[0.8, 0, 0]}>
        <icosahedronGeometry args={[0.28, 1]} />
        <meshBasicMaterial color={color} wireframe />
      </mesh>
      <mesh position={[0.8, 0, 0]}>
        <sphereGeometry args={[0.14, 24, 24]} />
        <Glow color={color} opacity={0.8} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 1.3, 8]} />
        <Glow color={color} opacity={0.55} />
      </mesh>
      <group ref={pulses}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshBasicMaterial color="#e8fbff" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* 6 — Workflow automation: steps connected by a path that work flows along */
export function FlowGlyph({ color, animate }: GlyphProps) {
  const pulses = useRef<THREE.Group>(null);
  const t = useRef(0);
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1, -0.5, 0),
        new THREE.Vector3(-0.45, 0.45, 0.2),
        new THREE.Vector3(0.1, -0.2, -0.2),
        new THREE.Vector3(0.55, 0.5, 0.1),
        new THREE.Vector3(1, -0.15, 0),
      ]),
    [],
  );
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 120, 0.012, 8, false), [curve]);
  useDisposable(tube);
  const stops = useMemo(() => [0, 0.25, 0.5, 0.75, 1].map((u) => curve.getPointAt(u)), [curve]);
  useFrame((_, d) => {
    if (animate) t.current += d;
    pulses.current?.children.forEach((p, i) => {
      p.position.copy(curve.getPointAt((t.current * 0.18 + i / 4) % 1));
    });
  });
  return (
    <group>
      <mesh geometry={tube}>
        <Glow color={color} opacity={0.7} />
      </mesh>
      {stops.map((p, i) => (
        <mesh key={i} position={p} rotation={[0.5, 0.6, 0]}>
          <boxGeometry args={[0.16, 0.16, 0.16]} />
          <meshStandardMaterial color="#c9d2e3" metalness={1} roughness={0.2} envMapIntensity={1.4} />
        </mesh>
      ))}
      <group ref={pulses}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshBasicMaterial color="#e8fbff" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export const glyphs = [AgentsGlyph, GyroGlyph, LayersGlyph, PanelsGlyph, BridgeGlyph, FlowGlyph];
