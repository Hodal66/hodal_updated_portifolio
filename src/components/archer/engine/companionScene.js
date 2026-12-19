/**
 * The interactive archer companion: renderer, camera, attention, the shot
 * sequence and the arrows. Loaded lazily by ArcherCompanion.jsx.
 *
 * World space is CSS pixels with the origin at the bottom-left of the viewport
 * (an orthographic camera spans exactly the window). A click is turned into a
 * world point with a Raycaster against the z = 0 plane, so the arrow lands on
 * the pixel that was clicked whatever the window size or pixel ratio.
 *
 * Shot sequence (seconds, normal pace; a queued follow-up shot runs faster):
 *   focus 0.07  eyes snap to the target, head starts to turn
 *   raise 0.20  bow comes up, draw hand reaches over the shoulder to the quiver
 *   nock  0.14  arrow brought to the string
 *   draw  0.26  string pulled to the anchor under the chin
 *   hold  0.07  aim settles
 *   release     arrow leaves the bow (release sound on this exact frame)
 *   follow 0.22 follow-through, then the next queued shot or lower the bow
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArcherCharacter, ARROW_LEN } from './archerCharacter';
import { ArrowProjectile } from './arrowProjectile';
import { ArrowImpact } from './arrowImpact';
import { CursorTracking } from './cursorTracking';
import { COMPANION_THEMES } from './themes';
import { v3, clamp, clamp01, damp, dampAngle, lerp, radialTexture } from './math';

const PHASE = { focus: 0.07, raise: 0.2, reload: 0.12, nock: 0.14, draw: 0.26, hold: 0.07, follow: 0.22, lower: 0.45 };
const MAX_ARROWS = 6;
const MAX_QUEUE = 3;

export function createCompanion(canvas, opts = {}) {
  const sound = opts.sound;
  const shouldIgnore = opts.shouldIgnore || (() => false);
  let reducedMotion = !!opts.reducedMotion;
  let paused = !!opts.paused;

  /* -------------------------------------------------------- renderer */
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power', premultipliedAlpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -2000, 2000);
  camera.position.set(0, 0, 1000);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xffffff, 0x223344, 1);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(-400, 700, 900);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x22d3ee, 3);
  rim.position.set(700, 400, -800);
  scene.add(rim);

  /* ------------------------------------------------------- character */
  const archer = new ArcherCharacter();
  const root = archer.group;
  root.rotation.x = 0.14; // seen from slightly above
  scene.add(root);

  // Platform under the feet: target rings seen in perspective, and a soft shadow.
  const shadowTex = radialTexture([[0, 'rgba(0,0,0,0.9)'], [0.5, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0)']]);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, depthTest: false }));
  shadow.scale.set(1.05, 0.24, 1);
  shadow.position.set(0, 0.02, -0.3);
  shadow.renderOrder = -2;
  root.add(shadow);
  const platformMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, color: 0x22d3ee });
  const platform = new THREE.Group();
  [
    [0.44, 0.465],
    [0.3, 0.315],
    [0.15, 0.162],
  ].forEach(([a, b]) => platform.add(new THREE.Mesh(new THREE.RingGeometry(a, b, 72), platformMat)));
  platform.scale.set(1, 0.26, 1);
  platform.position.set(0, 0.015, -0.3);
  platform.renderOrder = -1;
  root.add(platform);

  /* ------------------------------------------------------------ theme */
  const colorCache = new Map();
  const col = (pal, k) => {
    const id = `${pal === COMPANION_THEMES.dark ? 'd' : 'l'}:${k}`;
    if (!colorCache.has(id)) colorCache.set(id, new THREE.Color(pal[k]));
    return colorCache.get(id);
  };
  let palette = COMPANION_THEMES[opts.theme === 'light' ? 'light' : 'dark'];
  let fromPal = palette;
  let themeK = 1;
  function paint(k) {
    const a = fromPal;
    const b = palette;
    archer.painters.forEach((p) => {
      if (p.prop === 'metalness') p.mat.metalness = lerp(a[p.key], b[p.key], k);
      else if (p.prop === 'emissive') {
        p.mat.emissive.lerpColors(col(a, p.key), col(b, p.key), k);
        if (p.intensityKey) p.mat.emissiveIntensity = lerp(a[p.intensityKey], b[p.intensityKey], k);
      } else p.mat.color.lerpColors(col(a, p.key), col(b, p.key), k);
    });
    hemi.color.lerpColors(col(a, 'hemiSky'), col(b, 'hemiSky'), k);
    hemi.groundColor.lerpColors(col(a, 'hemiGround'), col(b, 'hemiGround'), k);
    hemi.intensity = lerp(a.hemi, b.hemi, k);
    key.color.lerpColors(col(a, 'key'), col(b, 'key'), k);
    key.intensity = lerp(a.keyIntensity, b.keyIntensity, k);
    rim.color.lerpColors(col(a, 'rim'), col(b, 'rim'), k);
    rim.intensity = lerp(a.rimIntensity, b.rimIntensity, k);
    scene.environmentIntensity = lerp(a.env, b.env, k);
    platformMat.color.lerpColors(col(a, 'platform'), col(b, 'platform'), k);
    platformMat.opacity = lerp(a.platformOpacity, b.platformOpacity, k);
    shadow.material.opacity = lerp(a.shadowOpacity, b.shadowOpacity, k);
  }
  paint(1);

  /* --------------------------------------------------------- effects */
  const arrows = Array.from({ length: MAX_ARROWS }, () => new ArrowProjectile(scene, archer, palette));
  const impacts = Array.from({ length: MAX_ARROWS }, () => new ArrowImpact(scene, palette));
  paint(1); // also colours the projectile materials created above

  /* ----------------------------------------------------------- layout */
  let W = 1;
  let H = 1;
  let S = 60;
  const rect = { x: 0, y: 0, w: 1, h: 1 };
  const pokeRect = { x0: 0, x1: 0, y0: 0, y1: 0 };
  function layout() {
    W = Math.max(1, window.innerWidth);
    H = Math.max(1, window.innerHeight);
    const small = W < 640;
    const heightPx = small ? 86 : W < 1024 ? 104 : 122;
    S = heightPx / 2.05;
    const ax = (small ? 12 : 22) + 0.5 * S;
    const ay = small ? 12 : 18;
    root.position.set(ax, ay, 0);
    root.scale.setScalar(S);
    camera.left = 0;
    camera.right = W;
    camera.top = H;
    camera.bottom = 0;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H, false);
    rect.x = Math.max(0, ax - 1.0 * S);
    rect.y = Math.max(0, ay - 0.3 * S);
    rect.w = 3.1 * S;
    rect.h = 2.95 * S;
    pokeRect.x0 = ax - 0.45 * S;
    pokeRect.x1 = ax + 0.55 * S;
    pokeRect.y0 = H - (ay + 2.0 * S); // client space (top-left origin)
    pokeRect.y1 = H - ay;
    opts.onLayout?.({ left: ax, bottom: ay, scale: S, height: heightPx });
  }
  layout();

  /* ------------------------------------------------- screen <-> world */
  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const ndc = new THREE.Vector2();
  function screenToWorld(cx, cy, out = v3()) {
    ndc.set((cx / W) * 2 - 1, -(cy / H) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    if (!raycaster.ray.intersectPlane(plane, out)) out.set(cx, H - cy, 0);
    return out;
  }

  /* -------------------------------------------------------- attention */
  const tracker = new CursorTracking();
  const S0 = {
    time: 0,
    dt: 0,
    aim: 0.35,
    raise: 0,
    reach: 0,
    nock: 0,
    draw: 0,
    rel: -1,
    arrow: 'none',
    bodyYaw: 0,
    bodyRoll: 0,
    bob: 0,
    headYaw: 0,
    headPitch: 0,
    headRoll: 0,
    look: { x: 0, y: 0 },
    blink: 0,
    brow: 0,
    smile: 0.15,
    tremor: 0,
  };
  const st = S0;
  let nextBlink = 1.5;
  let blinkT = -1;
  let doubleBlink = false;
  let surpriseUntil = 0;
  let pokeT = -1;
  let happyUntil = 0;

  /* ------------------------------------------------------------ shots */
  let shot = null;
  const queue = [];
  const tmpA = v3();
  const tmpB = v3();
  const headWorld = v3();

  function aimAngleFor(target) {
    // From chin height in front of the chest, lifted slightly for a natural lob.
    tmpA.set(0, 1.55, 0.07);
    root.localToWorld(tmpA);
    const dx = target.x - tmpA.x;
    const dy = target.y - tmpA.y;
    const dist = Math.hypot(dx, dy);
    let phi = Math.atan2(dy, dx);
    const lob = Math.min(0.22, dist / 2800) * Math.sign(Math.cos(phi) || 1);
    phi += lob;
    return clamp(phi, -0.95, 1.5);
  }

  function startShot(target, fromRaised) {
    shot = { target, phase: fromRaised ? 'reload' : 'focus', t: 0, fast: fromRaised, aimT: aimAngleFor(target) };
    if (!fromRaised) st.rel = -1;
  }

  function requestShot(cx, cy) {
    if (reducedMotion || paused) return;
    const target = screenToWorld(cx, cy, v3());
    if (shot) {
      if (queue.length >= MAX_QUEUE) queue.shift();
      queue.push(target);
    } else startShot(target, false);
  }

  const pan = (x) => clamp((x / W) * 2 - 1, -0.7, 0.7);

  function release() {
    // Tip and direction of the arrow on the string, in world space.
    const nock = tmpA.copy(archer.nockWorld);
    const tipLocal = tmpB.copy(archer.nockWorld).addScaledVector(archer.aimDir, ARROW_LEN);
    root.localToWorld(nock);
    root.localToWorld(tipLocal);
    const dir = v3().subVectors(tipLocal, nock).normalize();
    const free = arrows.find((a) => !a.active) || arrows[0];
    free.setPalette(palette);
    const flight = free.launch(tipLocal, dir, shot.target, S);
    free.impact = impacts[arrows.indexOf(free)];
    sound?.play('release', { pan: pan(tipLocal.x) });
    sound?.play('whoosh', { dur: flight, pan: pan(tipLocal.x), panTo: pan(shot.target.x), delay: 0.01 });
    st.arrow = 'none';
    st.nock = 0;
    st.rel = 0.0001;
  }

  function updateShot(dt) {
    if (!shot) return;
    const sp = shot.fast ? 0.65 : 1;
    shot.t += dt;
    const p = shot.phase;
    const dur = PHASE[p] * (p === 'nock' || p === 'draw' || p === 'hold' || p === 'reload' ? sp : 1);
    const k = clamp01(shot.t / dur);
    shot.aimT = aimAngleFor(shot.target);

    if (p === 'focus') {
      st.brow = damp(st.brow, -0.5, 20, dt);
    } else if (p === 'raise') {
      if (shot.t <= dt) sound?.play('prepare', { pan: pan(root.position.x) });
      st.raise = Math.max(st.raise, k);
      st.reach = k;
    } else if (p === 'reload') {
      st.rel = -1;
      st.reach = 1;
      st.nock = 0;
      st.draw = 0;
    } else if (p === 'nock') {
      st.raise = 1;
      st.reach = 1;
      st.nock = k;
      st.arrow = k >= 1 ? 'bow' : 'hand';
    } else if (p === 'draw') {
      if (shot.t <= dt) sound?.play('draw', { dur: dur, pan: pan(root.position.x) });
      st.nock = 1;
      st.arrow = 'bow';
      st.rel = -1;
      st.draw = k;
    } else if (p === 'hold') {
      st.draw = 1;
      st.tremor = Math.sin(st.time * 37) * 0.004 * (1 - k);
    } else if (p === 'follow') {
      st.tremor = 0;
    } else if (p === 'lower') {
      st.raise = 1 - k;
      st.reach = 0;
    }

    if (k < 1) return;
    shot.t = 0;
    const order = ['focus', 'raise', 'nock', 'draw', 'hold'];
    if (p === 'reload') shot.phase = 'nock';
    else if (p === 'hold') {
      release();
      shot.phase = 'follow';
    } else if (p === 'follow') {
      st.draw = 0;
      if (queue.length) {
        const next = queue.shift();
        startShot(next, true);
      } else shot.phase = 'lower';
    } else if (p === 'lower') {
      shot = null;
      st.raise = 0;
      st.rel = -1;
      st.reach = 0;
    } else shot.phase = order[order.indexOf(p) + 1];
  }

  /* --------------------------------------------------------- per frame */
  function update(dt) {
    st.dt = dt;
    st.time += dt;
    const now = performance.now() / 1000;
    if (st.rel > 0) st.rel += dt;

    updateShot(dt);

    // Where to look.
    let lookWorld;
    let lambdaHead = 7;
    let mode;
    let still = 0;
    if (shot) {
      lookWorld = tmpA.copy(shot.target);
      lambdaHead = 13;
      mode = 'shot';
      st.aim = dampAngle(st.aim, shot.aimT, shot.phase === 'focus' ? 22 : 16, dt);
    } else if (pokeT >= 0) {
      lookWorld = tmpA.set(root.position.x, root.position.y + 1.7 * S, 10 * S);
      mode = 'viewer';
    } else {
      const att = tracker.attention(now);
      mode = att.mode;
      still = att.still;
      if (att.mode === 'viewer') lookWorld = tmpA.set(root.position.x + 0.02 * S, root.position.y + 1.72 * S, 12 * S);
      else {
        screenToWorld(att.x, att.y, tmpA);
        tmpA.z = 7 * S;
        lookWorld = tmpA;
      }
      if (att.mode !== 'cursor') lambdaHead = 4;
      if (tracker.speed > 2400 && now > surpriseUntil) surpriseUntil = now + 0.45;
    }

    // Angles in character space.
    headWorld.copy(lookWorld);
    root.worldToLocal(headWorld);
    const hx = headWorld.x - 0;
    const hy = headWorld.y - (1.74 + st.bob);
    const hz = headWorld.z - 0.03;
    const rawYaw = Math.atan2(hx, hz);
    const rawPitch = -Math.atan2(hy, Math.hypot(hx, hz));
    const yawT = clamp(rawYaw, -1.15, 1.15);
    const pitchT = clamp(rawPitch, -0.5, 0.42);
    const motionScale = reducedMotion ? 0.6 : 1;
    st.headYaw = dampAngle(st.headYaw, yawT * motionScale, lambdaHead, dt);
    st.headPitch = damp(st.headPitch, pitchT * motionScale, lambdaHead, dt);
    // Eyes lead: they cover what the head has not turned yet.
    const ex = clamp((clamp(rawYaw, -1.6, 1.6) - st.headYaw) / 0.42, -1, 1);
    const ey = clamp(-(clamp(rawPitch, -0.8, 0.8) - st.headPitch) / 0.32, -1, 1);
    st.look.x = damp(st.look.x, ex, 30, dt);
    st.look.y = damp(st.look.y, ey, 30, dt);

    // Upper body follows a little; leans into the shot.
    const er = clamp01(st.raise);
    const yawBody = shot ? 0.12 * Math.sign(Math.cos(st.aim)) : st.headYaw * 0.22;
    st.bodyYaw = damp(st.bodyYaw, yawBody, 3.5, dt);
    const lean = clamp((st.aim - 0.3) * 0.18, -0.12, 0.2) * er;
    const sway = reducedMotion ? 0 : Math.sin(st.time * 0.6) * 0.012 * (1 - er);
    st.bodyRoll = damp(st.bodyRoll, lean + sway, 5, dt);
    const tilt = mode === 'cursor' && !shot ? clamp((still - 1.2) * 0.06, 0, 0.07) : 0;
    st.headRoll = damp(st.headRoll, (reducedMotion ? 0 : Math.sin(st.time * 0.5) * 0.03) + tilt, 3, dt);

    // Expression.
    let browT = 0;
    if (shot && shot.phase !== 'follow' && shot.phase !== 'lower') browT = -0.6;
    if (now < surpriseUntil) browT = 0.8;
    if (pokeT >= 0) browT = 1;
    st.brow = damp(st.brow, browT, 10, dt);
    let smileT = 0.15;
    if (mode === 'viewer') smileT = 0.75;
    if (now < happyUntil) smileT = 0.65;
    st.smile = damp(st.smile, smileT, 6, dt);

    // Blinking.
    if (blinkT < 0 && st.time > nextBlink) {
      blinkT = 0;
      doubleBlink = Math.random() < 0.18;
    }
    if (blinkT >= 0) {
      blinkT += dt;
      const len = 0.13;
      st.blink = Math.sin(Math.PI * clamp01(blinkT / len));
      if (blinkT > len) {
        blinkT = -1;
        nextBlink = st.time + (doubleBlink ? 0.09 : 2 + Math.random() * 4);
        doubleBlink = false;
        st.blink = 0;
      }
    }

    // A little hop when the archer itself is clicked.
    if (pokeT >= 0) {
      pokeT += dt;
      st.bob = reducedMotion ? 0 : 0.05 * Math.sin(Math.PI * clamp01(pokeT / 0.32));
      if (pokeT > 1.1) {
        pokeT = -1;
        st.bob = 0;
      }
    }

    archer.pose(st);

    // Arrows and impacts.
    arrows.forEach((a) => {
      if (!a.active) return;
      const r = a.update(dt);
      if (r === 'hit') {
        const tan = a.tangent(0.999, v3());
        a.impact?.setPalette(palette);
        a.impact?.fire(a.p1, Math.atan2(tan.y, tan.x));
        sound?.play('impact', { pan: pan(a.p1.x) });
        happyUntil = now + 0.7;
      }
    });
    impacts.forEach((i) => i.update(dt));

    // Theme cross-fade.
    if (themeK < 1) {
      themeK = Math.min(1, themeK + dt / 0.5);
      paint(themeK);
    }
  }

  let wasFull = true;
  function render() {
    const effects = arrows.some((a) => a.active) || impacts.some((i) => i.active);
    if (effects) {
      renderer.setScissorTest(false);
      wasFull = true;
    } else {
      if (wasFull) {
        renderer.setScissorTest(false);
        renderer.clear();
        wasFull = false;
      }
      renderer.setScissorTest(true);
      renderer.setScissor(rect.x, rect.y, rect.w, rect.h);
    }
    renderer.render(scene, camera);
  }

  /* ----------------------------------------------------------- events */
  const onPointerDown = (e) => {
    if (paused || !e.isPrimary || (e.button !== 0 && e.pointerType === 'mouse')) return;
    if (shouldIgnore(e.target)) {
      tracker.poke(e.clientX, e.clientY);
      return;
    }
    const { clientX: x, clientY: y } = e;
    if (x >= pokeRect.x0 && x <= pokeRect.x1 && y >= pokeRect.y0 && y <= pokeRect.y1) {
      pokeT = 0;
      blinkT = 0;
      opts.onPoke?.();
      return;
    }
    tracker.poke(x, y);
    requestShot(x, y);
  };
  // Keyboard activation of a link or button (click with detail 0): aim at its centre.
  const onClick = (e) => {
    if (paused || e.detail !== 0) return;
    const el = e.target?.closest?.('a[href], button, [role="button"], summary');
    if (!el || shouldIgnore(el)) return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    tracker.poke(x, y);
    requestShot(x, y);
  };
  window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
  document.addEventListener('click', onClick, { capture: true, passive: true });
  const onResize = () => layout();
  window.addEventListener('resize', onResize);
  const onLost = (e) => {
    e.preventDefault();
    stop();
    opts.onContextLost?.();
  };
  canvas.addEventListener('webglcontextlost', onLost);

  /* ------------------------------------------------------------- loop */
  let raf = 0;
  let timeScale = 1;
  let last = performance.now();
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)) * timeScale;
    last = t;
    update(dt);
    render();
  }
  function start() {
    if (raf) return;
    last = performance.now();
    wasFull = true;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  if (!paused) start();
  opts.onReady?.();

  return {
    setTheme(name) {
      const next = COMPANION_THEMES[name === 'light' ? 'light' : 'dark'];
      if (next === palette) return;
      // Blend from whatever is on screen now.
      fromPal = palette;
      palette = next;
      themeK = 0;
      arrows.forEach((a) => a.setPalette(palette));
      impacts.forEach((i) => i.setPalette(palette));
      blinkT = 0;
    },
    setReducedMotion(on) {
      reducedMotion = !!on;
      if (reducedMotion) queue.length = 0;
    },
    setPaused(on) {
      paused = !!on;
      if (paused) {
        stop();
        queue.length = 0;
        shot = null;
        st.raise = 0;
        st.reach = 0;
        st.nock = 0;
        st.draw = 0;
        st.rel = -1;
        st.arrow = 'none';
        arrows.forEach((a) => {
          a.active = false;
          a.group.visible = false;
          a.trail.visible = false;
        });
        renderer.setScissorTest(false);
        renderer.clear();
      } else start();
    },
    /** For tests: slow motion (1 = real time). */
    setTimeScale(k) {
      timeScale = k;
    },
    /** For tests: shoot at a screen point as if it were clicked. */
    shootAt(x, y) {
      requestShot(x, y);
    },
    /** For tests: where each flying or stuck arrow's tip is drawn, in client px. */
    debugArrows() {
      return arrows
        .filter((a) => a.active)
        .map((a) => {
          const ang = a.group.rotation.z;
          const x = a.group.position.x + Math.cos(ang) * ARROW_LEN * S;
          const y = a.group.position.y + Math.sin(ang) * ARROW_LEN * S;
          return { x, y: H - y, stuck: a.stuck >= 0 };
        });
    },
    debugState() {
      return { phase: shot?.phase || 'idle', aim: st.aim, queue: queue.length, arrows: arrows.filter((a) => a.active).length, S };
    },
    dispose() {
      stop();
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
      document.removeEventListener('click', onClick, { capture: true });
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onLost);
      tracker.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose?.();
        const m = o.material;
        (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => {
          x.map?.dispose?.();
          x.dispose?.();
        });
      });
      envRT.dispose();
      archer.limbLevels.forEach((l) => {
        l.top.dispose();
        l.bot.dispose();
      });
      renderer.dispose();
    },
  };
}
