"use client";

import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { useState } from "react";
import * as THREE from "three";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { AmbientParticles } from "./shared/AmbientParticles";
import { CameraRig } from "./shared/CameraRig";
import { SceneAtmosphere } from "./shared/SceneAtmosphere";
import { HeroScene } from "./scenes/HeroScene";
import { AboutScene } from "./scenes/AboutScene";
import { ServicesScene } from "./scenes/ServicesScene";
import { TechScene } from "./scenes/TechScene";
import { ProjectsScene } from "./scenes/ProjectsScene";
import { JourneyScene } from "./scenes/JourneyScene";
import { ContactScene } from "./scenes/ContactScene";

/**
 * THE ONE shared WebGL canvas. It sits fixed behind the whole page.
 * Each section's 3D scene is added inside here as its own component,
 * instead of creating a new canvas per section.
 */
export default function SceneCanvas() {
  const tier = useDeviceTier();
  const reducedMotion = useReducedMotion();
  const low = tier === "low";
  const animate = !reducedMotion;
  const maxDpr = low ? 1.25 : 1.75;
  // Lowered automatically if the device can't keep a smooth frame rate.
  const [dpr, setDpr] = useState(maxDpr);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <Canvas
        dpr={Math.min(dpr, maxDpr)}
        gl={{
          antialias: !low,
          powerPreference: "high-performance",
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
        }}
        camera={{ position: [0, 0, 8], fov: 45, near: 0.1, far: 100 }}
        frameloop={animate ? "always" : "demand"}
      >
        <color attach="background" args={["#03040a"]} />
        <fog attach="fog" args={["#060b1a", 10, 32]} />
        <ambientLight intensity={0.15} />
        <PerformanceMonitor
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(maxDpr)}
          flipflops={3}
          onFallback={() => setDpr(1)}
        />
        <SceneAtmosphere animate={animate} />
        <CameraRig animate={animate} />
        <AmbientParticles count={low ? 700 : 2200} animate={animate} />
        <HeroScene low={low} animate={animate} />
        <AboutScene low={low} animate={animate} />
        <ServicesScene animate={animate} />
        <TechScene low={low} animate={animate} />
        <ProjectsScene low={low} animate={animate} />
        <JourneyScene low={low} animate={animate} />
        <ContactScene low={low} animate={animate} />
      </Canvas>
    </div>
  );
}
