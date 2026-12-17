/**
 * "The Arrow of Identity" — the cinematic 3D opening for the homepage.
 *
 * Everything here is built procedurally with Three.js (no external models,
 * textures or sounds), so there is nothing to license and the whole scene
 * ships in one lazily loaded chunk.
 *
 * The scene is driven by a single clock. `TIMELINE` lists the beats; the React
 * overlay (CinematicIntro.jsx) listens to `onPhase` to time the DOM name reveal.
 *
 * World layout (metres): the archer stands at the origin, chest facing +Z,
 * left shoulder pointing down the shooting line (+X) at the target.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export const TIMELINE = {
  raise0: 1.3, // archer lifts the bow from the set position
  raise1: 2.9,
  draw0: 3.0, // string comes back
  draw1: 5.0, // full draw, anchored under the jaw
  release: 5.75,
  flight: 1.5, // seconds from release to impact
  get hit() {
    return this.release + this.flight;
  },
  get transform0() {
    return this.hit + 0.55; // target becomes technological rings
  },
  get transform1() {
    return this.hit + 2.2;
  },
  get reveal() {
    return this.hit + 1.7; // DOM name reveal starts
  },
  get end() {
    return this.hit + 7.2;
  },
};

const NAVY = new THREE.Color(0x07111f);
const HORIZON = new THREE.Color(0x071729);
const BG = new THREE.Color(0x040a14);
const BLUE = new THREE.Color(0x3b82f6);
const CYAN = new THREE.Color(0x22d3ee);

const TX = 22; // target distance
const TY = 1.32; // target centre height
const ARROW_LEN = 0.78;
const FULL_DRAW = -0.72; // nock x in bow space at full draw

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIn = (x) => x * x;
const smooth = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
const X_AXIS = v3(1, 0, 0);

/* ------------------------------------------------------------------ assets */

