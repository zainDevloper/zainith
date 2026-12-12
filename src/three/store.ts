/**
 * Tiny shared state between the page (DOM, GSAP) and the 3D scene.
 * It's a plain object on purpose: the 3D loop reads it every frame
 * without causing React re-renders.
 */
const readyListeners = new Set<() => void>();

export const sceneStore = {
  /** Mouse / touch position, -1..1 on both axes (0,0 = centre). */
  pointer: { x: 0, y: 0 },
  /** 0 at the top of the Hero, 1 when the Hero has scrolled away (set by GSAP). */
  heroProgress: 0,
  /** Index (0–6) of the section currently on screen. Drives the scene atmosphere. */
  section: 0,
  /** Index of the service currently highlighted in the Services section. */
  activeService: 0,
  /** Index of the technology being hovered (-1 = none). */
  activeTech: -1,
  /** True once the 3D canvas has drawn its first frame. */
  ready: false,
  /** Asks the canvas to redraw (needed when animation is paused for reduced motion). */
  invalidate: (() => {}) as () => void,
};

export function markSceneReady() {
  if (sceneStore.ready) return;
  sceneStore.ready = true;
  readyListeners.forEach((fn) => fn());
  readyListeners.clear();
}

/** Resolves when the 3D scene has rendered (used by the loading screen). */
export function whenSceneReady() {
  return new Promise<void>((resolve) => {
    if (sceneStore.ready) resolve();
    else readyListeners.add(resolve);
  });
}
