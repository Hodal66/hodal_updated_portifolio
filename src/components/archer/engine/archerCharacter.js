/**
 * ArcherCharacter: a small, procedurally modelled 3D archer with a face,
 * expressive eyes, clothing, a recurve bow and a quiver.
 *
 * Units: the archer is about 2 units tall, feet at the origin, +Y up,
 * +Z toward the viewer. The whole character group is scaled to pixels by the
 * scene. Arms and bow are solved in character space every frame from an aim
 * angle (radians, 0 = pointing right along +X, counter-clockwise positive),
 * so the arrow always lies on the real line to the target.
 */
import * as THREE from 'three';
import { v3, UP, clamp, clamp01, lerp, lerpAngle, easeInOut, easeOut, smooth, seg, solveIK, limbGeometry, setLimb } from './math';

export const ARROW_LEN = 0.7; // nock to tip
export const DRAW_LEN = 0.56; // grip to anchor at full draw
const ARM_UPPER = 0.27;
const ARM_FORE = 0.25;
const REACH = 0.5;

/** Bow limb points in bow space (grip at origin, +X toward the target). */
function limbPoints(sign, draw) {
  const pts = [];
  const deflect = 0.12 + 0.1 * draw;
  const shrink = 1 - 0.06 * draw;
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const y = (0.16 + 0.32 * u * shrink) * sign;
    const recurve = 0.05 * Math.pow(smooth(seg(u, 0.62, 1)), 2) * (1 - 0.35 * draw);
    const x = -deflect * Math.pow(u, 1.8) + recurve;
    pts.push(v3(x, y, 0));
  }
  return pts;
}

