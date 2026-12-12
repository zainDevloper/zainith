"use client";

import dynamic from "next/dynamic";

/**
 * Loads the 3D canvas only in the browser (WebGL can't run on the server),
 * after the page text has already appeared.
 */
const SceneCanvas = dynamic(() => import("./SceneCanvas"), { ssr: false });

export function SceneLayer() {
  return <SceneCanvas />;
}
