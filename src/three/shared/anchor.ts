import * as THREE from "three";

const ndc = new THREE.Vector3();
const dir = new THREE.Vector3();

/** Converts a screen position (pixels) to a 3D point on the z = 0 plane. */
export function screenToWorld(
  x: number,
  y: number,
  w: number,
  h: number,
  camera: THREE.Camera,
  out: THREE.Vector3,
) {
  ndc.set((x / w) * 2 - 1, -(y / h) * 2 + 1, 0.5).unproject(camera);
  dir.copy(ndc).sub(camera.position).normalize();
  const t = -camera.position.z / dir.z;
  return out.copy(camera.position).addScaledVector(dir, t);
}
