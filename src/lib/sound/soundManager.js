/**
 * SoundManager: every sound on the site, synthesised with the Web Audio API.
 *
 * - Nothing loads from the network and nothing plays before the visitor has
 *   interacted with the page (the AudioContext is only created or resumed from
 *   a pointer or key event, as browsers require).
 * - The visitor's on/off choice is stored in localStorage. Sound is OFF until
 *   they turn it on.
 * - All voices go through one master gain and a compressor, a cap on voices
 *   playing at once, and a minimum gap per sound, so rapid clicks never stack
 *   into something loud or irritating.
 */

const STORAGE_KEY = 'portfolio-sound';
const MAX_VOICES = 10;

// Minimum seconds between two plays of the same sound.
const MIN_GAP = {
  hover: 0.09,
  click: 0.05,
  prepare: 0.12,
  draw: 0.1,
  release: 0.05,
  whoosh: 0.05,
  impact: 0.05,
  portal: 1.2,
  success: 0.6,
  failure: 0.6,
};

function readPref() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

class SoundManager {
  constructor() {
    this.enabled = typeof window !== 'undefined' ? readPref() : false;
    this.ctx = null;
    this.listeners = new Set();
    this.lastPlayed = {};
    this.voices = 0;
    this.gestureSeen = false;
    this.installed = false;
  }

  /* ---------------------------------------------------------- preference */

  subscribe = (fn) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getEnabled = () => this.enabled;

