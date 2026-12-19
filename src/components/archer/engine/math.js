import * as THREE from 'three';

export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const UP = v3(0, 1, 0);

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const clamp01 = (x) => clamp(x, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t) => t * t * t;

/** Frame-rate independent exponential approach: move `current` toward `target`. */
export const damp = (current, target, lambda, dt) => lerp(current, target, 1 - Math.exp(-lambda * dt));

/** Shortest-path angle interpolation. */
export function lerpAngle(a, b, t) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

export const dampAngle = (current, target, lambda, dt) => lerpAngle(current, target, 1 - Math.exp(-lambda * dt));

/** Value of a 0..1 phase given start/end times. */
export const seg = (t, a, b) => clamp01((t - a) / (b - a));

const _d = v3();
const _p = v3();
/**
 * Two-bone IK. Writes the elbow (mid joint) and the reached end point.
 * `pole` hints which way the elbow bends.
 */
export function solveIK(root, target, l1, l2, pole, outMid, outEnd) {
  _d.subVectors(target, root);
  let d = _d.length();
  _d.divideScalar(d || 1);
  d = clamp(d, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  _p.copy(pole).addScaledVector(_d, -pole.dot(_d));
  if (_p.lengthSq() < 1e-8) _p.set(0, -1, 0);
  _p.normalize();
  outMid.copy(root).addScaledVector(_d, a).addScaledVector(_p, h);
  if (outEnd) outEnd.copy(root).addScaledVector(_d, d);
}

/** Unit cylinder with its base at the origin, pointing up +Y, for limbs. */
export function limbGeometry(rStart, rEnd, radial = 12) {
  const g = new THREE.CylinderGeometry(rEnd, rStart, 1, radial, 1, false);
  g.translate(0, 0.5, 0);
  return g;
}

const _dir = v3();
/** Stretch a limb mesh (built with limbGeometry) from a to b. */
export function setLimb(mesh, a, b) {
  _dir.subVectors(b, a);
  const len = _dir.length() || 1e-4;
  mesh.position.copy(a);
  mesh.quaternion.setFromUnitVectors(UP, _dir.divideScalar(len));
  mesh.scale.set(1, len, 1);
}

/** A soft radial gradient texture, for glows and shadows. */
export function radialTexture(stops, size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => grd.addColorStop(o, col));
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
