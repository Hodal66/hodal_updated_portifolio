/**
 * ArrowImpact: the small effect where an arrow lands. Three thin rings
 * ripple out, a soft flash blooms and a few sparks fly. It stays small (about
 * 30 px) and fades in well under a second so it never hides content.
 */
import * as THREE from 'three';
import { clamp01, easeOut, radialTexture } from './math';

const SPARKS = 9;
let flashTex = null;

export class ArrowImpact {
  constructor(scene, palette) {
    this.group = new THREE.Group();
    this.group.renderOrder = 6;
    this.group.visible = false;
    scene.add(this.group);
    flashTex = flashTex || radialTexture([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]);

    const ringG = new THREE.RingGeometry(0.86, 1, 48);
    this.rings = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
      this.group.add(m);
      return m;
    });
    this.flash = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: flashTex, transparent: true, depthWrite: false }));
    this.group.add(this.flash);
    const sparkG = new THREE.PlaneGeometry(1, 1);
    sparkG.translate(0.5, 0, 0);
    this.sparks = Array.from({ length: SPARKS }, () => {
      const m = new THREE.Mesh(sparkG, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
      this.group.add(m);
      return { m, a: 0, v: 0 };
    });
    this.active = false;
    this.setPalette(palette);
  }

  setPalette(p) {
    const blend = p.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
    this.rings.forEach((r, i) => {
      r.material.color.set(p.rings[i]);
      r.material.blending = blend;
      r.material.needsUpdate = true;
    });
    this.flash.material.color.set(p.additive ? p.flash : p.rings[0]);
    this.flash.material.blending = blend;
    this.flash.material.needsUpdate = true;
    this.sparks.forEach((s, i) => {
      s.m.material.color.set(p.trail[i % 2]);
      s.m.material.blending = blend;
      s.m.material.needsUpdate = true;
    });
    this.light = !p.additive;
  }

  /** Start at a world-pixel point; `dir` is the arrow's arrival angle. */
  fire(point, angle) {
    this.group.position.set(point.x, point.y, point.z + 2);
    this.t = 0;
    this.active = true;
    this.group.visible = true;
    this.sparks.forEach((s) => {
      // Sparks fan back toward the archer, away from the arrow's travel.
      s.a = angle + Math.PI + (Math.random() - 0.5) * 2.4;
      s.v = 40 + Math.random() * 70;
      s.m.rotation.z = s.a;
    });
  }

  update(dt) {
    if (!this.active) return;
    this.t += dt;
    const t = this.t;
    const strength = this.light ? 0.85 : 1;
    this.rings.forEach((r, i) => {
      const k = clamp01((t - i * 0.07) / 0.55);
      const rad = 3 + (14 + i * 7) * easeOut(k);
      r.scale.setScalar(rad);
      r.material.opacity = k > 0 ? (1 - k) * strength : 0;
    });
    const fk = clamp01(t / 0.32);
    this.flash.scale.setScalar(26 * (0.4 + 0.6 * easeOut(fk)));
    this.flash.material.opacity = (1 - fk) * (this.light ? 0.35 : 0.9);
    this.sparks.forEach((s) => {
      const k = clamp01(t / 0.38);
      const d = s.v * easeOut(k) * 0.32;
      s.m.position.set(Math.cos(s.a) * d, Math.sin(s.a) * d, 1);
      s.m.scale.set(7 * (1 - k) + 1, 1.3, 1);
      s.m.material.opacity = (1 - k) * strength;
    });
    if (t > 0.75) {
      this.active = false;
      this.group.visible = false;
    }
  }
}
