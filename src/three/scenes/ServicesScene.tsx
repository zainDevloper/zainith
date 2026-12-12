"use client";

import { useRef, useSyncExternalStore } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { services } from "@/content/site";
import { AnchoredGroup } from "../shared/AnchoredGroup";
import { sceneStore } from "../store";
import { glyphs } from "./services/Glyphs";

type Props = { animate: boolean };

const QUERY = "(min-width: 1024px)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
function useIsDesktop() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => true);
}

/** Desktop: all six glyphs share one stage; the active one grows in, the rest shrink away. */
function SharedStage({ animate }: Props) {
  const slots = useRef<(THREE.Group | null)[]>([]);
  const spin = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const k = animate ? 1 - Math.exp(-delta * 6) : 1;
    slots.current.forEach((g, i) => {
      if (!g) return;
      const target = sceneStore.activeService === i ? 1 : 0.001;
      const s = g.scale.x + (target - g.scale.x) * k;
      g.scale.setScalar(s);
      g.visible = s > 0.02;
      g.rotation.y = (1 - s) * 1.5;
    });
    if (spin.current) {
      const kk = animate ? 1 - Math.exp(-delta * 2) : 1;
      spin.current.rotation.x += (sceneStore.pointer.y * 0.25 - spin.current.rotation.x) * kk;
      spin.current.rotation.y += (sceneStore.pointer.x * 0.4 - spin.current.rotation.y) * kk;
    }
  });

  return (
    <AnchoredGroup name="services" scale={0.36}>
      <group ref={spin}>
        {glyphs.map((Glyph, i) => (
          <group
            key={i}
            ref={(el) => {
              slots.current[i] = el;
            }}
            scale={i === 0 ? 1 : 0.001}
          >
            <Glyph color={services[i].accent} animate={animate} />
          </group>
        ))}
      </group>
    </AnchoredGroup>
  );
}

/** Mobile / tablet: each service row carries its own small glyph. */
function PerRow({ animate }: Props) {
  return (
    <>
      {glyphs.map((Glyph, i) => (
        <AnchoredGroup key={i} name={`service-${i}`} scale={0.42}>
          <Glyph color={services[i].accent} animate={animate} />
        </AnchoredGroup>
      ))}
    </>
  );
}

/** 03 — SERVICES scene. */
export function ServicesScene({ animate }: Props) {
  const desktop = useIsDesktop();
  return desktop ? <SharedStage animate={animate} /> : <PerRow animate={animate} />;
}
