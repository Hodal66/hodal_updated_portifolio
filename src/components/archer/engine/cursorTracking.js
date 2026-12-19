/**
 * CursorTracking: where the archer's attention goes.
 *
 * One passive pointermove listener stores the latest position (no work per
 * event beyond that). Each frame `attention()` returns the point to look at:
 * the cursor while it moves, then idle glances around the page and now and
 * then straight at the visitor. On touch screens there is no hover, so taps
 * and drags draw its attention and idle glances fill the rest.
 */
export class CursorTracking {
  constructor() {
    this.x = window.innerWidth * 0.6;
    this.y = window.innerHeight * 0.4;
    this.lastMove = -1e9;
    this.speed = 0;
    this.seen = false;
    this.glance = null;
    this.glanceUntil = 0;
    this.prev = null;
    this.onMove = (e) => {
      const now = performance.now() / 1000;
      if (this.prev) {
        const dt = Math.max(now - this.prev.t, 1 / 240);
        const v = Math.hypot(e.clientX - this.prev.x, e.clientY - this.prev.y) / dt;
        this.speed = this.speed * 0.7 + v * 0.3;
      }
      this.prev = { x: e.clientX, y: e.clientY, t: now };
      this.x = e.clientX;
      this.y = e.clientY;
      this.lastMove = now;
      this.seen = true;
    };
    window.addEventListener('pointermove', this.onMove, { passive: true });
  }

  /** Point attention at a screen position now (taps, clicks, keyboard). */
  poke(x, y) {
    this.x = x;
    this.y = y;
    this.lastMove = performance.now() / 1000;
    this.seen = true;
  }

  /**
   * @returns {{ x: number, y: number, mode: 'cursor'|'glance'|'viewer', still: number }}
   *          screen coordinates (CSS px) and how long the cursor has been still.
   */
  attention(now) {
    this.speed *= 0.92;
    const still = now - this.lastMove;
    if (this.seen && still < 3.2) return { x: this.x, y: this.y, mode: 'cursor', still };
    if (!this.glance || now > this.glanceUntil) {
      const r = Math.random();
      if (r < 0.3) this.glance = { mode: 'viewer' };
      else if (r < 0.45 && this.seen) this.glance = { mode: 'cursor', x: this.x, y: this.y };
      else this.glance = { mode: 'glance', x: window.innerWidth * (0.15 + Math.random() * 0.8), y: window.innerHeight * (0.1 + Math.random() * 0.75) };
      this.glanceUntil = now + 1.4 + Math.random() * 2.2;
    }
    const g = this.glance;
    return { x: g.x ?? this.x, y: g.y ?? this.y, mode: g.mode, still };
  }

  dispose() {
    window.removeEventListener('pointermove', this.onMove);
  }
}