  setEnabled(on) {
    const next = !!on;
    if (next === this.enabled) return;
    this.enabled = next;
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      /* private mode: the choice lasts for this visit only */
    }
    if (next) {
      // Turning sound on is itself a user gesture, so the context may start.
      this.gestureSeen = true;
      this.ensureContext();
    } else {
      this.ctx?.suspend?.().catch(() => {});
    }
    this.listeners.forEach((fn) => fn());
  }

  toggle() {
    this.setEnabled(!this.enabled);
  }

  /** Listen once for the first real gesture, then let the context start. */
  install() {
    if (this.installed || typeof window === 'undefined') return;
    this.installed = true;
    const unlock = () => {
      this.gestureSeen = true;
      if (this.enabled) this.ensureContext();
    };
    ['pointerdown', 'keydown', 'touchend'].forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));
  }

  /* ------------------------------------------------------------- context */

  ensureContext() {
    if (!this.gestureSeen || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        this.ctx = new AC();
      } catch {
        return null;
      }
      const c = this.ctx;
      this.comp = c.createDynamicsCompressor();
      this.comp.threshold.value = -16;
      this.comp.knee.value = 10;
      this.comp.ratio.value = 6;
      this.comp.attack.value = 0.003;
      this.comp.release.value = 0.2;
      this.master = c.createGain();
      this.master.gain.value = 0.6;
      this.master.connect(this.comp).connect(c.destination);
      const len = Math.floor(c.sampleRate * 1.5);
      this.noise = c.createBuffer(1, len, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  /** Seconds on the audio clock, or 0 when there is no running context. */
  now() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  /* ------------------------------------------------------------- helpers */

  out(pan = 0) {
    const c = this.ctx;
    if (!pan || !c.createStereoPanner) return this.master;
    const p = c.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(this.master);
    return p;
  }

  noiseSrc(at, dur) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    s.loop = true;
    s.start(at, Math.random() * 1.2);
    s.stop(at + dur + 0.05);
    return s;
  }

  osc(type, freq, at, dur) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, at);
    o.start(at);
    o.stop(at + dur + 0.05);
    return o;
  }

  /** Percussive envelope: silent, quick attack to peak, exponential decay. */
  env(at, peak, attack, decay) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    return g;
  }

  filter(type, freq, q = 1) {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  }

  /* ---------------------------------------------------------------- play */

  /**
   * Play one named sound.
   * @param {string} name
   * @param {{ delay?: number, dur?: number, pan?: number, gain?: number, force?: boolean }} [o]
   */
  play(name, o = {}) {
    if (!this.enabled) return;
    const c = this.ensureContext();
    if (!c || c.state !== 'running') return;
    const t = c.currentTime + 0.005 + (o.delay || 0);
    const gap = MIN_GAP[name] ?? 0.04;
    if (!o.force && this.lastPlayed[name] && t - this.lastPlayed[name] < gap) return;
    if (this.voices >= MAX_VOICES) return;
    this.lastPlayed[name] = t;
    const fn = this.sounds[name];
    if (!fn) return;
    const len = fn.call(this, t, o, o.gain ?? 1) || 0.5;
    this.voices += 1;
    window.setTimeout(() => {
      this.voices = Math.max(0, this.voices - 1);
    }, (len + (o.delay || 0)) * 1000 + 60);
  }

  sounds = {
    /* Button hover: a delicate, airy tick, pitch varied a touch. */
    hover(t, o, k) {
      const f = 2600 * (0.96 + Math.random() * 0.08);
      const g = this.env(t, 0.018 * k, 0.004, 0.05);
      this.osc('sine', f, t, 0.08).connect(g).connect(this.out(o.pan));
      return 0.1;
    },

    /* Button click: a short, rounded digital click with a soft body. */
    click(t, o, k) {
      const out = this.out(o.pan);
      const o1 = this.osc('sine', 1900, t, 0.06);
      o1.frequency.exponentialRampToValueAtTime(900, t + 0.04);
      o1.connect(this.env(t, 0.07 * k, 0.002, 0.045)).connect(out);
      const n = this.noiseSrc(t, 0.03);
      n.connect(this.filter('highpass', 5000)).connect(this.env(t, 0.03 * k, 0.001, 0.015)).connect(out);
      const b = this.osc('triangle', 180, t, 0.08);
      b.connect(this.env(t, 0.05 * k, 0.003, 0.06)).connect(out);
      return 0.12;
    },

    /* Archer lifts the bow: cloth rustle and a soft wooden knock. */
    prepare(t, o, k) {
      const out = this.out(o.pan);
      const n = this.noiseSrc(t, 0.25);
      const bp = this.filter('bandpass', 1400, 0.8);
      bp.frequency.setValueAtTime(900, t);
      bp.frequency.linearRampToValueAtTime(2200, t + 0.18);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.035 * k, t + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      n.connect(bp).connect(g).connect(out);
      const knock = this.osc('sine', 420, t + 0.16, 0.08);
      knock.frequency.exponentialRampToValueAtTime(260, t + 0.22);
      knock.connect(this.env(t + 0.16, 0.05 * k, 0.002, 0.06)).connect(out);
      return 0.3;
    },

    /* Bowstring pull: rising string tension and a faint limb creak. */
    draw(t, o, k) {
      const dur = Math.max(0.12, o.dur || 0.3);
      const out = this.out(o.pan);
      const n = this.noiseSrc(t, dur);
      const bp = this.filter('bandpass', 400, 11);
      bp.frequency.setValueAtTime(360, t);
      bp.frequency.exponentialRampToValueAtTime(820, t + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09 * k, t + dur * 0.85);
      g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.04);
      n.connect(bp).connect(g).connect(out);
      const s = this.osc('sawtooth', 62, t, dur);
      s.frequency.linearRampToValueAtTime(84, t + dur);
      const lp = this.filter('lowpass', 520, 4);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.0001, t);
      sg.gain.linearRampToValueAtTime(0.022 * k, t + dur * 0.9);
      sg.gain.linearRampToValueAtTime(0.0001, t + dur + 0.03);
      s.connect(lp).connect(sg).connect(out);
      return dur + 0.1;
    },

    /* Arrow release: the string snap, a plucked twang and a low thump. */
    release(t, o, k) {
      const out = this.out(o.pan);
      const n = this.noiseSrc(t, 0.05);
      n.connect(this.filter('highpass', 2200)).connect(this.env(t, 0.16 * k, 0.001, 0.03)).connect(out);
      const tw = this.osc('triangle', 196, t, 0.45);
      tw.frequency.exponentialRampToValueAtTime(118, t + 0.32);
      tw.connect(this.env(t, 0.22 * k, 0.003, 0.34)).connect(out);
      const h = this.osc('sine', 392, t, 0.25);
      h.frequency.exponentialRampToValueAtTime(240, t + 0.2);
      h.connect(this.env(t, 0.06 * k, 0.002, 0.18)).connect(out);
      const th = this.osc('sine', 72, t, 0.2);
      th.frequency.exponentialRampToValueAtTime(44, t + 0.16);
      th.connect(this.env(t, 0.22 * k, 0.003, 0.15)).connect(out);
      return 0.5;
    },

    /* Arrow flight: a short cinematic whoosh that pans with the arrow. */
    whoosh(t, o, k) {
      const dur = Math.max(0.12, o.dur || 0.35);
      const c = this.ctx;
      const n = this.noiseSrc(t, dur);
      const bp = this.filter('bandpass', 700, 1.6);
      bp.frequency.setValueAtTime(600, t);
      bp.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.6);
      bp.frequency.exponentialRampToValueAtTime(1100, t + dur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07 * k, t + dur * 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      let out = this.master;
      if (c.createStereoPanner) {
        const p = c.createStereoPanner();
        p.pan.setValueAtTime(Math.max(-1, Math.min(1, o.pan || 0)), t);
        p.pan.linearRampToValueAtTime(Math.max(-1, Math.min(1, o.panTo ?? o.pan ?? 0)), t + dur);
        p.connect(this.master);
        out = p;
      }
      n.connect(bp).connect(g).connect(out);
      return dur + 0.05;
    },

    /* Arrow impact: a soft "thock" and a controlled two-note chime. */
    impact(t, o, k) {
      const out = this.out(o.pan);
      const n = this.noiseSrc(t, 0.06);
      n.connect(this.filter('lowpass', 1500)).connect(this.env(t, 0.14 * k, 0.001, 0.05)).connect(out);
      const body = this.osc('sine', 150, t, 0.18);
      body.frequency.exponentialRampToValueAtTime(70, t + 0.12);
      body.connect(this.env(t, 0.16 * k, 0.002, 0.12)).connect(out);
      [1318.5, 1975.5].forEach((f, i) => {
        const s = this.osc('sine', f, t + 0.025 + i * 0.06, 0.9);
        s.connect(this.env(t + 0.025 + i * 0.06, 0.028 * k, 0.006, 0.7)).connect(out);
      });
      return 1;
    },

    /* Bigger impact used by the cinematic intro. */
    impactDeep(t, o, k) {
      const out = this.out(o.pan);
      const o1 = this.osc('sine', 90, t, 0.8);
      o1.frequency.exponentialRampToValueAtTime(38, t + 0.5);
      o1.connect(this.env(t, 0.7 * k, 0.005, 0.6)).connect(out);
      [880, 1318.5, 1760].forEach((f, i) => {
        const s = this.osc('sine', f, t, 3.2);
        s.connect(this.env(t + 0.05 + i * 0.07, 0.06 * k, 0.02, 2.6)).connect(out);
      });
      return 3.2;
    },

    /* Intro name reveal: a slow, warm chord. */
    reveal(t, o, k) {
      const out = this.out(o.pan);
      [220, 329.6, 440, 659.3].forEach((f, i) => {
        const s = this.osc('sine', f, t, 4.6);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime((0.05 / (i + 1)) * k, t + 1.2);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 4.5);
        s.connect(g).connect(out);
      });
      return 4.6;
    },

    /* Portal activation: a rising sweep with a shimmering fifth. */
    portal(t, o, k) {
      const out = this.out(o.pan);
      const sw = this.osc('sawtooth', 110, t, 1.4);
      sw.frequency.exponentialRampToValueAtTime(880, t + 1.1);
      const lp = this.filter('lowpass', 400, 6);
      lp.frequency.setValueAtTime(300, t);
      lp.frequency.exponentialRampToValueAtTime(4000, t + 1.1);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05 * k, t + 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      sw.connect(lp).connect(g).connect(out);
      [659.3, 987.8, 1318.5].forEach((f, i) => {
        const s = this.osc('sine', f, t + 0.9 + i * 0.05, 1.4);
        s.connect(this.env(t + 0.9 + i * 0.05, 0.03 * k, 0.03, 1.2)).connect(out);
      });
      return 2.4;
    },

    /* Successful sign-in: an elegant rising arpeggio. */
    success(t, o, k) {
      const out = this.out(o.pan);
      [659.3, 830.6, 987.8].forEach((f, i) => {
        const s = this.osc('triangle', f, t + i * 0.09, 0.7);
        s.connect(this.env(t + i * 0.09, 0.05 * k, 0.008, 0.55)).connect(out);
      });
      return 1;
    },

    /* Sign-in failure: a soft, low, falling two-note notice. */
    failure(t, o, k) {
      const out = this.out(o.pan);
      [392, 311.1].forEach((f, i) => {
        const s = this.osc('sine', f, t + i * 0.12, 0.4);
        s.connect(this.env(t + i * 0.12, 0.06 * k, 0.01, 0.3)).connect(out);
      });
      return 0.6;
    },
  };
}

export const soundManager = new SoundManager();
export default soundManager;
