"use client";

import { useSyncExternalStore } from "react";

export type DeviceTier = "low" | "high";

function readTier(): DeviceTier {
  const small = window.matchMedia("(max-width: 768px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 4;
  return small || coarse || fewCores ? "low" : "high";
}

function subscribe(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

/**
 * "low" on phones, tablets and weaker devices -> fewer particles, lower
 * pixel ratio. "high" on desktops and laptops.
 */
export function useDeviceTier(): DeviceTier {
  return useSyncExternalStore(subscribe, readTier, () => "low");
}