export class ArcherCharacter {
  constructor() {
    this.group = new THREE.Group();
    this.painters = [];
    const m = (key, o = {}) => {
      const mat = new THREE.MeshStandardMaterial({ roughness: o.roughness ?? 0.7, metalness: o.metalness ?? 0.0, ...(o.extra || {}) });
      this.painters.push({ mat, prop: 'color', key });
      if (o.emissiveKey) this.painters.push({ mat, prop: 'emissive', key: o.emissiveKey, intensityKey: o.intensityKey });
      if (o.metalKey) this.painters.push({ mat, prop: 'metalness', key: o.metalKey });
      return mat;
    };
    const basic = (key, extra = {}) => {
      const mat = new THREE.MeshBasicMaterial(extra);
      this.painters.push({ mat, prop: 'color', key });
      return mat;
    };

    const M = (this.mats = {
      skin: m('skin', { roughness: 0.55 }),
      hair: m('hair', { roughness: 0.9 }),
      jacket: m('jacket', { roughness: 0.62, emissiveKey: 'jacketShade', intensityKey: null }),
      trim: m('trim', { roughness: 0.4, metalness: 0.3, emissiveKey: 'trim', intensityKey: 'trimGlow' }),
      pants: m('pants', { roughness: 0.85 }),
      boots: m('boots', { roughness: 0.5, metalness: 0.1 }),
      leather: m('leather', { roughness: 0.6 }),
      riser: m('riser', { roughness: 0.28, metalKey: 'riserMetal' }),
      limbs: m('limbs', { roughness: 0.35, metalness: 0.4 }),
      accent: m('bowAccent', { roughness: 0.3, metalness: 0.5, emissiveKey: 'bowAccent', intensityKey: 'bowGlow' }),
      eyeWhite: m('eyeWhite', { roughness: 0.25 }),
      iris: basic('iris'),
      pupil: new THREE.MeshBasicMaterial({ color: 0x050505 }),
      shine: new THREE.MeshBasicMaterial({ color: 0xffffff }),
      mouth: new THREE.MeshBasicMaterial({ color: 0x3d2216 }),
    });
    M.jacket.emissiveIntensity = 0.08;

    const add = (parent, mesh) => (parent.add(mesh), mesh);

    /* ----------------------------------------------------------- body */
    this.body = new THREE.Group();
    this.group.add(this.body);
    const B = this.body;

    // Legs (fixed stance, slightly apart).
    const hipL = v3(0.09, 0.9, 0);
    const hipR = v3(-0.09, 0.9, 0);
    const kneeL = v3(0.115, 0.49, 0.025);
    const kneeR = v3(-0.115, 0.49, 0.025);
    const ankL = v3(0.14, 0.1, 0);
    const ankR = v3(-0.14, 0.1, 0);
    setLimb(add(B, new THREE.Mesh(limbGeometry(0.078, 0.06), M.pants)), hipL, kneeL);
    setLimb(add(B, new THREE.Mesh(limbGeometry(0.078, 0.06), M.pants)), hipR, kneeR);
    setLimb(add(B, new THREE.Mesh(limbGeometry(0.058, 0.046), M.pants)), kneeL, ankL);
    setLimb(add(B, new THREE.Mesh(limbGeometry(0.058, 0.046), M.pants)), kneeR, ankR);
    [kneeL, kneeR].forEach((k) => add(B, new THREE.Mesh(new THREE.SphereGeometry(0.061, 12, 10), M.pants)).position.copy(k));
    [ankL, ankR].forEach((a) => {
      const shaft = add(B, new THREE.Mesh(limbGeometry(0.056, 0.06), M.boots));
      setLimb(shaft, v3(a.x, 0.04, a.z), v3(a.x, 0.22, a.z));
      const foot = add(B, new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.11, 6, 12), M.boots));
      foot.rotation.x = Math.PI / 2;
      foot.scale.set(1, 1, 0.75);
      foot.position.set(a.x, 0.04, a.z + 0.055);
    });

    // Pelvis and jacket.
    const pelvis = add(B, new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), M.pants));
    pelvis.scale.set(0.16, 0.09, 0.11);
    pelvis.position.y = 0.92;

    this.chest = new THREE.Group();
    B.add(this.chest);
    const prof = [
      [0.0, 0.88], [0.168, 0.88], [0.182, 0.95], [0.168, 1.04], [0.172, 1.14], [0.198, 1.26],
      [0.215, 1.35], [0.205, 1.42], [0.15, 1.475], [0.07, 1.505], [0.0, 1.51],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const torsoG = new THREE.LatheGeometry(prof, 28);
    torsoG.scale(1, 1, 0.64);
    add(this.chest, new THREE.Mesh(torsoG, M.jacket));
    // Jacket hem flaring a little over the hips.
    const hemG = new THREE.CylinderGeometry(0.17, 0.2, 0.12, 28, 1, true);
    hemG.scale(1, 1, 0.66);
    const hem = add(this.chest, new THREE.Mesh(hemG, M.jacket));
    hem.position.y = 0.86;
    hem.material.side = THREE.DoubleSide;
    // Belt with a small buckle.
    const beltG = new THREE.TorusGeometry(0.172, 0.016, 8, 32);
    beltG.rotateX(Math.PI / 2);
    beltG.scale(1, 1, 0.65);
    add(this.chest, new THREE.Mesh(beltG, M.leather)).position.y = 0.97;
    add(this.chest, new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 0.012), M.trim)).position.set(0, 0.97, 0.115);
    // Collar trim.
    const collarG = new THREE.TorusGeometry(0.085, 0.014, 8, 26);
    collarG.rotateX(Math.PI / 2);
    collarG.scale(1, 1, 0.8);
    add(this.chest, new THREE.Mesh(collarG, M.trim)).position.y = 1.475;
    // Front zip line and chest emblem (a tiny target).
    add(this.chest, new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.5, 0.006), M.trim)).position.set(0.015, 1.2, 0.128);
    const emblem = add(this.chest, new THREE.Mesh(new THREE.RingGeometry(0.014, 0.024, 20), M.trim));
    emblem.position.set(-0.085, 1.31, 0.132);
    emblem.rotation.y = -0.25;
    add(this.chest, new THREE.Mesh(new THREE.CircleGeometry(0.007, 12), M.trim)).position.set(-0.085, 1.31, 0.134);
    // Quiver strap across the chest.
    const strap = add(this.chest, new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.62, 0.012), M.leather));
    strap.position.set(-0.02, 1.2, 0.124);
    strap.rotation.z = -0.62;

    // Quiver on the back, its mouth over the right shoulder.
    const quiver = new THREE.Group();
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.46, 14), M.leather);
    quiver.add(tube);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.009, 6, 18), M.trim);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.23;
    quiver.add(rim);
    this.quiverFletch = [];
    for (let i = 0; i < 4; i++) {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 6), M.limbs);
      shaft.position.set(Math.cos(i * 1.7) * 0.022, 0.3, Math.sin(i * 1.7) * 0.022);
      quiver.add(shaft);
      const vane = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.06), M.accent);
      vane.material.side = THREE.DoubleSide;
      vane.position.set(shaft.position.x, 0.36, shaft.position.z);
      vane.rotation.y = i * 0.8;
      quiver.add(vane);
    }
    quiver.position.set(-0.08, 1.22, -0.15);
    quiver.rotation.set(-0.12, 0, 0.5);
    B.add(quiver);
    this.quiver = quiver;

    // Neck and head.
    setLimb(add(B, new THREE.Mesh(limbGeometry(0.058, 0.052), M.skin)), v3(0, 1.46, 0), v3(0, 1.6, 0.01));
    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 1.56, 0.005);
    this.headPivot.rotation.order = 'YXZ';
    B.add(this.headPivot);
    this.head = new THREE.Group();
    this.head.position.set(0, 0.16, 0.015);
    this.headPivot.add(this.head);
    this.buildHead();

    // Shoulder points in body space.
    this.SL = v3(0.2, 1.41, 0);
    this.SR = v3(-0.2, 1.41, 0);

    /* ----------------------------------------------------------- arms */
    const G = this.group;
    this.arm = {
      L: {
        delt: add(G, new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 10), M.jacket)),
        upper: add(G, new THREE.Mesh(limbGeometry(0.056, 0.046), M.jacket)),
        elbow: add(G, new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), M.jacket)),
        fore: add(G, new THREE.Mesh(limbGeometry(0.044, 0.036), M.jacket)),
        guard: add(G, new THREE.Mesh(limbGeometry(0.05, 0.042), M.leather)),
        hand: add(G, new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), M.skin)),
      },
      R: {
        delt: add(G, new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 10), M.jacket)),
        upper: add(G, new THREE.Mesh(limbGeometry(0.056, 0.046), M.jacket)),
        elbow: add(G, new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), M.jacket)),
        fore: add(G, new THREE.Mesh(limbGeometry(0.044, 0.036), M.jacket)),
        hand: add(G, new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), M.leather)),
      },
    };
    this.arm.L.hand.scale.set(0.045, 0.05, 0.042);
    this.arm.R.hand.scale.set(0.042, 0.046, 0.04);

    this.buildBow();
    this.arrow = buildArrowMesh(this);
    this.arrow.visible = false;
    G.add(this.arrow);

    // Scratch state.
    this.t = { slr: v3(), srr: v3(), elbow: v3(), end: v3(), grip: v3(), wrist: v3(), hand: v3(), a: v3(), b: v3(), dir: v3(), p0: v3() };
    this.handR = v3();
    this.handRInit = false;
    this.nockWorld = v3(); // character space
    this.aimDir = v3(1, 0, 0);
    this.gripPos = v3();
  }

  buildHead() {
    const M = this.mats;
    const H = this.head;
    const add = (mesh) => (H.add(mesh), mesh);
    const skull = add(new THREE.Mesh(new THREE.SphereGeometry(1, 30, 22), M.skin));
    skull.scale.set(0.148, 0.168, 0.152);
    const jaw = add(new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), M.skin));
    jaw.scale.set(0.108, 0.085, 0.1);
    jaw.position.set(0, -0.075, 0.04);
    const nose = add(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), M.skin));
    nose.scale.set(0.02, 0.026, 0.024);
    nose.position.set(0, -0.022, 0.152);
    [-1, 1].forEach((s) => {
      const ear = add(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), M.skin));
      ear.scale.set(0.022, 0.04, 0.026);
      ear.position.set(0.146 * s, -0.005, 0.0);
    });
    // Short hair: a cap over the top and back, with a soft fringe.
    const hairG = new THREE.SphereGeometry(1, 30, 18, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const hair = add(new THREE.Mesh(hairG, M.hair));
    hair.scale.set(0.156, 0.176, 0.162);
    hair.position.set(0, 0.012, -0.008);
    hair.rotation.x = -0.32;
    const fringe = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.15, 4, 10), M.hair));
    fringe.rotation.z = Math.PI / 2 + 0.12;
    fringe.scale.set(1, 1, 0.7);
    fringe.position.set(0.01, 0.118, 0.098);

    // Eyes: sclera, iris, pupil and a catch-light; the iris group moves to look.
    this.eyes = [-1, 1].map((s) => {
      const eye = new THREE.Group();
      eye.position.set(0.054 * s, 0.018, 0.128);
      H.add(eye);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.034, 18, 14), M.eyeWhite);
      white.scale.set(1, 1.08, 0.6);
      eye.add(white);
      const iris = new THREE.Group();
      iris.position.z = 0.0212;
      eye.add(iris);
      iris.add(new THREE.Mesh(new THREE.CircleGeometry(0.019, 22), M.iris));
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.0095, 18), M.pupil);
      pupil.position.z = 0.0004;
      iris.add(pupil);
      const shine = new THREE.Mesh(new THREE.CircleGeometry(0.0048, 10), M.shine);
      shine.position.set(0.006, 0.007, 0.0008);
      iris.add(shine);
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0075, 0.042, 3, 8), M.hair);
      brow.rotation.z = Math.PI / 2;
      brow.position.set(0.054 * s, 0.072, 0.142);
      H.add(brow);
      return { eye, iris, brow, s };
    });

    // A gentle smile.
    const arc = Math.PI * 0.62;
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0055, 6, 18, arc), M.mouth);
    mouth.rotation.z = -Math.PI / 2 - arc / 2;
    mouth.position.set(0, -0.058, 0.142);
    H.add(mouth);
    this.mouth = mouth;
  }

  buildBow() {
    const M = this.mats;
    this.bow = new THREE.Group();
    this.group.add(this.bow);
    const riser = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.34, 0.03), M.riser);
    this.bow.add(riser);
    const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.06, 4, 10), M.leather);
    grip.position.set(-0.01, -0.01, 0);
    this.bow.add(grip);
    // Glowing accents at the limb pockets.
    [-1, 1].forEach((s) => {
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.03, 0.034), M.accent);
      pocket.position.set(0, 0.155 * s, 0);
      this.bow.add(pocket);
    });
    // Stabiliser.
    const stab = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.2, 8), M.limbs);
    stab.rotation.z = -Math.PI / 2;
    stab.position.set(0.11, -0.09, 0);
    this.bow.add(stab);
    const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.04, 10), M.accent);
    weight.rotation.z = -Math.PI / 2;
    weight.position.set(0.22, -0.09, 0);
    this.bow.add(weight);

    // Limbs: precomputed shapes for a range of draw weights.
    this.limbLevels = [];
    const mk = (pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 22, 0.0125, 7, false);
    for (let i = 0; i <= 10; i++) {
      const d = i / 10;
      this.limbLevels.push({ top: mk(limbPoints(1, d)), bot: mk(limbPoints(-1, d)) });
    }
    this.limbTop = new THREE.Mesh(this.limbLevels[0].top, M.limbs);
    this.limbBot = new THREE.Mesh(this.limbLevels[0].bot, M.limbs);
    this.bow.add(this.limbTop, this.limbBot);
    this.tipCaps = [-1, 1].map(() => {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), M.accent);
      this.bow.add(c);
      return c;
    });

    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    this.stringMat = new THREE.LineBasicMaterial({ color: 0xd6f4ff, transparent: true, opacity: 0.95 });
    this.painters.push({ mat: this.stringMat, prop: 'color', key: 'string' });
    this.string = new THREE.Line(sg, this.stringMat);
    this.string.frustumCulled = false;
    this.bow.add(this.string);
  }

  /** Tip of a limb at a given draw (bow space). */
  static tip(sign, draw) {
    const p = limbPoints(sign, draw);
    return p[p.length - 1];
  }

  setLimbs(draw) {
    const i = Math.round(clamp01(draw) * 10);
    if (i === this.limbIndex) return;
    this.limbIndex = i;
    this.limbTop.geometry = this.limbLevels[i].top;
    this.limbBot.geometry = this.limbLevels[i].bot;
    this.tipTop = ArcherCharacter.tip(1, i / 10);
    this.tipBot = ArcherCharacter.tip(-1, i / 10);
    this.tipCaps[0].position.copy(this.tipTop);
    this.tipCaps[1].position.copy(this.tipBot);
  }

  /**
   * Pose everything for this frame.
   * s = {
   *   time, dt, aim (rad), raise 0..1, reach 0..1 (hand to quiver), nock 0..1 (hand to string),
   *   draw 0..1, rel (seconds since release or -1), arrow: 'none'|'hand'|'bow',
   *   bodyYaw, bodyRoll, bob, headYaw, headPitch, headRoll, look {x,y} (-1..1 eye offsets),
   *   blink 0..1, brow (-1 focus .. 1 surprised), smile 0..1, tremor
   * }
   */
  pose(s) {
    const T = this.t;
    const breath = Math.sin(s.time * 1.7);

    // Body, chest and head.
    this.body.rotation.set(0, s.bodyYaw, s.bodyRoll);
    this.body.position.y = s.bob;
    this.body.updateMatrix();
    this.chest.scale.set(1 + breath * 0.008, 1 + breath * 0.006, 1 + breath * 0.012);
    this.headPivot.rotation.set(s.headPitch, s.headYaw - s.bodyYaw, s.headRoll - s.bodyRoll * 0.6);

    // Eyes: pupils lead, blink closes the lids.
    const lid = 1 - 0.93 * s.blink;
    this.eyes.forEach((e) => {
      e.eye.scale.set(1, lid, 1);
      e.iris.position.x = s.look.x * 0.0115;
      e.iris.position.y = s.look.y * 0.0085;
      e.brow.position.y = 0.072 + s.brow * 0.012;
      e.brow.rotation.z = Math.PI / 2 + e.s * (s.brow < 0 ? s.brow * 0.25 : s.brow * -0.12);
    });
    this.mouth.scale.set(1 + s.smile * 0.25, 1 + s.smile * 0.6, 1);

    // Shoulders in character space.
    const slr = T.slr.copy(this.SL).applyMatrix4(this.body.matrix);
    const srr = T.srr.copy(this.SR).applyMatrix4(this.body.matrix);

    // Aim line: passes chin height in front of the chest, along the aim angle.
    const er = easeInOut(clamp01(s.raise));
    const aim = s.aim + s.tremor;
    const dir = T.dir.set(Math.cos(aim), Math.sin(aim), 0);
    const p0 = T.p0.copy(slr).add(srr).multiplyScalar(0.5);
    p0.y += 0.13;
    p0.z += 0.07;
    const w = T.a.subVectors(p0, slr);
    const b = w.dot(dir);
    const c = w.lengthSq() - REACH * REACH;
    const disc = b * b - c;
    const sAlong = disc > 0 ? -b + Math.sqrt(disc) : -b;
    const gripAim = T.b.copy(p0).addScaledVector(dir, sAlong);
    if (s.rel > 0) gripAim.y -= 0.04 * easeOut(clamp01(s.rel / 0.4)); // follow-through
    const idleSway = Math.sin(s.time * 0.9) * 0.012;
    const gripIdle = v3(slr.x + 0.06, slr.y - 0.47 + idleSway * 0.4, slr.z + 0.07);
    const grip = T.grip.copy(gripIdle).lerp(gripAim, er);
    const bowRot = lerpAngle(0.06 + idleSway, aim - (s.rel > 0 ? 0.2 * easeOut(clamp01(s.rel / 0.6)) : 0), er);
    this.gripPos.copy(grip);

    // Bow arm.
    const L = this.arm.L;
    const bowDir = v3(Math.cos(bowRot), Math.sin(bowRot), 0);
    const wrist = T.wrist.copy(grip).addScaledVector(bowDir, -0.035);
    solveIK(slr, wrist, ARM_UPPER, ARM_FORE, v3(-0.2, -1, -0.6), T.elbow, T.end);
    L.delt.position.copy(slr);
    setLimb(L.upper, slr, T.elbow);
    L.elbow.position.copy(T.elbow);
    setLimb(L.fore, T.elbow, T.end);
    setLimb(L.guard, v3().copy(T.elbow).lerp(T.end, 0.3), v3().copy(T.elbow).lerp(T.end, 0.85));
    L.hand.position.copy(grip).addScaledVector(bowDir, -0.01);

    // Bow and string.
    this.bow.position.copy(grip);
    this.bow.rotation.set(0, 0, bowRot);
    const drawE = easeInOut(clamp01(s.draw));
    let limbDraw = drawE;
    let nockX;
    const braceX = ArcherCharacter.tip(1, 0).x;
    if (s.rel > 0) {
      const snap = clamp01(s.rel / 0.04);
      limbDraw = 1 - snap;
      this.setLimbs(limbDraw);
      nockX = snap < 1 ? lerp(-DRAW_LEN, this.tipTop.x, snap * snap) : this.tipTop.x + 0.03 * Math.exp(-s.rel * 10) * Math.sin((s.rel - 0.04) * 80);
    } else {
      this.setLimbs(limbDraw);
      nockX = lerp(braceX, -DRAW_LEN, drawE);
    }
    const sp = this.string.geometry.attributes.position;
    sp.setXYZ(0, this.tipTop.x, this.tipTop.y, 0);
    sp.setXYZ(1, nockX, 0, 0);
    sp.setXYZ(2, this.tipBot.x, this.tipBot.y, 0);
    sp.needsUpdate = true;
    const cosR = Math.cos(bowRot);
    const sinR = Math.sin(bowRot);
    const nock = this.nockWorld.set(grip.x + nockX * cosR, grip.y + nockX * sinR, grip.z);
    this.aimDir.copy(bowDir);

    // Draw hand: idle at the side, to the quiver, to the string, back to the anchor.
    const R = this.arm.R;
    const handIdle = v3(srr.x - 0.05, srr.y - 0.46 + Math.sin(s.time * 0.9 + 1) * 0.008, srr.z + 0.06);
    const quiverMouth = v3(srr.x + 0.03, srr.y + 0.2, srr.z - 0.13);
    let target;
    if (s.rel > 0) {
      const k = easeOut(clamp01(s.rel / 0.16));
      const anchor = v3(grip.x - DRAW_LEN * cosR, grip.y - DRAW_LEN * sinR, grip.z);
      target = anchor.addScaledVector(bowDir, -0.1 * k);
      target.y -= 0.015 * k;
      target.lerp(handIdle, clamp01(1 - s.raise) * 1.0);
    } else if (s.nock > 0) {
      const k = easeInOut(clamp01(s.nock));
      target = v3().copy(quiverMouth).lerp(nock, k);
      if (k > 0.98) target.copy(nock);
    } else if (s.reach > 0) {
      target = v3().copy(handIdle).lerp(quiverMouth, easeInOut(clamp01(s.reach)));
    } else {
      target = handIdle;
    }
    if (!this.handRInit) {
      this.handR.copy(target);
      this.handRInit = true;
    }
    // On the string the hand is exact; elsewhere it moves with a little follow-through.
    if (s.nock >= 1 && s.rel <= 0) this.handR.copy(nock);
    else this.handR.lerp(target, 1 - Math.exp(-28 * s.dt));
    const hand = this.handR;
    const pole = v3(-0.3, -0.7, -0.8).lerp(v3(-Math.cos(aim) * 0.4, 0.5, -1), smooth(clamp01(s.nock * 0.6 + s.draw))).normalize();
    const wristR = T.hand.copy(hand).add(v3(-0.03 * cosR, -0.03 * sinR - 0.01, -0.02));
    solveIK(srr, wristR, ARM_UPPER, ARM_FORE, pole, T.elbow, T.end);
    R.delt.position.copy(srr);
    setLimb(R.upper, srr, T.elbow);
    R.elbow.position.copy(T.elbow);
    setLimb(R.fore, T.elbow, T.end);
    R.hand.position.copy(hand);

    // Arrow: in the hand, then on the string.
    const A = this.arrow;
    if (s.arrow === 'none') {
      A.visible = false;
    } else {
      A.visible = true;
      if (s.arrow === 'bow' && s.nock >= 1) {
        A.position.copy(nock);
        A.rotation.set(0, 0, bowRot);
      } else {
        // Held by the nock, pointing from the hand toward the bow rest.
        A.position.copy(hand);
        const toBow = v3().subVectors(grip, hand);
        const ang = Math.atan2(toBow.y, toBow.x);
        const held = lerpAngle(Math.PI * 0.42, ang, easeInOut(clamp01(s.nock)));
        A.rotation.set(0, 0, held);
      }
      A.scale.setScalar(clamp01(0.4 + s.nock * 2 + (s.arrow === 'bow' ? 1 : 0)));
    }
  }
}