function glowTexture(size = 128, stops = [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']]) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => grad.addColorStop(o, col));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Standard PBR material plus a view-dependent rim light, for the backlit silhouette look. */
function rimMaterial({ color, rim = CYAN, rimStrength = 1.0, rimPower = 2.8, roughness = 0.75, metalness = 0.05, transparent = false }) {
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, transparent });
  const uniforms = {
    uRim: { value: new THREE.Color(rim) },
    uRimStrength: { value: rimStrength },
    uRimPower: { value: rimPower },
  };
  m.userData.uniforms = uniforms;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.fragmentShader =
      'uniform vec3 uRim;\nuniform float uRimStrength;\nuniform float uRimPower;\n' +
      sh.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float rimF = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), uRimPower);
        totalEmissiveRadiance += uRim * rimF * uRimStrength;`
      );
  };
  return m;
}

/** Tapered cylinder that can be stretched between two points every frame. */
function makeLimb(rA, rB, mat, radial = 14) {
  const g = new THREE.CylinderGeometry(rB, rA, 1, radial, 1, false);
  g.translate(0, 0.5, 0);
  const mesh = new THREE.Mesh(g, mat);
  const d = v3();
  mesh.userData.set = (a, b) => {
    d.subVectors(b, a);
    const len = Math.max(d.length(), 1e-4);
    mesh.position.copy(a);
    mesh.quaternion.setFromUnitVectors(UP, d.divideScalar(len));
    mesh.scale.set(1, len, 1);
  };
  return mesh;
}

function makeJoint(r, mat, scale) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat);
  if (scale) m.scale.copy(scale);
  return m;
}

/** Two-bone IK: returns the elbow (or knee) position for a root, an end target and a pole hint. */
const _ikDir = v3();
const _ikPole = v3();
function solveIK(root, target, l1, l2, pole, outMid, outEnd) {
  _ikDir.subVectors(target, root);
  let d = _ikDir.length();
  _ikDir.divideScalar(d || 1);
  d = Math.min(Math.max(d, Math.abs(l1 - l2) + 1e-3), l1 + l2 - 1e-3);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  _ikPole.copy(pole).addScaledVector(_ikDir, -pole.dot(_ikDir)).normalize();
  outMid.copy(root).addScaledVector(_ikDir, a).addScaledVector(_ikPole, h);
  if (outEnd) outEnd.copy(root).addScaledVector(_ikDir, d);
}

/* ------------------------------------------------------------------- archer */

class Archer {
  constructor(scene) {
    this.group = new THREE.Group();
    scene.add(this.group);

    this.skin = rimMaterial({ color: 0x070d17, rimStrength: 0.0, rimPower: 3.6 });
    this.cloth = rimMaterial({ color: 0x060b14, rimStrength: 0.0, rimPower: 3.4, roughness: 0.9 });
    this.bowMat = rimMaterial({ color: 0x111c2c, rim: BLUE, rimStrength: 0.0, rimPower: 2.6, roughness: 0.35, metalness: 0.6 });
    this.mats = [this.skin, this.cloth, this.bowMat];

    // Fixed skeleton points (the archer's stance does not change).
    this.P = {
      hipL: v3(0.095, 0.95, 0.0),
      hipR: v3(-0.095, 0.95, -0.01),
      ankleL: v3(0.2, 0.08, 0.0),
      ankleR: v3(-0.2, 0.08, -0.02),
      shL: v3(0.185, 1.45, 0.0),
      shR: v3(-0.18, 1.45, -0.02),
      neck: v3(0.0, 1.5, -0.03),
    };

    const add = (m) => (this.group.add(m), m);

    // Torso: a lathe profile flattened front to back.
    const prof = [
      [0.0, 0.86], [0.125, 0.87], [0.155, 0.94], [0.15, 1.03], [0.135, 1.1], [0.142, 1.18],
      [0.165, 1.28], [0.178, 1.37], [0.17, 1.43], [0.12, 1.48], [0.055, 1.51], [0.0, 1.515],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const torsoG = new THREE.LatheGeometry(prof, 32);
    torsoG.scale(1, 1, 0.62);
    this.torso = add(new THREE.Mesh(torsoG, this.cloth));

    // Neck and head (head turned to look down the shooting line, beside the string).
    this.neckM = add(makeLimb(0.05, 0.045, this.skin));
    this.head = new THREE.Group();
    add(this.head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 22), this.skin);
    skull.scale.set(0.095, 0.115, 0.085);
    this.head.add(skull);
    const jaw = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), this.skin);
    jaw.scale.set(0.07, 0.06, 0.06);
    jaw.position.set(0.035, -0.06, 0.0);
    this.head.add(jaw);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.04, 10), this.skin);
    nose.rotation.z = -Math.PI / 2;
    nose.position.set(0.098, -0.005, 0.0);
    this.head.add(nose);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), this.cloth);
    hair.scale.set(0.1, 0.12, 0.09);
    hair.position.set(-0.008, 0.012, 0);
    hair.rotation.z = 0.25;
    this.head.add(hair);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), this.skin);
    ear.scale.set(0.6, 1.1, 0.5);
    ear.position.set(-0.005, -0.01, 0.082);
    this.head.add(ear);
    this.head.position.set(0.035, 1.63, -0.045);

    // Shoulders, arms and hands.
    this.deltL = add(makeJoint(0.058, this.cloth, v3(1, 0.85, 0.95)));
    this.deltR = add(makeJoint(0.058, this.cloth, v3(1, 0.85, 0.95)));
    this.upperL = add(makeLimb(0.056, 0.044, this.cloth));
    this.foreL = add(makeLimb(0.044, 0.032, this.skin));
    this.elbowL = add(makeJoint(0.045, this.cloth));
    this.upperR = add(makeLimb(0.056, 0.044, this.cloth));
    this.foreR = add(makeLimb(0.044, 0.032, this.skin));
    this.elbowR = add(makeJoint(0.045, this.cloth));
    this.handL = add(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), this.skin));
    this.handL.scale.set(0.042, 0.055, 0.04);
    this.handR = add(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), this.skin));
    this.fingersR = [0, 1, 2].map(() => add(makeLimb(0.011, 0.009, this.skin, 8)));
    this.thumbL = add(makeLimb(0.012, 0.01, this.skin, 8));

    // Legs and feet (solved once: the stance is fixed).
    const kneeL = v3();
    const kneeR = v3();
    solveIK(this.P.hipL, this.P.ankleL, 0.45, 0.43, v3(0.15, 0, 1), kneeL);
    solveIK(this.P.hipR, this.P.ankleR, 0.45, 0.43, v3(-0.15, 0, 1), kneeR);
    add(makeLimb(0.085, 0.06, this.cloth)).userData.set(this.P.hipL, kneeL);
    add(makeLimb(0.06, 0.04, this.cloth)).userData.set(kneeL, this.P.ankleL);
    add(makeLimb(0.085, 0.06, this.cloth)).userData.set(this.P.hipR, kneeR);
    add(makeLimb(0.06, 0.04, this.cloth)).userData.set(kneeR, this.P.ankleR);
    add(makeJoint(0.06, this.cloth)).position.copy(kneeL);
    add(makeJoint(0.06, this.cloth)).position.copy(kneeR);
    [this.P.ankleL, this.P.ankleR].forEach((a) => {
      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.16, 6, 12), this.cloth);
      foot.rotation.x = Math.PI / 2;
      foot.scale.set(1, 1, 0.8);
      foot.position.set(a.x, 0.04, a.z + 0.07);
      add(foot);
    });

    // Hip quiver with fletched arrows.
    const quiver = new THREE.Group();
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.5, 14, 1, true), this.bowMat);
    tube.material = this.bowMat;
    quiver.add(tube);
    for (let i = 0; i < 4; i++) {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 6), this.bowMat);
      shaft.position.set(Math.cos(i * 1.7) * 0.02, 0.33, Math.sin(i * 1.7) * 0.02);
      quiver.add(shaft);
      const vane = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.07), this.bowMat);
      vane.position.set(shaft.position.x, 0.42, shaft.position.z);
      vane.rotation.y = i;
      quiver.add(vane);
    }
    quiver.position.set(-0.17, 0.82, -0.09);
    quiver.rotation.set(0.25, 0, 0.35);
    add(quiver);

    this.buildBow();

    // Scratch vectors.
    this.tmp = { elbow: v3(), wrist: v3(), end: v3(), a: v3(), b: v3(), q: new THREE.Quaternion() };
    this.nockWorld = v3();
    this.arrowDir = v3(1, 0, 0);
  }

  buildBow() {
    this.bow = new THREE.Group();
    this.group.add(this.bow);
    // Riser: the rigid centre section with a grip.
    const riser = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.56, 0.028), this.bowMat);
    this.bow.add(riser);
    const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.07, 4, 10), this.bowMat);
    grip.position.set(-0.012, -0.02, 0);
    this.bow.add(grip);
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 0.11), this.bowMat);
    sight.position.set(0.03, 0.13, -0.05);
    this.bow.add(sight);
    const stab = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.3, 8), this.bowMat);
    stab.rotation.z = -Math.PI / 2;
    stab.position.set(0.17, -0.12, 0);
    this.bow.add(stab);
    const stabWeight = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 10), this.bowMat);
    stabWeight.rotation.z = -Math.PI / 2;
    stabWeight.position.set(0.33, -0.12, 0);
    this.bow.add(stabWeight);

    // Limbs: tubes rebuilt as the bow bends.
    this.limbTop = new THREE.Mesh(new THREE.BufferGeometry(), this.bowMat);
    this.limbBot = new THREE.Mesh(new THREE.BufferGeometry(), this.bowMat);
    this.bow.add(this.limbTop, this.limbBot);

    // String: a thin bright line through top tip, nock point and bottom tip.
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    this.stringMat = new THREE.LineBasicMaterial({ color: new THREE.Color(0xbfefff).multiplyScalar(1.4), transparent: true, opacity: 0.0 });
    this.string = new THREE.Line(sg, this.stringMat);
    this.bow.add(this.string);
    this.lastDraw = -1;
  }

  /** Bow limb shape in bow space (origin at the grip, +x toward the target). */
  limbPoints(sign, draw) {
    const pts = [];
    const deflect = 0.26 + 0.15 * draw;
    const shrink = 1 - 0.07 * draw;
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const y = (0.28 + 0.56 * u * shrink) * sign;
      const recurve = 0.075 * Math.pow(smooth(seg(u, 0.62, 1)), 2) * (1 - 0.35 * draw);
      const x = -deflect * Math.pow(u, 1.8) + recurve;
      pts.push(v3(x, y, 0));
    }
    return pts;
  }

  setBowDraw(draw) {
    if (Math.abs(draw - this.lastDraw) < 1e-4) return;
    this.lastDraw = draw;
    const top = this.limbPoints(1, draw);
    const bot = this.limbPoints(-1, draw);
    const mk = (pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.011, 8, false);
    this.limbTop.geometry.dispose();
    this.limbBot.geometry.dispose();
    this.limbTop.geometry = mk(top);
    this.limbBot.geometry = mk(bot);
    this.tipTop = top[top.length - 1];
    this.tipBot = bot[bot.length - 1];
  }

  /**
   * Pose the archer.
   * raise: 0 (set position, bow low) .. 1 (bow arm extended at the target)
   * draw: 0 (braced) .. 1 (full draw at anchor)
   * rel: seconds since release (negative before)
   */
  pose({ raise, draw, rel, time, tremor }) {
    const { P, tmp } = this;
    const breath = Math.sin(time * 1.6) * 0.004 * (1 - draw * 0.8);

    // Torso, neck and head.
    this.torso.position.y = breath;
    this.torso.rotation.y = -0.05 * raise;
    this.neckM.userData.set(P.neck, v3(0.03, 1.58, -0.045));
    const headTurn = lerp(0.1, 0.0, raise);
    this.head.rotation.set(0, headTurn, -0.04 - 0.05 * draw);
    this.head.position.y = 1.63 + breath;

    // Bow arm: pitch from the low set position up to the aim line.
    let pitch = lerp(-0.85, 0.028, easeInOut(raise));
    pitch += tremor;
    if (rel > 0) pitch -= 0.06 * easeOut(clamp01(rel / 0.5)); // follow-through drop
    const dir = v3(Math.cos(pitch), Math.sin(pitch), 0.075).normalize();
    const wrist = tmp.wrist.copy(P.shL).addScaledVector(dir, 0.555);
    const grip = v3().copy(wrist).addScaledVector(dir, 0.06);
    solveIK(P.shL, wrist, 0.3, 0.27, v3(0, -1, -0.35), tmp.elbow, tmp.end);
    this.upperL.userData.set(P.shL, tmp.elbow);
    this.foreL.userData.set(tmp.elbow, tmp.end);
    this.elbowL.position.copy(tmp.elbow);
    this.deltL.position.copy(P.shL);
    this.handL.position.copy(grip).addScaledVector(dir, -0.012);
    this.handL.quaternion.setFromUnitVectors(UP, v3(-Math.sin(pitch), Math.cos(pitch), 0));
    this.thumbL.userData.set(v3().copy(grip).add(v3(-0.01, 0.03, 0.03)), v3().copy(grip).add(v3(0.03, 0.035, 0.02)));

    // Bow: follows the hand; after release it rolls forward in the hand.
    const roll = rel > 0 ? -0.35 * easeOut(clamp01(rel / 0.7)) : 0;
    this.bow.position.copy(grip);
    this.bow.rotation.set(0, -0.075, pitch + roll);
    this.bow.updateMatrixWorld(true);

    // String and nock point (bow space).
    let bowDraw = draw;
    let nockX;
    this.setBowDraw(bowDraw);
    const tipX = this.tipTop.x;
    if (rel > 0) {
      // String snaps forward, overshoots and settles.
      const snap = clamp01(rel / 0.045);
      const fromX = FULL_DRAW;
      nockX = snap < 1 ? lerp(fromX, tipX, snap * snap) : tipX + 0.028 * Math.exp(-rel * 9) * Math.sin((rel - 0.045) * 75);
      bowDraw = 1 - snap;
      this.setBowDraw(bowDraw);
    } else {
      nockX = lerp(tipX, FULL_DRAW, easeInOut(draw));
    }
    const nockLocal = v3(nockX, 0.04, 0);
    const sp = this.string.geometry.attributes.position;
    sp.setXYZ(0, this.tipTop.x, this.tipTop.y, 0);
    sp.setXYZ(1, nockLocal.x, nockLocal.y, 0);
    sp.setXYZ(2, this.tipBot.x, this.tipBot.y, 0);
    sp.needsUpdate = true;
    this.string.geometry.computeBoundingSphere();

    // Draw hand: fingers on the string until release, then slide back along the jaw.
    const fingerLocal = rel > 0 ? v3(FULL_DRAW, 0.04, 0) : nockLocal.clone();
    const fingers = this.bow.localToWorld(fingerLocal.clone());
    if (rel > 0) fingers.add(v3(-0.11 * easeOut(clamp01(rel / 0.18)), -0.012 * easeOut(clamp01(rel / 0.18)), -0.035 * easeOut(clamp01(rel / 0.18))));
    const wristOffset = v3(-0.075, -0.012, -0.03).applyQuaternion(this.bow.getWorldQuaternion(tmp.q));
    const wristR = v3().copy(fingers).add(wristOffset);
    const pole = v3(-0.3, -1, -0.5).lerp(v3(-1, 0.04, -0.4), smooth(clamp01(draw * 1.2 + (rel > 0 ? 1 : 0)))).normalize();
    solveIK(P.shR, wristR, 0.29, 0.26, pole, tmp.elbow, tmp.end);
    this.upperR.userData.set(P.shR, tmp.elbow);
    this.foreR.userData.set(tmp.elbow, tmp.end);
    this.elbowR.position.copy(tmp.elbow);
    this.deltR.position.copy(P.shR);
    const handDir = v3().subVectors(fingers, tmp.end);
    const handLen = handDir.length();
    this.handR.position.copy(tmp.end).addScaledVector(handDir, 0.5);
    this.handR.quaternion.setFromUnitVectors(UP, handDir.normalize());
    this.handR.scale.set(0.034, Math.max(handLen * 0.55, 0.03), 0.026);
    const side = v3(0, 0, 1).applyQuaternion(this.bow.quaternion);
    this.fingersR.forEach((f, i) => {
      const off = (i - 1) * 0.016;
      const base = v3().copy(fingers).addScaledVector(handDir, -0.02).addScaledVector(UP, off * 0.6 - 0.012 * i);
      const tip = v3().copy(fingers).addScaledVector(side, 0.012).addScaledVector(UP, off * 0.6 - 0.012 * i);
      f.userData.set(base, tip);
    });

    // Arrow pose (used while it is still on the bow).
    this.nockWorld.copy(this.bow.localToWorld(v3(nockX, 0.04, 0)));
    const restWorld = this.bow.localToWorld(v3(0.01, 0.035, 0));
    this.arrowDir.subVectors(restWorld, this.nockWorld).normalize();
  }

  setRim(k) {
    this.skin.userData.uniforms.uRimStrength.value = 0.6 * k;
    this.cloth.userData.uniforms.uRimStrength.value = 0.5 * k;
    this.bowMat.userData.uniforms.uRimStrength.value = 0.9 * k;
    this.stringMat.opacity = 0.9 * k;
  }
}

/* -------------------------------------------------------------------- arrow */

function buildArrow() {
  const g = new THREE.Group();
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x1b2536, roughness: 0.4, metalness: 0.6, emissive: new THREE.Color(0x3b82f6), emissiveIntensity: 0.35 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, ARROW_LEN - 0.05, 8), shaftMat);
  shaft.rotation.z = -Math.PI / 2;
  shaft.position.x = (ARROW_LEN - 0.05) / 2;
  g.add(shaft);
  const tipMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xe6fbff).multiplyScalar(2.2) });
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.05, 10), tipMat);
  tip.rotation.z = -Math.PI / 2;
  tip.position.x = ARROW_LEN - 0.025;
  g.add(tip);
  const vaneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x22d3ee).multiplyScalar(1.6), side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
  const vaneShape = new THREE.Shape();
  vaneShape.moveTo(0, 0);
  vaneShape.lineTo(0.1, 0);
  vaneShape.quadraticCurveTo(0.03, 0.02, 0.0, 0.022);
  vaneShape.lineTo(0, 0);
  const vaneG = new THREE.ShapeGeometry(vaneShape);
  for (let i = 0; i < 3; i++) {
    const v = new THREE.Mesh(vaneG, vaneMat);
    v.position.x = 0.03;
    v.rotation.x = (i * Math.PI * 2) / 3;
    g.add(v);
  }
  const nock = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.018, 8), vaneMat);
  nock.rotation.z = -Math.PI / 2;
  nock.position.x = 0.009;
  g.add(nock);
  return g;
}

/* ------------------------------------------------------------------- target */

function buildTarget(glowTex) {
  const group = new THREE.Group();
  group.position.set(TX, TY, 0);
  group.rotation.y = -Math.PI / 2; // local +Z faces the archer (-X)

  // Straw boss.
  const bossMat = new THREE.MeshStandardMaterial({ color: 0x3a3426, roughness: 1, transparent: true });
  const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.15, 48), bossMat);
  boss.rotation.x = Math.PI / 2;
  group.add(boss);

  // Traditional 10-ring face: white, black, blue, red, gold (outer to inner).
  const palette = [0xe9e6dc, 0xe9e6dc, 0x1a1a1a, 0x1a1a1a, 0x2c6cc4, 0x2c6cc4, 0xc8352c, 0xc8352c, 0xf2c230, 0xf2c230];
  const bands = [];
  const W = 0.061;
  for (let i = 0; i < 10; i++) {
    const outer = 0.61 - i * W;
    const inner = Math.max(outer - W, 0);
    const mat = new THREE.MeshStandardMaterial({ color: palette[i], roughness: 0.85, emissive: new THREE.Color(0x000000), transparent: true });
    const m = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 96), mat);
    m.position.z = 0.0765;
    m.userData.base = new THREE.Color(palette[i]);
    m.userData.ring = 9 - i; // 0 = centre
    group.add(m);
    bands.push(m);
  }
  // Fine scoring lines.
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x777777, transparent: true, opacity: 0.6 });
  for (let i = 1; i < 10; i++) {
    const r = 0.61 - i * W;
    const l = new THREE.Mesh(new THREE.RingGeometry(r - 0.0012, r + 0.0012, 96), lineMat);
    l.position.z = 0.077;
    group.add(l);
  }

  // Wooden stand (tripod), in world space.
  const standMat = new THREE.MeshStandardMaterial({ color: 0x2a2118, roughness: 1, transparent: true });
  const stand = new THREE.Group();
  const leg = (a, b) => {
    const m = makeLimb(0.025, 0.022, standMat, 8);
    m.userData.set(a, b);
    stand.add(m);
  };
  leg(v3(TX - 0.32, 0, -0.82), v3(TX + 0.0, TY + 0.6, -0.62));
  leg(v3(TX - 0.32, 0, 0.82), v3(TX + 0.0, TY + 0.6, 0.62));
  leg(v3(TX + 0.75, 0, 0), v3(TX + 0.05, TY + 0.5, 0));
  const bar = makeLimb(0.02, 0.02, standMat, 8);
  bar.userData.set(v3(TX - 0.12, TY - 0.66, -0.76), v3(TX - 0.12, TY - 0.66, 0.76));
  stand.add(bar);

  // Technological rings that replace the face after impact.
  const tech = new THREE.Group();
  tech.position.z = 0.09;
  group.add(tech);
  const ringMat = (col, k = 1.6) =>
    new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(k), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const scoreRings = [0.122, 0.244, 0.366, 0.488, 0.61].map((r, i) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r - 0.006, r + 0.006, 128), ringMat(i % 2 ? BLUE : CYAN, 1.5));
    m.userData.ring = i;
    tech.add(m);
    return m;
  });
  // Segmented arcs that rotate at different speeds.
  const arcs = [];
  const arc = (r, w, start, len, col, speed) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r - w, r + w, 96, 1, start, len), ringMat(col, 1.25));
    m.userData.speed = speed;
    tech.add(m);
    arcs.push(m);
  };
  arc(0.69, 0.01, 0.2, 1.6, CYAN, 0.25);
  arc(0.69, 0.01, 2.4, 0.9, CYAN, 0.25);
  arc(0.69, 0.01, 4.0, 1.7, BLUE, 0.25);
  for (let i = 0; i < 36; i++) arc(0.78, 0.0045, (i / 36) * Math.PI * 2, 0.11, BLUE, -0.12);
  arc(0.9, 0.003, 0, Math.PI * 2, CYAN, 0);
  arc(0.97, 0.008, 1.0, 0.5, CYAN, 0.4);
  arc(0.97, 0.008, 4.2, 0.5, CYAN, 0.4);
  // Tick marks.
  const tickG = new THREE.PlaneGeometry(0.004, 0.035);
  const ticks = new THREE.InstancedMesh(tickG, ringMat(CYAN, 1.4), 90);
  const mtx = new THREE.Matrix4();
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    const r = i % 5 === 0 ? 0.835 : 0.845;
    mtx.compose(v3(Math.cos(a) * r, Math.sin(a) * r, 0), new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), a - Math.PI / 2), v3(1, i % 5 === 0 ? 1.6 : 1, 1));
    ticks.setMatrixAt(i, mtx);
  }
  ticks.userData.speed = 0.05;
  tech.add(ticks);
  arcs.push(ticks);
  // Core glow.
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(0x9feeff).multiplyScalar(2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  core.scale.set(0.42, 0.42, 1);
  core.position.z = 0.02;
  tech.add(core);

  // Impact ripples (two expanding rings) and flash.
  const ripples = [0, 1].map(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 128), ringMat(CYAN, 1.6));
    m.position.z = 0.1;
    group.add(m);
    return m;
  });
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(0xd8f8ff).multiplyScalar(1.0), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  flash.position.z = 0.15;
  group.add(flash);

  return { group, boss, bossMat, bands, lineMat, stand, standMat, tech, scoreRings, arcs, core, ripples, flash };
}

/* ------------------------------------------------------------- environment */

function beamMaterial(color, height) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color.clone() }, uOpacity: { value: 0 }, uH: { value: height } },
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying float vY;
      uniform float uH;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        vV = -mv.xyz; vN = normalize(normalMatrix * normal); vY = -position.y / uH;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vN; varying vec3 vV; varying float vY;
      uniform vec3 uColor; uniform float uOpacity;
      void main(){
        float f = abs(dot(vN, normalize(vV)));
        float a = pow(f, 2.2) * (1.0 - smoothstep(0.15, 1.0, vY)) * smoothstep(0.0, 0.08, vY);
        gl_FragColor = vec4(uColor, a * uOpacity);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

function buildEnvironment(scene, quality, glowTex) {
  // Sky dome with a faint horizon glow.
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(120, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uTop: { value: new THREE.Color(0x02050b) }, uHorizon: { value: HORIZON.clone() }, uGlow: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `
        varying vec3 vP; uniform vec3 uTop; uniform vec3 uHorizon; uniform float uGlow;
        void main(){
          vec3 d = normalize(vP);
          float h = 1.0 - smoothstep(-0.05, 0.45, d.y);
          float toward = pow(max(dot(d, normalize(vec3(1.0, 0.05, 0.0))), 0.0), 6.0);
          vec3 c = mix(uTop, uHorizon, h) + vec3(0.01, 0.06, 0.11) * toward * uGlow;
          gl_FragColor = vec4(c, 1.0);
        }`,
    })
  );
  scene.add(sky);

  // Ground with a subtle technical grid and pools of light.
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.ShaderMaterial({
      uniforms: { uGrid: { value: 0 }, uTargetGlow: { value: 0 }, uArcher: { value: 0 }, uBase: { value: new THREE.Color(0x03080f) }, uFog: { value: HORIZON.clone() }, uLine: { value: CYAN.clone() }, uBlue: { value: BLUE.clone() } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `
        varying vec3 vW; uniform float uGrid; uniform float uTargetGlow; uniform float uArcher; uniform vec3 uBase; uniform vec3 uFog; uniform vec3 uLine; uniform vec3 uBlue;
        float gridLine(float x){ float f = abs(fract(x - 0.5) - 0.5) / fwidth(x); return 1.0 - min(f, 1.0); }
        void main(){
          vec2 g = vW.xz;
          float l = max(gridLine(g.x), gridLine(g.y));
          float lane = gridLine(g.y * 0.5 + 0.5) * smoothstep(1.2, 0.0, abs(g.y));
          float d = length(g - vec2(9.0, 0.0));
          float fade = exp(-d * 0.085);
          vec3 col = uBase;
          col += uLine * l * 0.05 * fade * uGrid;
          col += uBlue * 0.05 * exp(-length(g) * 0.9) * uArcher;
          col += uLine * 0.08 * exp(-length(g - vec2(${TX.toFixed(1)}, 0.0)) * 0.7) * uTargetGlow;
          float dist = length(vW.xz - cameraPosition.xz);
          col = mix(col, uFog, 1.0 - exp(-dist * 0.03));
          gl_FragColor = vec4(col, 1.0);
        }`,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // Volumetric light shafts.
  const beams = [];
  const beam = (from, to, radius, color, max) => {
    const h = from.distanceTo(to) * 1.1;
    const g = new THREE.ConeGeometry(radius, h, 40, 1, true);
    g.translate(0, -h / 2, 0);
    const m = new THREE.Mesh(g, beamMaterial(color, h));
    m.position.copy(from);
    m.quaternion.setFromUnitVectors(v3(0, -1, 0), v3().subVectors(to, from).normalize());
    m.userData.max = max;
    scene.add(m);
    beams.push(m);
  };
  beam(v3(-1.5, 9, 3.5), v3(0.2, 0, 0), 2.2, new THREE.Color(0x7fb6ff), 0.13);
  beam(v3(TX + 1, 9.5, -3), v3(TX, 0, 0), 2.4, new THREE.Color(0x9fe8ff), 0.12);
  if (quality !== 'low') {
    beam(v3(TX + 12, 7, 9), v3(2, 0.5, -3), 3.2, new THREE.Color(0x3b82f6), 0.05);
    beam(v3(TX + 12, 7, -9), v3(2, 0.5, 3), 3.2, new THREE.Color(0x3b82f6), 0.05);
  }

  // Distant stadium lights behind the target (like the reference photo).
  const lightsMat = new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(0xdff6ff).multiplyScalar(3), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const lights = new THREE.Group();
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 14; i++) {
      const s = new THREE.Sprite(lightsMat);
      const z = -13 + i * 2 + (row ? 1 : 0);
      s.position.set(TX + 16 + row * 0.5, 5.2 + row * 0.9, z);
      const k = 0.16 + ((i * 7 + row * 3) % 5) * 0.045;
      s.scale.set(k, k, 1);
      lights.add(s);
    }
  }
  scene.add(lights);

  // Floating dust / data particles.
  const count = quality === 'low' ? 520 : 1400;
  const pos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const home = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const x = -6 + Math.random() * 34;
    const y = Math.random() * 5.5;
    const z = -7 + Math.random() * 14;
    pos.set([x, y, z], i * 3);
    home.set([x, y, z], i * 3);
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pm = new THREE.PointsMaterial({ map: glowTex, color: new THREE.Color(0x9fdcff), size: 0.05, sizeAttenuation: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const dust = new THREE.Points(pg, pm);
  dust.userData = { vel, home, count };
  scene.add(dust);

  return { sky, ground, beams, lights, lightsMat, dust };
}

/* ---------------------------------------------------------- arrow trail */

function buildTrail(segments = 40) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array((segments + 1) * 2 * 3);
  const alpha = new Float32Array((segments + 1) * 2);
  const idx = [];
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  g.setIndex(idx);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(0x7ee8ff).multiplyScalar(1.3) }, uOpacity: { value: 0 } },
    vertexShader: 'attribute float aAlpha; varying float vA; void main(){ vA = aAlpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 uColor; uniform float uOpacity; varying float vA; void main(){ gl_FragColor = vec4(uColor, vA * uOpacity); }',
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.userData.segments = segments;
  return mesh;
}

/* ----------------------------------------------------------- burst sparks */

function buildBurst(glowTex, count) {
  const pos = new Float32Array(count * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ map: glowTex, color: new THREE.Color(0xaef3ff).multiplyScalar(2), size: 0.045, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  const vel = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.6 + Math.random() * 2.4;
    // Radial in the face plane (YZ) plus a spray back toward the archer (-X).
    vel.set([-(0.3 + Math.random() * 2.2), Math.sin(a) * r, Math.cos(a) * r], i * 3);
  }
  pts.userData = { vel, count };
  return pts;
}

/* ------------------------------------------------------------------ camera */

const SHOTS = [
  { t: 0.0, pos: v3(-3.7, 0.95, -5.4), look: v3(1.6, 1.2, 0.2) },
  { t: 1.3, pos: v3(-3.2, 1.1, -4.6), look: v3(1.3, 1.3, 0.1) },
  { t: 3.0, pos: v3(-2.1, 1.42, -3.1), look: v3(0.55, 1.4, 0.05) },
  { t: 5.0, pos: v3(-1.0, 1.62, -1.3), look: v3(0.65, 1.52, 0.05) },
  { t: 5.75, pos: v3(-0.74, 1.63, -0.98), look: v3(0.75, 1.52, 0.05) },
];
const posCurve = new THREE.CatmullRomCurve3(SHOTS.map((s) => s.pos), false, 'centripetal');
const lookCurve = new THREE.CatmullRomCurve3(SHOTS.map((s) => s.look), false, 'centripetal');

function shotParam(t) {
  if (t <= SHOTS[0].t) return 0;
  for (let i = 0; i < SHOTS.length - 1; i++) {
    const a = SHOTS[i];
    const b = SHOTS[i + 1];
    if (t <= b.t) {
      let u = (t - a.t) / (b.t - a.t);
      if (i === 0) u = easeOut(u) * 0.6 + u * 0.4;
      return (i + u) / (SHOTS.length - 1);
    }
  }
  return 1;
}

/* ------------------------------------------------------------------- sound */

/** Procedural sound design (Web Audio). Off by default; nothing loads from the network. */
class IntroSound {
  constructor() {
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = AC ? new AC() : null;
    if (!this.ctx) return;
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.55;
    this.master.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 2;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  noiseSrc() {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    s.loop = true;
    return s;
  }
  env(node, at, peak, attack, decay) {
    node.gain.setValueAtTime(0.0001, at);
    node.gain.exponentialRampToValueAtTime(peak, at + attack);
    node.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
  }
  play(name, dur = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.01;
    const c = this.ctx;
    if (name === 'creak') {
      const n = this.noiseSrc();
      const f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(380, t);
      f.frequency.linearRampToValueAtTime(620, t + dur);
      f.Q.value = 9;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.06, t + dur * 0.8);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      n.connect(f).connect(g).connect(this.master);
      n.start(t);
      n.stop(t + dur + 0.1);
    } else if (name === 'twang') {
      const o = c.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(95, t + 0.4);
      const g = c.createGain();
      this.env(g, t, 0.5, 0.004, 0.45);
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + 0.6);
      const n = this.noiseSrc();
      const ng = c.createGain();
      this.env(ng, t, 0.25, 0.002, 0.08);
      n.connect(ng).connect(this.master);
      n.start(t);
      n.stop(t + 0.15);
    } else if (name === 'whoosh') {
      const n = this.noiseSrc();
      const f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 1.4;
      f.frequency.setValueAtTime(500, t);
      f.frequency.exponentialRampToValueAtTime(2400, t + dur * 0.7);
      f.frequency.exponentialRampToValueAtTime(900, t + dur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + dur * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      n.connect(f).connect(g).connect(this.master);
      n.start(t);
      n.stop(t + dur + 0.1);
    } else if (name === 'impact') {
      const o = c.createOscillator();
      o.frequency.setValueAtTime(90, t);
      o.frequency.exponentialRampToValueAtTime(38, t + 0.5);
      const g = c.createGain();
      this.env(g, t, 0.8, 0.005, 0.6);
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + 0.8);
      [880, 1318.5, 1760].forEach((fq, i) => {
        const s = c.createOscillator();
        s.type = 'sine';
        s.frequency.value = fq;
        const sg = c.createGain();
        this.env(sg, t + 0.05 + i * 0.07, 0.07, 0.02, 2.6);
        s.connect(sg).connect(this.master);
        s.start(t);
        s.stop(t + 3.2);
      });
    } else if (name === 'reveal') {
      [220, 329.6, 440, 659.3].forEach((fq, i) => {
        const s = c.createOscillator();
        s.type = 'sine';
        s.frequency.value = fq;
        const sg = c.createGain();
        sg.gain.setValueAtTime(0.0001, t);
        sg.gain.exponentialRampToValueAtTime(0.05 / (i + 1), t + 1.2);
        sg.gain.exponentialRampToValueAtTime(0.0001, t + 4.5);
        s.connect(sg).connect(this.master);
        s.start(t);
        s.stop(t + 4.6);
      });
    }
  }
  dispose() {
    try {
      this.ctx?.close();
    } catch {
      /* ignore */
    }
  }
}

/* ------------------------------------------------------------------- scene */

/**
 * Creates the intro and starts it.
 * @param {HTMLCanvasElement} canvas
 * @param {{ quality?: 'high'|'low', onPhase?: (p: string) => void, onFrame?: (t: number) => void, startAt?: number, paused?: boolean }} opts
 */
export function createArcherScene(canvas, opts = {}) {
  const quality = opts.quality || 'high';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: quality !== 'low', powerPreference: 'high-performance', alpha: false });
  const maxDpr = quality === 'low' ? 1.5 : 2;
  let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(BG, 1);

  const scene = new THREE.Scene();
  scene.background = BG.clone();
  scene.fog = new THREE.FogExp2(HORIZON, 0.03);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 300);
  const glowTex = glowTexture();

  // Lights.
  const hemi = new THREE.HemisphereLight(0x3b5a86, 0x05080f, 0.25);
  scene.add(hemi);
  const back = new THREE.DirectionalLight(0x9fd8ff, 0);
  back.position.set(8, 6, 4);
  scene.add(back);
  const key = new THREE.SpotLight(0xfff2dc, 0, 30, 0.35, 0.6, 1.2);
  key.position.set(TX - 6, 7, -3);
  key.target.position.set(TX, TY, 0);
  scene.add(key, key.target);
  const impactLight = new THREE.PointLight(0x22d3ee, 0, 9, 1.6);
  impactLight.position.set(TX - 0.4, TY, 0);
  scene.add(impactLight);

  const env = buildEnvironment(scene, quality, glowTex);
  const archer = new Archer(scene);
  const arrow = buildArrow();
  scene.add(arrow);
  const trail = buildTrail();
  scene.add(trail);
  const target = buildTarget(glowTex);
  scene.add(target.group, target.stand);
  const burst = buildBurst(glowTex, quality === 'low' ? 160 : 320);
  burst.position.set(TX - 0.08, TY, 0);
  scene.add(burst);

  // Post-processing.
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.7, 0.5, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let width = 1;
  let height = 1;
  const resize = () => {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(dpr);
    composer.setSize(width, height);
    const bloomScale = quality === 'low' ? 0.5 : 1;
    bloom.setSize(width * dpr * bloomScale, height * dpr * bloomScale);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  ro?.observe(canvas);
  window.addEventListener('resize', resize);

  // Flight path (set at release).
  const flight = { p0: v3(), c: v3(), p1: v3(), dirEnd: v3(1, 0, 0), ready: false };
  const HIT = v3(TX - 0.077 - 0.0, TY + 0.004, 0.0);
  const bez = (u, out) => {
    const a = 1 - u;
    return out.set(0, 0, 0).addScaledVector(flight.p0, a * a).addScaledVector(flight.c, 2 * a * u).addScaledVector(flight.p1, u * u);
  };
  const bezTan = (u, out) =>
    out
      .set(0, 0, 0)
      .addScaledVector(v3().subVectors(flight.c, flight.p0), 2 * (1 - u))
      .addScaledVector(v3().subVectors(flight.p1, flight.c), 2 * u)
      .normalize();

  // State.
  let sound = null;
  let soundOn = false;
  const fired = new Set();
  let phase = '';
  let t = opts.startAt || 0;
  let last = performance.now();
  let raf = 0;
  let running = !opts.paused;
  let disposed = false;
  const isPortrait = () => height > width * 1.05;

  // Adaptive quality: if the first seconds run slowly, lower the resolution.
  let perfFrames = 0;
  let perfTime = 0;
  let perfChecked = false;

  const tmpA = v3();
  const tmpB = v3();
  const camPos = v3();
  const camLook = v3();
  const arrowPos = v3();
  const arrowDir = v3(1, 0, 0);
  const q = new THREE.Quaternion();

  function setPhase(p) {
    if (p === phase) return;
    phase = p;
    opts.onPhase?.(p);
  }

  function cue(name, at, fn) {
    if (t >= at && !fired.has(name)) {
      fired.add(name);
      if (t - at < 0.25) fn();
    }
  }

  function update(dt) {
    const T = TIMELINE;
    const hit = T.hit;

    // Phases for the DOM.
    if (t < T.raise0) setPhase('atmosphere');
    else if (t < T.draw0) setPhase('raise');
    else if (t < T.release) setPhase('draw');
    else if (t < hit) setPhase('flight');
    else if (t < T.reveal) setPhase('impact');
    else if (t < T.end) setPhase('reveal');
    else setPhase('done');

    if (soundOn && sound) {
      cue('creak', T.draw0 + 0.2, () => sound.play('creak', T.draw1 - T.draw0));
      cue('twang', T.release, () => sound.play('twang'));
      cue('whoosh', T.release + 0.02, () => sound.play('whoosh', T.flight));
      cue('impact', hit, () => sound.play('impact'));
      cue('reveal', T.reveal, () => sound.play('reveal'));
    }

    // Atmosphere fades in.
    const emerge = easeInOut(seg(t, 0.1, 2.2));
    archer.setRim(emerge);
    env.beams.forEach((b) => (b.material.uniforms.uOpacity.value = b.userData.max * easeInOut(seg(t, 0.0, 1.8)) * (1 - 0.6 * seg(t, T.transform0, T.transform1))));
    env.lightsMat.opacity = easeInOut(seg(t, 0.4, 2.4)) * 0.9 * (1 - easeInOut(seg(t, T.transform0 - 0.3, T.transform1 - 0.4)));
    env.dust.material.opacity = 0.42 * easeInOut(seg(t, 0.2, 2.0));
    env.ground.material.uniforms.uGrid.value = easeInOut(seg(t, 0.6, 2.6));
    env.ground.material.uniforms.uArcher.value = emerge;
    env.sky.material.uniforms.uGlow.value = emerge;
    back.intensity = 1.6 * emerge;
    key.intensity = 26 * easeInOut(seg(t, 0.8, 2.6)) * (1 - seg(t, T.transform0, T.transform1) * 0.85);
    hemi.intensity = 0.25 + 0.15 * emerge;

    // Archer pose.
    const raise = seg(t, T.raise0, T.raise1);
    const draw = easeInOut(seg(t, T.draw0, T.draw1));
    const rel = t - T.release;
    const holding = seg(t, T.draw1, T.release);
    const tremor = holding > 0 && rel < 0 ? Math.sin(t * 23) * 0.0016 + Math.sin(t * 37) * 0.001 : 0;
    archer.pose({ raise, draw: rel > 0 ? 1 : draw, rel, time: t, tremor });

    // Arrow.
    let flightU = 0;
    if (rel <= 0) {
      arrowPos.copy(archer.nockWorld);
      arrowDir.copy(archer.arrowDir);
      flight.ready = false;
    } else {
      if (!flight.ready) {
        // Capture the release state and aim the path at the gold.
        archer.pose({ raise: 1, draw: 1, rel: -0.0001, time: T.release, tremor: 0 });
        flight.p0.copy(archer.nockWorld);
        const d0 = v3().copy(archer.arrowDir);
        flight.p1.copy(HIT).addScaledVector(X_AXIS, -(ARROW_LEN - 0.17));
        const dist = flight.p0.distanceTo(flight.p1);
        flight.c.copy(flight.p0).addScaledVector(d0, dist * 0.5);
        flight.c.y = Math.max(flight.c.y, (flight.p0.y + flight.p1.y) / 2 + 0.25);
        flight.ready = true;
        archer.pose({ raise, draw: 1, rel, time: t, tremor: 0 });
      }
      flightU = clamp01(rel / T.flight);
      bez(flightU, arrowPos);
      bezTan(flightU, arrowDir);
      if (flightU >= 1) {
        // Embedded: a short damped quiver.
        const k = t - hit;
        const wob = 0.035 * Math.exp(-k * 5.5) * Math.sin(k * 48);
        arrowDir.copy(bezTan(1, tmpA)).applyAxisAngle(v3(0, 0, 1), wob).applyAxisAngle(UP, wob * 0.6).normalize();
        const tipPt = tmpB.copy(HIT).addScaledVector(bezTan(1, v3()), 0.17);
        arrowPos.copy(tipPt).addScaledVector(arrowDir, -ARROW_LEN);
      }
    }
    arrow.position.copy(arrowPos);
    arrow.quaternion.setFromUnitVectors(X_AXIS, arrowDir);
    arrow.visible = t > 0.25;

    // Trail.
    const tr = trail.geometry.attributes.position;
    const ta = trail.geometry.attributes.aAlpha;
    const S = trail.userData.segments;
    const trailLen = rel > 0 ? Math.min(0.16, flightU) * (1 - seg(t, hit, hit + 0.3)) : 0;
    trail.material.uniforms.uOpacity.value = trailLen > 0.001 ? 1 : 0;
    if (trailLen > 0.001) {
      const p = v3();
      const tan = v3();
      const side = v3();
      for (let i = 0; i <= S; i++) {
        const k = i / S; // 0 tail .. 1 head
        const u = Math.max(0, Math.min(1, flightU) - trailLen * (1 - k));
        bez(u, p);
        bezTan(u, tan);
        side.subVectors(camera.position, p).cross(tan).normalize();
        const w = 0.014 * k * k;
        tr.setXYZ(i * 2, p.x + side.x * w, p.y + side.y * w, p.z + side.z * w);
        tr.setXYZ(i * 2 + 1, p.x - side.x * w, p.y - side.y * w, p.z - side.z * w);
        ta.setX(i * 2, k * 0.9);
        ta.setX(i * 2 + 1, k * 0.9);
      }
      tr.needsUpdate = true;
      ta.needsUpdate = true;
    }

    // Impact and transformation.
    const sinceHit = t - hit;
    const glowK = sinceHit > 0 ? 1 : 0;
    const trans = easeInOut(seg(t, T.transform0, T.transform1));
    target.bands.forEach((b) => {
      const ringDelay = b.userData.ring * 0.07;
      const lit = sinceHit > ringDelay ? Math.exp(-(sinceHit - ringDelay) * 2.2) * 0.32 + 0.06 * glowK : 0;
      b.material.emissive.copy(CYAN).multiplyScalar(lit * (1 - trans));
      b.material.color.copy(b.userData.base).lerp(NAVY, trans * 0.92);
      b.material.opacity = 1 - trans * 0.88;
    });
    target.lineMat.opacity = 0.6 * (1 - trans);
    target.bossMat.opacity = 1 - trans;
    target.boss.visible = trans < 0.999;
    target.standMat.opacity = 1 - trans;
    target.stand.visible = trans < 0.999;
    target.scoreRings.forEach((r) => {
      const d = r.userData.ring * 0.09;
      r.material.opacity = sinceHit > d ? Math.min(1, (sinceHit - d) * 3) * (0.35 + 0.65 * trans) : 0;
    });
    const techIn = easeOut(seg(t, T.transform0 - 0.2, T.transform1));
    target.arcs.forEach((a) => {
      a.material.opacity = techIn * 0.85;
      a.rotation.z += (a.userData.speed || 0) * dt * (0.4 + 1.6 * (1 - techIn) + 0.6);
    });
    target.tech.scale.setScalar(lerp(0.9, 1, techIn));
    target.core.material.opacity = sinceHit > 0 ? 0.28 + 0.4 * Math.exp(-sinceHit * 2) : 0;
    target.ripples.forEach((r, i) => {
      const k = sinceHit - i * 0.22;
      if (k > 0 && k < 1.3) {
        const e = easeOut(clamp01(k / 1.3));
        r.scale.setScalar(0.05 + e * 1.05);
        r.material.opacity = (1 - e) * 0.55;
        r.visible = true;
      } else r.visible = false;
    });
    const fk = sinceHit;
    target.flash.material.opacity = fk > 0 ? Math.max(0, 1 - fk / 0.4) * 0.85 : 0;
    target.flash.scale.setScalar(fk > 0 ? 0.2 + easeOut(clamp01(fk / 0.25)) * 1.3 : 0.01);
    impactLight.intensity = fk > 0 ? 10 * Math.exp(-fk * 3) + 2 * trans : 0;
    env.ground.material.uniforms.uTargetGlow.value = fk > 0 ? Math.min(1, 0.5 + 1.5 * Math.exp(-fk * 2)) : 0;
    bloom.strength = 0.7 + (fk > 0 ? 0.45 * Math.exp(-fk * 3) : 0) + 0.1 * trans;

    // Burst sparks.
    const bp = burst.geometry.attributes.position;
    const { vel, count } = burst.userData;
    if (fk > 0 && fk < 2.4) {
      const drag = Math.exp(-fk * 2.2);
      const travel = (1 - drag) / 2.2;
      for (let i = 0; i < count; i++) {
        const j = i * 3;
        bp.setXYZ(i, vel[j] * travel * 0.6, vel[j + 1] * travel - 0.15 * fk * fk, vel[j + 2] * travel);
      }
      bp.needsUpdate = true;
      burst.material.opacity = Math.max(0, 1 - fk / 2.4);
    } else burst.material.opacity = 0;

    // Ambient particles drift, and part around the arrow as it passes.
    const dp = env.dust.geometry.attributes.position;
    const dv = env.dust.userData.vel;
    const home = env.dust.userData.home;
    const inFlight = rel > 0 && flightU < 1;
    for (let i = 0; i < env.dust.userData.count; i++) {
      const j = i * 3;
      let x = dp.array[j];
      let y = dp.array[j + 1];
      let z = dp.array[j + 2];
      if (inFlight) {
        const dx = x - arrowPos.x;
        const dy = y - arrowPos.y;
        const dz = z - arrowPos.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 1.2) {
          const f = (1.2 - d2) * 2.8 * dt;
          dv[j + 1] += dy * f * 6;
          dv[j + 2] += dz * f * 6;
          dv[j] += 1.5 * f;
        }
      }
      // Spring home + gentle drift.
      dv[j] += (home[j] - x) * 0.4 * dt;
      dv[j + 1] += (home[j + 1] - y) * 0.4 * dt + Math.sin(t * 0.3 + i) * 0.002;
      dv[j + 2] += (home[j + 2] - z) * 0.4 * dt;
      dv[j] *= 0.96;
      dv[j + 1] *= 0.96;
      dv[j + 2] *= 0.96;
      x += dv[j] * dt;
      y += dv[j + 1] * dt + 0.03 * dt;
      z += dv[j + 2] * dt;
      if (y > 5.8) {
        y = 0.1;
        home[j + 1] = 0.1;
      }
      home[j + 1] += 0.03 * dt;
      dp.array[j] = x;
      dp.array[j + 1] = y;
      dp.array[j + 2] = z;
    }
    dp.needsUpdate = true;

    // Camera.
    const portrait = isPortrait();
    camera.fov = portrait ? 58 : 40;
    if (rel <= 0) {
      const u = shotParam(t);
      posCurve.getPoint(u, camPos);
      lookCurve.getPoint(u, camLook);
      if (portrait) {
        // Pull back a little on tall screens so the bow fits.
        camPos.addScaledVector(tmpA.subVectors(camPos, camLook).normalize(), 0.6);
      }
    } else {
      const f = flightU;
      // Chase camera behind and to the side of the arrow.
      const chasePos = tmpA.copy(arrowPos).add(v3(-2.2, 0.42, -1.35));
      const chaseLook = tmpB.copy(arrowPos).addScaledVector(arrowDir, 3);
      // Waiting position beside the target, where the camera settles before impact.
      const waitPos = v3(TX - 4.6, TY + 0.32, -2.3);
      const waitLook = v3().copy(arrowPos).lerp(HIT, 0.55 + 0.45 * smooth(seg(f, 0.85, 1)));
      const settle = smooth(seg(f, 0.62, 0.97));
      const fromStatic = smooth(seg(rel, 0, 0.32));
      const last = SHOTS[SHOTS.length - 1];
      camPos.copy(last.pos).lerp(chasePos, fromStatic).lerp(waitPos, settle);
      camLook.copy(last.look).lerp(chaseLook, fromStatic).lerp(waitLook, settle);

      if (sinceHit > 0) {
        // Push in, then orbit to face the target for the reveal.
        const push = easeOut(seg(sinceHit, 0, 1.3));
        const start = v3().copy(waitPos).lerp(v3(TX - 2.9, TY + 0.14, -1.35), push);
        const orbit = easeInOut(seg(t, T.transform0, T.transform1 + 0.4));
        const rel0 = v3().subVectors(start, HIT);
        const r0 = Math.hypot(rel0.x, rel0.z);
        const a0 = Math.atan2(rel0.z, rel0.x);
        const r1 = portrait ? 5.6 : 3.7;
        const ang = lerp(a0, -Math.PI, orbit);
        const r = lerp(r0, r1, orbit);
        camPos.set(HIT.x + Math.cos(ang) * r, lerp(start.y, TY, orbit), Math.sin(ang) * r);
        camLook.copy(HIT);
        // Slow drift once the identity is revealed.
        camPos.z += Math.sin(t * 0.35) * 0.08 * orbit;
        camPos.y += Math.sin(t * 0.27) * 0.04 * orbit;
        // Impact shake.
        const shake = 0.03 * Math.exp(-sinceHit * 7);
        camPos.x += Math.sin(t * 91) * shake;
        camPos.y += Math.sin(t * 73) * shake;
      }
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    camera.updateProjectionMatrix();
  }

  function frame(now) {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (running) t += dt;
    update(running ? dt : 0);
    composer.render();
    opts.onFrame?.(t);

    if (!perfChecked && running && t > 0.6) {
      perfFrames += 1;
      perfTime += dt;
      if (perfTime > 1.8) {
        perfChecked = true;
        const fps = perfFrames / perfTime;
        if (fps < 34 && dpr > 1) {
          dpr = Math.max(1, dpr * 0.66);
          resize();
        }
      }
    }
  }
  raf = requestAnimationFrame(frame);

  return {
    get time() {
      return t;
    },
    /** Jump to a moment (used for previews and tests). */
    seek(next) {
      const prev = t;
      t = next;
      if (next < prev) {
        fired.clear();
        flight.ready = false;
      }
    },
    pause() {
      running = false;
    },
    play() {
      running = true;
      last = performance.now();
    },
    setSound(on) {
      soundOn = on;
      if (on && !sound) sound = new IntroSound();
      if (on) sound?.ctx?.resume?.();
      else sound?.ctx?.suspend?.();
      // Do not replay sounds for beats that already passed.
      ['creak', 'twang', 'whoosh', 'impact', 'reveal'].forEach((n) => {
        const at = { creak: TIMELINE.draw0 + 0.2, twang: TIMELINE.release, whoosh: TIMELINE.release + 0.02, impact: TIMELINE.hit, reveal: TIMELINE.reveal }[n];
        if (t > at + 0.2) fired.add(n);
      });
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      sound?.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose?.();
        const m = o.material;
        (Array.isArray(m) ? m : m ? [m] : []).forEach((mm) => mm.dispose?.());
      });
      glowTex.dispose();
      composer.dispose?.();
      renderer.dispose();
      renderer.forceContextLoss?.();
    },
  };
}
