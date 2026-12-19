/**
 * ArrowProjectile: one arrow in flight, in screen-pixel world space.
 *
 * The path is a quadratic Bezier from the arrow tip at release (p0) to the
 * exact clicked point (p1). Its control point lies on the bow's aim line, so the
 * arrow leaves the bow along the line it was aimed on and lands with its tip on
 * the target. Speed ramps up in the first few hundredths of a second (the string
 * accelerating it), then stays nearly constant.
 */
import * as THREE from 'three';
import { v3, clamp01, easeOut } from './math';
import { ARROW_LEN, buildArrowMesh } from './archerCharacter';

const TRAIL_POINTS = 26;

export class ArrowProjectile {
  constructor(scene, owner, palette) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.renderOrder = 5;
    this.arrow = buildArrowMesh(owner);
    this.group.add(this.arrow);

    // Speed ghost behind the arrow (a stretched, fading sheet).
    const gg = new THREE.PlaneGeometry(1, 1);
    gg.translate(-0.5, 0, 0);
    const ga = new Float32Array(16);
    [0, 0, 0, 0, 1, 1, 1, 0.55, 0, 0, 0, 0, 1, 1, 1, 0.55].forEach((x, i) => (ga[i] = x));
    gg.setAttribute('color', new THREE.BufferAttribute(ga, 4));
    this.ghostMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, opacity: 0.6 });
    this.ghost = new THREE.Mesh(gg, this.ghostMat);
    this.group.add(this.ghost);

    // Light trail: a tapering ribbon through recent tip positions.
    const tg = new THREE.BufferGeometry();
    this.trailPos = new Float32Array(TRAIL_POINTS * 2 * 3);
    this.trailCol = new Float32Array(TRAIL_POINTS * 2 * 4);
    tg.setAttribute('position', new THREE.BufferAttribute(this.trailPos, 3));
    tg.setAttribute('color', new THREE.BufferAttribute(this.trailCol, 4));
    const idx = [];
    for (let i = 0; i < TRAIL_POINTS - 1; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    tg.setIndex(idx);
    this.trailMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.trail = new THREE.Mesh(tg, this.trailMat);
    this.trail.frustumCulled = false;
    this.trail.renderOrder = 4;
    scene.add(this.trail);
    scene.add(this.group);

    this.history = [];
    this.p0 = v3();
    this.c = v3();
    this.p1 = v3();
    this.tmp = v3();
    this.tan = v3();
    this.active = false;
    this.setPalette(palette);
    this.group.visible = false;
    this.trail.visible = false;
  }

  setPalette(p) {
    this.palette = p;
    const blend = p.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
    this.trailMat.blending = blend;
    this.ghostMat.blending = blend;
    this.ghostMat.color.set(p.trail[1]);
    this.trailMat.needsUpdate = true;
    this.ghostMat.needsUpdate = true;
    this.cA = new THREE.Color(p.trail[0]);
    this.cB = new THREE.Color(p.trail[1]);
  }

  /**
   * @param {THREE.Vector3} tip   arrow tip at release (world px)
   * @param {THREE.Vector3} dir   unit aim direction at release
   * @param {THREE.Vector3} target exact point the tip must reach (world px)
   * @param {number} scale        px per character unit
   * @returns {number} flight time in seconds
   */
  launch(tip, dir, target, scale) {
    this.scale = scale;
    this.p0.copy(tip);
    this.p1.copy(target);
    const dist = Math.max(1, this.p0.distanceTo(this.p1));
    this.c.copy(this.p0).addScaledVector(dir, dist * 0.45);
    this.duration = Math.min(0.62, Math.max(0.16, dist / 1700));
    this.t = 0;
    this.stuck = -1;
    this.active = true;
    this.history.length = 0;
    this.group.visible = true;
    this.trail.visible = true;
    this.group.scale.setScalar(scale);
    this.arrow.rotation.set(0, 0, 0);
    this.place(0, 0);
    return this.duration;
  }

  /** Normalised distance along the path for normalised time u (string ramp-up). */
  static progress(u) {
    const tau = 0.06;
    const f = (x) => x - tau * (1 - Math.exp(-x / tau));
    return f(u) / f(1);
  }

  point(u, out) {
    const a = 1 - u;
    return out.set(0, 0, 0).addScaledVector(this.p0, a * a).addScaledVector(this.c, 2 * a * u).addScaledVector(this.p1, u * u);
  }

  tangent(u, out) {
    return out
      .subVectors(this.c, this.p0)
      .multiplyScalar(2 * (1 - u))
      .addScaledVector(this.tmp.subVectors(this.p1, this.c), 2 * u)
      .normalize();
  }

  place(u, speed) {
    const tip = this.point(u, v3());
    const tan = this.tangent(Math.min(u, 0.999), this.tan);
    const ang = Math.atan2(tan.y, tan.x);
    // Group origin sits at the nock; the tip is ARROW_LEN ahead.
    this.group.position.copy(tip).addScaledVector(tan, -ARROW_LEN * this.scale);
    this.group.rotation.set(0, 0, ang);
    const len = Math.min(110, speed * 0.028);
    this.ghost.scale.set(len / this.scale, 0.018, 1);
    this.ghost.position.set(0.02, 0, -0.01);
    this.ghost.visible = len > 4;
    this.history.unshift(tip);
    if (this.history.length > TRAIL_POINTS) this.history.pop();
    return tip;
  }

  /** Returns 'flying', 'hit' (this frame) or 'done'. */
  update(dt) {
    if (!this.active) return 'done';
    let result = 'flying';
    if (this.stuck < 0) {
      this.t += dt;
      const u = clamp01(this.t / this.duration);
      const s = ArrowProjectile.progress(u);
      const dist = this.p0.distanceTo(this.p1);
      this.place(s, dist / this.duration);
      if (u >= 1) {
        this.stuck = 0;
        result = 'hit';
      }
    } else {
      // Stuck in the target: a damped quiver, then fade out.
      this.stuck += dt;
      const k = this.stuck;
      const wobble = 0.09 * Math.exp(-k * 9) * Math.sin(k * 55);
      const tan = this.tangent(0.999, this.tan);
      const ang = Math.atan2(tan.y, tan.x) + wobble;
      const tipPos = this.p1;
      // Sink the tip a few pixels into the target.
      const sink = 3 * easeOut(clamp01(k / 0.05));
      this.group.rotation.set(0, 0, ang);
      this.group.position.set(tipPos.x - Math.cos(ang) * (ARROW_LEN * this.scale - sink), tipPos.y - Math.sin(ang) * (ARROW_LEN * this.scale - sink), tipPos.z);
      this.ghost.visible = false;
      // The trail drains into the impact.
      if (this.history.length > 1) this.history.pop();
      if (this.history.length > 1) this.history.pop();
      const fade = 1 - clamp01((k - 0.55) / 0.35);
      this.setOpacity(fade);
      if (k > 0.9) {
        this.active = false;
        this.group.visible = false;
        this.trail.visible = false;
        this.setOpacity(1);
        return 'done';
      }
    }
    this.updateTrail();
    return result;
  }

  setOpacity(o) {
    const mats = this.arrow.userData.mats;
    Object.values(mats).forEach((m) => {
      m.transparent = o < 1;
      m.opacity = o;
    });
  }

  updateTrail() {
    const H = this.history;
    const n = H.length;
    const P = this.trailPos;
    const C = this.trailCol;
    const width = 2.6;
    const strong = this.palette.additive ? 0.9 : 0.75;
    const col = new THREE.Color();
    for (let i = 0; i < TRAIL_POINTS; i++) {
      const p = H[Math.min(i, n - 1)] || this.p0;
      const q = H[Math.min(i + 1, n - 1)] || p;
      let tx = p.x - q.x;
      let ty = p.y - q.y;
      const l = Math.hypot(tx, ty) || 1;
      tx /= l;
      ty /= l;
      const f = n > 1 ? 1 - Math.min(i, n - 1) / (TRAIL_POINTS - 1) : 0;
      const w = width * Math.pow(f, 0.7);
      const a = strong * Math.pow(f, 1.6);
      col.copy(this.cA).lerp(this.cB, f);
      for (let s = 0; s < 2; s++) {
        const j = i * 2 + s;
        const sign = s ? 1 : -1;
        P[j * 3] = p.x - ty * w * sign;
        P[j * 3 + 1] = p.y + tx * w * sign;
        P[j * 3 + 2] = p.z - 1;
        C[j * 4] = col.r;
        C[j * 4 + 1] = col.g;
        C[j * 4 + 2] = col.b;
        C[j * 4 + 3] = a;
      }
    }
    this.trail.geometry.attributes.position.needsUpdate = true;
    this.trail.geometry.attributes.color.needsUpdate = true;
  }
}