/* ------------------------------------------------------------------ arrow */

/**
 * Arrow mesh, nock at the origin, pointing along +X.
 * Shared by the arrow on the bow and the flying projectiles.
 */
export function buildArrowMesh(owner, mats) {
  const g = new THREE.Group();
  const shaftMat = mats?.shaft || makePainted(owner, 'shaft', { roughness: 0.45, metalness: 0.2 });
  const pointMat = mats?.point || makePainted(owner, 'point', { roughness: 0.2, metalness: 0.95 });
  const fletchMat = mats?.fletch || makePainted(owner, 'fletch', { roughness: 0.5, emissiveKey: 'fletch', intensity: 0.35, side: THREE.DoubleSide });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, ARROW_LEN - 0.055, 8), shaftMat);
  shaft.rotation.z = -Math.PI / 2;
  shaft.position.x = (ARROW_LEN - 0.055) / 2;
  g.add(shaft);
  const point = new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.06, 10), pointMat);
  point.rotation.z = -Math.PI / 2;
  point.position.x = ARROW_LEN - 0.03;
  g.add(point);
  const nock = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.025, 8), fletchMat);
  nock.rotation.z = -Math.PI / 2;
  nock.position.x = 0.012;
  g.add(nock);
  const vane = new THREE.Shape();
  vane.moveTo(0, 0);
  vane.lineTo(0.13, 0);
  vane.quadraticCurveTo(0.05, 0.03, 0.0, 0.034);
  vane.lineTo(0, 0);
  const vg = new THREE.ShapeGeometry(vane);
  for (let i = 0; i < 3; i++) {
    const v = new THREE.Mesh(vg, fletchMat);
    v.position.x = 0.03;
    v.rotation.x = (i * Math.PI * 2) / 3 + Math.PI / 2;
    g.add(v);
  }
  g.userData.mats = { shaft: shaftMat, point: pointMat, fletch: fletchMat };
  return g;
}

function makePainted(owner, key, o) {
  const mat = new THREE.MeshStandardMaterial({ roughness: o.roughness, metalness: o.metalness ?? 0, side: o.side ?? THREE.FrontSide });
  owner.painters.push({ mat, prop: 'color', key });
  if (o.emissiveKey) {
    mat.emissiveIntensity = o.intensity ?? 1;
    owner.painters.push({ mat, prop: 'emissive', key: o.emissiveKey });
  }
  return mat;
}

export { UP, clamp };
