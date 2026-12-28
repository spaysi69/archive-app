/*
 * Where the telephone is. Each reading of the GPS is weighed by the accuracy it announces and by the speed of the walk, so
 * that the dot stays still when the person stands still. The accuracy shown is never better than what the telephone can
 * claim: readings that follow each other share the same error, and averaging them does not remove it.
 */
export const metres = (a, b) => Math.hypot((a[0] - b[0]) * 111195, (a[1] - b[1]) * 111195 * Math.cos(a[0] * Math.PI / 180));
export const bearing = (a, b) => (Math.atan2((b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), b[0] - a[0]) * 180 / Math.PI + 360) % 360;

export class Gps {
  constructor(tell) { this.tell = tell; this.at = null; this.acc = null; this.heading = null; this.error = null; this.off = null; this.k = null; this.odd = 0; this.last = 0; this.many = null; }
  start() {
    if (this.id != null || !navigator.geolocation) { if (!navigator.geolocation) { this.error = 'none'; this.tell(); } return; }
    this.id = navigator.geolocation.watchPosition(p => this.fix(p.coords, p.timestamp), e => { this.error = e.code === 1 ? 'denied' : 'weak'; this.tell(); }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
  }
  stop() { if (this.id != null) navigator.geolocation.clearWatch(this.id); this.id = null; }
  fix(c, t = Date.now()) {
    const a = Math.max(c.accuracy || 50, 2), z = [c.latitude, c.longitude]; let k = this.k; this.error = null; this.last = Date.now();
    const dt = k ? Math.min(30, Math.max(.2, (t - k.t) / 1000)) : 0;
    if (!k || dt >= 30) k = this.k = { at: z, v: a * a, t };
    else {
      const d = metres(k.at, z), s = Math.sqrt(k.v);
      // a jump that the walk does not explain (walls, metal sheds) waits to be confirmed by the next readings
      if (d > 3 * (s + a * .5) + dt * 3 && this.odd < 3) { this.odd++; k.v += dt * 2; return this.tell(); }
      if (this.odd >= 3) { k = this.k = { at: z, v: a * a, t }; }
      else { const walk = Math.max(.6, c.speed > 0 ? c.speed : .6); k.v += dt * walk * walk * 2; const g = k.v / (k.v + a * a); k.at = [k.at[0] + g * (z[0] - k.at[0]), k.at[1] + g * (z[1] - k.at[1])]; k.v *= 1 - g; k.t = t; }
      this.odd = 0;
    }
    this.raw = a; this.acc = Math.max(Math.sqrt(k.v), a * .7, 2);
    // set right at the foot of a known pole: good around there, for a quarter of an hour
    if (this.off && (Date.now() - this.off.t > 15 * 60e3 || metres(this.off.at, k.at) > 500)) this.off = null;
    this.at = this.off ? [k.at[0] + this.off.d[0], k.at[1] + this.off.d[1]] : k.at.slice();
    if (c.speed > 1.2 && c.heading != null && !Number.isNaN(c.heading) && !this.compass) this.heading = c.heading;
    if (this.many) this.many.push([this.at, a]);
    this.tell();
  }
  /** "I am at the foot of this pole": the difference is taken off from now on. Refused when it is too large to be the GPS's own error */
  correct(at) {
    if (!this.k) return false; const d = metres(this.k.at, at); if (d > Math.max(25, this.raw * 1.5)) return false;
    this.off = { d: [at[0] - this.k.at[0], at[1] - this.k.at[1]], at: this.k.at.slice(), t: Date.now() }; this.at = at.slice(); this.tell(); return true;
  }
  /** a careful position for a new pole: several seconds of readings, each weighed by its accuracy */
  async careful(seconds = 6) {
    this.many = this.at ? [[this.at, this.acc]] : []; await new Promise(r => setTimeout(r, seconds * 1000));
    const l = this.many; this.many = null; if (!l.length) return null;
    const w = l.map(x => 1 / (x[1] * x[1])), s = w.reduce((a, b) => a + b); return [0, 1].map(i => l.reduce((n, x, j) => n + x[0][i] * w[j], 0) / s);
  }
  /** iPhones only give the compass when asked from a tap */
  async point() {
    if (this.compass) return; const D = window.DeviceOrientationEvent; if (!D) return;
    try { if (D.requestPermission && await D.requestPermission() !== 'granted') return; } catch { return; }
    this.compass = true; let said = 0;
    const turn = e => {
      const up = (screen.orientation && screen.orientation.angle) || 0, h = e.webkitCompassHeading != null ? e.webkitCompassHeading : e.absolute && e.alpha != null ? 360 - e.alpha : null; if (h == null) return;
      const n = (h + up + 360) % 360, o = this.heading; this.heading = o == null ? n : (o + (((n - o + 540) % 360) - 180) * .25 + 360) % 360;
      if (Date.now() - said > 120) { said = Date.now(); this.tell(true); }
    };
    addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', turn);
  }
}
