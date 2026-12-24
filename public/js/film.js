// The film: one continuous drawing, choreographed against scroll. Positions are in screens of scroll.
import { GL, M4 } from './gl.js';
import { build, LETTERS, CENTRES, TAU } from './art.js';

export const S = {
  dive: [.08, 2.7], m1: [2.74, 3.5], m2: [3.5, 4.55], m3: [4.55, 5.75], hex: [5.72, 6.2],
  c1: [6.15, 7.05], c2: [7.05, 8.25], c3: [8.25, 9.5], dawn: [9.45, 10.2], day: [10.2, 14.7], dusk: [14.7, 15.25],
  judge: [15.2, 16.75], pink: [16.7, 17.1], total: [17.02, 17.9], split: [17.88, 18.35],
  prize: [18.2, 19.2, 20.0, 20.8, 21.8], perks: [21.85, 23.9], end: 23.9,
};
// hours after midnight on 7 January; the event as written in the itinerary
export const STOPS = [8, 9, 11, 13.5, 20, 24, 31, 35, 37, 38, 39.5, 40.5];

const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const seg = (x, a, b) => clamp((x - a) / (b - a));
const mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const sm = t => t * t * (3 - 2 * t), io = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, out = t => 1 - (1 - t) ** 4, inn = t => t ** 3;
const back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const round8 = c => c.map(v => Math.round(v * 255) / 255);
export const css = c => `rgb(${c.map(v => Math.round(v * 255)).join(' ')})`;

const table = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, hex(v)]));
const DARK = table({ bg: '#050506', ink: '#F2EFE8', cyan: '#63CADF', peri: '#8FA9EA', lav: '#BBA2E6', pink: '#F17BAB', amber: '#E6A64F', grid: '#4A43A6', hexA: '#3d3a46', hexB: '#a79dc4', grey: '#A5A3A2', mint: '#80C7A8' });
const LIGHT = table({ bg: '#F2EFE8', ink: '#0B0B0D', cyan: '#0E93B0', peri: '#4A61CE', lav: '#8D5BCF', pink: '#E0408A', amber: '#C97A0E', grid: '#B3AAF0', hexA: '#d9d4da', hexB: '#8f86a6', grey: '#76737a', mint: '#2f9d70' });
const PINK = hex('#EE79AA'), BLACK = LIGHT.ink, ON_PINK = { bg: PINK, ink: BLACK };
const inside = (cx, cy, r, F) => (x, y) => Math.hypot(x - cx, y - cy) < r ? F : null;
const field = pol => { if (pol <= 0) return DARK; if (pol >= 1) return LIGHT; const o = {}; for (const k in DARK) o[k] = mix3(DARK[k], LIGHT[k], pol); return o; };
const ramp = (t, F) => { t = clamp(t) * 3; const s = [F.cyan, F.peri, F.lav, F.pink], i = Math.min(2, Math.floor(t)); return mix3(s[i], s[i + 1], t - i); };
const ping = t => { t = t % 2; return t > 1 ? 2 - t : t; };

const SKY = [[0, '#050506'], [4, '#07061a'], [5.2, '#1b1550'], [6, '#6449ad'], [6.55, '#E77DAE'], [7.05, '#F6B489'], [8, '#F7E2C2'], [9.6, '#F2EFE8'], [14, '#F2EFE8'], [16.5, '#F6E0B8'], [17.6, '#F2AA62'], [18.25, '#EC79A8'], [18.95, '#6B50B8'], [20, '#241C5E'], [21.6, '#0b0926'], [23.4, '#050506'], [24, '#050506']].map(([h, c]) => [h, hex(c)]);
const sky = h => { h = ((h % 24) + 24) % 24; for (let i = 1; i < SKY.length; i++) if (h <= SKY[i][0]) return mix3(SKY[i - 1][1], SKY[i][1], (h - SKY[i - 1][0]) / (SKY[i][0] - SKY[i - 1][0])); return SKY[0][1]; };
const lum = c => { const f = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };

export function hourAt(y) {
  if (y < S.day[0]) return 8; if (y > S.day[1]) return 40.5;
  const u = seg(y, ...S.day) * (STOPS.length - 1), i = Math.min(STOPS.length - 2, Math.floor(u));
  return mix(STOPS[i], STOPS[i + 1], io(seg(u - i, .2, .8)));
}
export const stopAt = y => Math.round(seg(y, ...S.day) * (STOPS.length - 1));
export const yOfStop = i => mix(S.day[0], S.day[1], i / (STOPS.length - 1));

const HN = 512, NP = 9, ZERO = () => new Float32Array(40);

export class Film {
  constructor(canvas) {
    this.gl = new GL(canvas); this.B = build(this.gl);
    this.y = 0; this.over = 0; this.fin = -1; this.pol = 0; this.t = 0; this.introT = 0; this.reg = 1; this.regBump = 0; this.vel = 0; this.hVel = 0; this.lastH = 8;
    this.mx = 0; this.my = 0; this.tx = 0; this.ty = 0; this.seen = false; // pointer, smoothed and target
    this.letters = LETTERS.map(() => ({ x: 0, y: 0, z: 0, r: 0, vx: 0, vy: 0, vz: 0, vr: 0 }));
    this.hist = new Float32Array(HN * NP * 4); this.sh = new Float32Array(HN * 2); this.head = 0; this.acc = 0; this.drag = -1; this.cubeA = 0; this.cubeV = .5;
    for (let i = 0; i < HN; i++) { this.sh[i * 2] = 1; this.sh[i * 2 + 1] = -1; }
    this.P = ZERO(); this.labels = {}; this.F = DARK; this.slots = {}; this.tall = false;
  }
  // H is the height of the pinned page in px; on phones it follows the browser bar, while the canvas always covers the tallest case
  resize(w, h, dpr, H = h, tall = false) { this.gl.size(w, h, dpr); this.H = 0; this.fit(H, tall); }
  fit(h, tall) {
    if (h === this.H && tall === this.tall) return; const w = this.gl.w; this.H = h; this.tall = tall; this.gl.r = Math.min(1, h / this.gl.h);
    this.asp = w / h; this.W = 10 * this.asp; this.port = tall ? 1 : sm(seg(this.asp, 1.25, .7));
    const sh = this.short = seg(h, 600, 430) * (1 - this.port), Hv = Math.max(mix(9.35, 10.6, sh), 9.95 / this.asp); this.k = 10 / Hv; this.ox = .22 * this.k; const oa = mix(mix(.42, 1.05, sh), Hv * .105, this.port); this.oy = oa * this.k;
    // the closing frame: the same art, smaller and higher, so the countdown below it stands clear
    const f = h < 700 ? 1 : mix(clamp((.79 - 235 / h) / .637, .62, 1), 1, this.port); this.pose = [[this.k, this.ox, this.oy], [this.k * f, this.ox * f, f < 1 ? mix(3.6 - 2.83 * this.k * f, this.oy, this.port) : this.oy]];
    this.skyY = 2.81 + (Hv / 2 - oa - 2.81 - 66 / h * Hv) / 2; // middle of the gap above the lettering, for portrait
  }
  // upright screens: the free space above a panel's words, in drawing units. Measured in main.js, so a drawing can never run into its text.
  slot(n) { const s = this.slots[n] || { top: 76, foot: this.H * .5 }, u = 10 / this.H; return this.space(5 - s.top * u, s.foot * u - 5); }
  space(t, b) { return { t, b, h: Math.max(.5, t - b), m: (t + b) / 2 }; }
  // the key art for an upright screen: lettering as wide as it can go, standing on the words, with the sky closing the gap above
  stand({ t, b, h }) {
    const k = Math.min((this.W - 200 / this.H) / 9.5, h / 7.2), oy = b + 3.52 * k, up = (t - oy) / k, f = clamp((up - 1.7) / 3.2, .6, 1.2), gs = 1.3 * Math.min(1, f), cube = up - 1.62 * f;
    this.sky = { cube, cs: 1.35 * f, gx: 4.35 - 4.16 * gs, gy: up - 3.6 * gs, gs, hs: 1.12, field: -.75, tl: cube - 2.62, tr: cube - 2.62, ax: .8 };
    return [k, -.36 * k, oy];
  }
  toArt(px, py) { const x = (px / this.gl.w * 2 - 1) * this.W / 2, y = (1 - py / this.H * 2) * 5; return [(x - this.ox) / this.k, (y - this.oy - (this.shiftY || 0)) / this.k]; }
  hit(px, py) { const [x, y] = this.toArt(px, py); return LETTERS.findIndex(l => x > l.x - .05 && x < l.x + l.w + .2 && y > l.y - .2 && y < l.y + l.h + .05); }
  pointer(px, py, vx, vy) {
    this.seen = true; this.tx = px / this.gl.w * 2 - 1; this.ty = 1 - py / this.H * 2;
    if (this.drag >= 0) { const [x, y] = this.toArt(px, py); this.dragTo = [x - this.grab[0], y - this.grab[1]]; return; }
    const [x, y] = this.toArt(px, py), sp = Math.min(60, Math.hypot(vx, vy));
    LETTERS.forEach((l, i) => { const dx = l.cx - x, dy = l.cy - y, d = Math.hypot(dx, dy), f = Math.exp(-d * d / 1.7) * sp * .022, s = this.letters[i]; s.vx += (dx / (d + .4) * .8 + vx / (sp + 1) * .8) * f; s.vy += (dy / (d + .4) * .8 - vy / (sp + 1) * .8) * f; s.vr += (dx * -vy - dy * vx) / (d + .5) * f * .006; });
  }
  hold(i, px, py) { const [x, y] = this.toArt(px, py), s = this.letters[i]; this.drag = i; this.grab = [x - s.x, y - s.y]; this.dragTo = [s.x, s.y]; }
  pulse(px, py, f = 5) { const [x, y] = this.toArt(px, py); LETTERS.forEach((l, i) => { const dx = l.cx - x, dy = l.cy - y, d = Math.hypot(dx, dy), s = this.letters[i], g = f * Math.exp(-d * .28); s.vx += dx / (d + .6) * g; s.vy += dy / (d + .6) * g; s.vr += (i % 2 ? -1 : 1) * g * .12; }); }

  step(dt) { // fixed-rate physics so every echo layer can replay the front layer's past
    const h = 1 / 120; this.acc = Math.min(this.acc + dt, .1);
    while (this.acc >= h) {
      this.acc -= h; const drift = this.seen ? 0 : 1, T = this.t;
      this.mx += ((this.tx + drift * .32 * Math.sin(T * .7)) - this.mx) * .055; this.my += ((this.ty + drift * .28 * Math.sin(T * .53 + 1)) - this.my) * .055;
      this.head = (this.head + 1) % HN; const q = this.head * NP * 4;
      this.letters.forEach((s, i) => {
        const held = this.drag === i, k = held ? 260 : 120, c = held ? 26 : 9.5, gx = held ? this.dragTo[0] : 0, gy = held ? this.dragTo[1] : 0;
        const bx = .016 * Math.sin(T * .9 + i * 1.7), by = .022 * Math.sin(T * 1.1 + i * 2.3);
        s.vx += ((gx + bx - s.x) * k - s.vx * c) * h; s.vy += ((gy + by - s.y) * k - s.vy * c) * h; s.vr += (-s.r * 95 - s.vr * 7.5) * h;
        s.x += s.vx * h; s.y += s.vy * h; s.r += s.vr * h; const o = q + i * 4; this.hist[o] = s.x; this.hist[o + 1] = s.y; this.hist[o + 2] = 0; this.hist[o + 3] = s.r;
      });
      this.sh[this.head * 2] = 1 - this.mx * 1.05; this.sh[this.head * 2 + 1] = -1 - this.my * 1.05 + clamp(this.vel * .55, -1.6, 1.6) * (this.tall ? .4 : 1);
    }
  }
  shear(L, lag = 2) { const i = ((this.head - Math.min(HN - 1, L * lag)) % HN + HN) % HN; return [this.sh[i * 2], this.sh[i * 2 + 1]]; }

  // a run of glyphs with echo layers behind it; painter's order, back to front
  stack(str, x, y, size, o) {
    const { gl, B } = this, slot = o.slot ?? (c => c === ':' ? .4 : /\d/.test(c) ? .84 : B.glyph[c].w + .07), N = o.N ?? 7, Ni = Math.ceil(N), pos = [[0, 0]];
    for (let L = 1; L <= Ni; L++) { const s = this.shear(L), f = Math.min(1, N - L + 1); pos.push([pos[L - 1][0] + s[0] * (o.px ?? o.pitch) * f, pos[L - 1][1] + s[1] * o.pitch * f]); }
    const total = [...str].reduce((s, c) => s + slot(c), 0);
    for (let L = Ni; L >= 0; L--) {
      const st = o.at ? o.at(L) : str, tw = o.at ? [...st].reduce((s, c) => s + slot(c), 0) : total; let cx = x + (o.align === 'l' ? 0 : o.align === 'r' ? -tw * size : -tw * size / 2);
      const Ms = [...st].map(c => { const w = slot(c), m = M4.trs(cx + (w - B.glyph[c].w) / 2 * size + pos[L][0], y + pos[L][1], 0, 0, 0, 0, size); cx += w * size; return [c, m]; });
      for (const [c, M] of Ms) gl.fill(B.glyph[c].fill, { M, c: L ? o.F.bg : o.face, a: o.a ?? 1 });
      if (L || o.outline) for (const [c, M] of Ms) gl.lines(B.glyph[c].line, { M, c: L ? o.col(L) : o.outline, w: o.w ?? 1.4, a: o.a ?? 1 });
    }
  }

  frame(now, dt) {
    this.dt = dt;
    this.t += dt; this.step(dt); const { gl } = this, y = this.y, B0 = field(this.pol), I0 = field(1 - this.pol); let F = B0, dom = null, base;
    this.labels = {}; this.skin = null; // skin(px, py): the palette of whatever is sweeping across that point of the header
    // which field is the page standing on?
    if (y < S.dive[1]) F = B0; else if (y < S.hex[1]) F = I0; else F = B0;
    let h = 0, dayMix = 0;
    if (y > S.dawn[0] && y < S.dusk[1]) {
      h = hourAt(y); const dk = 1 - this.pol;
      const dawn = seg(y, ...S.dawn), dusk = seg(y, ...S.dusk); let c;
      if (dk > .5) c = dawn < 1 ? sky(mix(3.4, 8, sm(dawn))) : dusk > 0 ? sky(mix(16.5, 23.5, sm(dusk))) : sky(h);
      else c = dawn < 1 ? mix3(B0.bg, sky(8), dawn) : dusk > 0 ? mix3(sky(16.5), B0.bg, dusk) : sky(h);
      const p = sm(seg(lum(c), .2, .27)); F = { ...field(p), bg: c }; dayMix = 1;
    }
    F = { ...F, bg: round8(F.bg) }; this.F = F; gl.bg = F.bg; this.hour = h;
    this.dom = y > S.pink[1] - .07 && y < S.split[0] ? ON_PINK : y > S.dive[1] - .055 && y < S.dive[1] ? I0 : y > S.hex[0] + .4 && y < S.hex[1] ? B0 : F;

    const d = seg(y, ...S.dive), hero = y < S.dive[1], fin = this.fin > -1;
    this.shiftY = 0; const closing = !hero && fin && this.over >= 1.05, u = 10 / this.H, po = this.port;
    if (this.tall) [this.k, this.ox, this.oy] = this.stand(closing ? this.space(5 - this.finSlot[0] * u, 5 - this.finSlot[1] * u) : this.slot('hero'));
    else { [this.k, this.ox, this.oy] = this.pose[closing ? 1 : 0]; this.sky = { cube: mix(2.62, this.skyY + .35, po), cs: 1 + po * .35, gx: -1.06 * po, gy: (this.skyY - 2.41 * 1.3) * po, gs: 1 + po * .3, hs: 1 + po * .5, field: -2.1 * po, tl: po * 1.1, tr: po * 1.3, ax: 1 }; }
    if (hero) this.hero(F, I0, d, 0);
    else if (this.over < 1.05) {
      const sy = this.over * 10; // the pinned stage has started to scroll away
      gl.begin(M4.view(0, -sy, 16, 0, 0, 0), M4.persp(2 * Math.atan(5 / 16), this.asp, .5, 60), .5);
      if (y < S.hex[1]) this.manifest(F, B0, y);
      if (y > S.hex[0] && y < S.dawn[1]) this.cube(y < S.hex[1] ? B0 : F, y);
      if (dayMix) this.day(F, y, h);
      if (y > S.prize[0] - .4 && y < S.perks[0] + .4) this.prizes(F, y);
      if (y > S.judge[0] - .1 && y < S.split[1]) this.judge(F, y);
      if (y > S.perks[0] - .35) this.perks(F, y);
    } else if (fin) { this.hero(F, I0, 0, this.shiftY = this.tall ? 0 : (this.fin - 1) * 10, true); }
    else { gl.begin(M4.view(0, 0, 16, 0, 0, 0), M4.persp(2 * Math.atan(5 / 16), this.asp, .5, 60), .5); if (this.spot) this.spotCube(F, this.spot); }
  }

  hero(F, I, d, sy, fin = false) {
    const { gl, B, k } = this, ox = this.ox, oy = this.oy + sy, IT = this.introT, on = (a, b) => out(seg(IT, a, b)), po = this.port, sky = this.sky;
    const sp = mix(.035, 1.15, inn(seg(d, 0, .42)) * .6 + sm(seg(d, .05, .5)) * .4), N = mix(7, 60, seg(d, .02, .34)), Ni = Math.ceil(N), flat = 1 - sm(seg(d, 0, .26));
    const e = sm(seg(d, 0, .26)), Gx = .2 * k + ox, Gy = -.05 * k + this.oy, zEnd = -61 * 1.15 - 4;
    const path = z => { const w = sm(seg(-z, 2, 26)); return [2.4 * Math.sin(-z * .075) * w, 1.05 * Math.sin(-z * .105 + .5) * w]; };
    const cam = 16 - (16 - (zEnd + 9)) * (d * d * (3 - 2 * d) * .55 + d ** 1.6 * .45);
    const pc = path(cam), look = path(cam - 8), px = this.mx * .85 * (1 - e), py = this.my * .5 * (1 - e);
    const cx = px + (Gx + pc[0]) * e, cy = py + (Gy + pc[1]) * e, tx = (Gx + look[0]) * e, ty = (Gy + look[1]) * e, R = mix(16, 8, e);
    const fov = mix(2 * Math.atan(5 / 16), 1.3 + po * .5, sm(seg(d, .03, .3)));
    gl.begin(M4.view(cx, cy, cam, -Math.atan2(tx - cx, R), Math.atan2(ty - cy, R), -(look[0] - pc[0]) * .09 * e), M4.persp(fov, this.asp, .06, 150), .06);

    const at = (z, dx = 0, dy = 0, s = 1) => { const q = (16 + z) / 16; return M4.trs(ox * q, oy * q, -z, 0, 0, 0, k * q); };
    const mv = (M, dx, dy, s = 1, r = 0) => M4.mul(M, M4.trs(dx, dy, 0, 0, 0, r, s));
    const away = 1 - sm(seg(d, .1, .3)), dim = (c, a) => mix3(F.bg, c, a);

    if (away > 0) {
      const a = away;
      // concentric hexagons, always very slowly expanding
      const hx = on(.15, 1.7), hs = sky.hs, ph = (this.t * .06) % 1;
      for (let i = 0; i < 16; i++) { const r = 4.65 - (i - ph) * .207; if (r > 4.62 || r < .2) continue; const edge = Math.min(1, (4.62 - r) / .2, (r - 1.35) / .3); if (edge <= 0) continue; gl.lines(B.hex, { M: mv(at(2.2 + i * .12), 0, 0, r * hs * mix(.2, 1, hx)), c: mix3(F.hexA, F.hexB, clamp((4.65 - r) / 3)), a: a * edge * hx * .95, w: 1.05 }); }
      const gM = mv(at(1.4), sky.gx, sky.gy, sky.gs); gl.lines(B.grid, { M: gM, c: F.grid, a: a * .8, w: 1, d: [0, on(.7, 1.7)] });
      gl.lines(B.field, { M: mv(at(1), 0, sky.field), mode: 1, A: [-5.77, 5.87, 1, .62], time: this.t + 10, c: dim(F.cyan, .5), a: a, w: 1.05, cap: 0, d: [0, on(.6, 2.2)] });
      // the cube: every echo trails the one before it in rotation
      const cs = .728 * sky.cs, wob = this.t * .22 + this.mx * .5; for (let L = 7; L >= 0; L--) { const an = Math.PI / 4 + Math.sin(wob - L * .05) * .42; gl.lines(B.cube, { M: M4.mul(mv(at(1.8), -2.86 + L * .125 + po * .4, sky.cube - L * .125), M4.trs(0, 0, 0, .6155 + this.my * .1, an, 0, cs)), c: dim(F.amber, 1 - L * .085), a: a, w: 1.15, d: [0, on(.45 + L * .06, 1.5 + L * .06)] }); }
      const aM = M4.mul(at(.5), M4.trs(0, 0, 0, 0, 0, 0, 1, sky.ax)); gl.lines(B.axes, { M: aM, c: F.grey, a: a, w: 1.5, d: [0, on(0, 1.1)] }); gl.fill(B.heads, { M: aM, c: F.grey, a: a * on(.9, 1.2) });
      const mk = on(1, 1.8); gl.lines(B.marksTL, { M: mv(at(.9), 0, sky.tl), c: F.grey, a: a, w: 1.4, d: [0, mk] }); gl.fill(B.disc, { M: mv(at(.9), -5.77, 2.74 + sky.tl, .07), c: F.grey, a: a * mk });
      gl.lines(B.marksTR, { M: mv(at(.7), 0, sky.tr), c: F.grey, a: a, w: 1.4, d: [0, mk] }); gl.fill(B.headTR, { M: mv(at(.7), 0, sky.tr), c: F.grey, a: a * mk });
      if (!fin && !this.tall) gl.lines(B.marksBL, { M: mv(at(.9), po * .9, -po * 1.6), c: F.grey, a: a, w: 1.4, d: [0, mk] }); if (!fin && !this.tall) gl.lines(B.marksBR, { M: at(.9), c: F.grey, a: a, w: 1.4, d: [0, mk] });
      gl.lines(B.dash, { M: at(1.6), c: F.grey, a: a * mk, w: 1.4 }); gl.lines(B.tick, { M: mv(at(1), 0, sky.field), c: F.cyan, a: a * .8, w: 1.2, d: [0, mk] });
      B.sq.forEach((b, i) => gl.fill(b, { M: mv(at(.6), -po * .6, 0), c: [F.peri, F.cyan, F.mint][i], a: a * mk * (.55 + .45 * Math.sin(this.t * 2 - i)) }));
      const qk = on(1.05, 1.75), qm = mv(mv(at(1.1), sky.gx, sky.gy, sky.gs), B.quarterAt[0], B.quarterAt[1], .68 * qk, (1 - qk) * -3 + Math.sin(this.t * .3) * .05 - this.mx * .08); gl.fill(B.quarter, { M: qm, c: mix3(PINK, F.pink, .4), a });
    }

    // letters: fills into the depth buffer first, then every outline tested against them
    gl.clearDepth(); gl.depth(true, true);
    const amp = back(seg(IT, .95, 1.75)), open = .62 * sm(seg(d, .02, .3)), zcam = cam, layers = []; let ax = 0, ay = 0;
    for (let L = 0; L <= Ni; L++) {
      const last = Math.min(1, N - L + 1), i = ((this.head - Math.min(HN - 1, L * 3)) % HN + HN) % HN, P = ZERO();
      if (L) { ax += this.sh[i * 2] * .0685 * flat * amp * last; ay += this.sh[i * 2 + 1] * .0685 * flat * amp * last; }
      const z = -L * sp, pw = path(z); if (z > zcam) continue;
      for (let p = 0; p < NP; p++) { const o = (i * NP + p) * 4, q = p * 4, up = p < 5 ? 1 : -1; P[q] = this.hist[o] * flat + ax + pw[0] / k * e; P[q + 1] = this.hist[o + 1] * flat + ay + up * open + pw[1] / k * e; P[q + 2] = z / k; P[q + 3] = this.hist[o + 3] * flat; }
      layers.push([L, P, z]);
    }
    const M = M4.trs(ox, oy, 0, 0, 0, 0, k), face = seg(IT, 1.5, 2.05), show = on(.45, 1.35);
    if (show > 0) {
      for (const [L, P] of layers) if (L === 0) { if (face >= 1) gl.fill(B.wordFill, { M, P, C: CENTRES, c: F.ink }); else gl.fill(B.wordFill, { M, P, C: CENTRES, c: mix3(F.bg, F.ink, inn(face)) }); } else gl.fill(B.wordFill, { M, P, C: CENTRES, c: F.bg });
      gl.depth(true, false); const fog = [20, 54 + 0];
      for (const [L, P, z] of layers) { if (L === 0 && face >= 1) continue; gl.lines(B.word, { M, P, C: CENTRES, c: L ? ramp(ping((L - 1) / 6), F) : F.ink, w: L ? 1.55 : 1.8, bias: mix(.0012, .012, sm(seg(d, .12, .34))), persp: sm(seg(d, .1, .3)), fog: d > .05 ? fog : undefined, d: [0, L ? show : on(.5, 1.4)] }); }
    }
    gl.depth(false, false);

    if (away > 0) {
      const a = away * (1 - seg(d, .02, .14)), c = on(1.35, 2.35);
      gl.lines(B.sine, { M: at(-.15), c: F.cyan, a: a, w: 1.8, d: [0, c], cap: 0 }); gl.lines(B.log, { M: at(-.15), c: F.cyan, a: a, w: 1.8, d: [0, on(1.5, 2.4)], cap: 0 });
      // the dot runs along the curve
      const n = B.sinePts.length - 1, u = clamp(.522 + .4 * Math.sin(this.t * .32) * seg(IT, 2.6, 5)) * n, i = Math.min(n - 1, Math.floor(u)), p0 = B.sinePts[i], p1 = B.sinePts[i + 1], X = mix(p0[0], p1[0], u - i), Y = mix(p0[1], p1[1], u - i), r = .066 * out(seg(IT, 0, .5));
      if (a > 0) { gl.fill(B.disc, { M: mv(at(-.16), X, Y, r * 1.75), c: F.bg, a }); gl.fill(B.disc, { M: mv(at(-.17), X, Y, r), c: F.ink, a }); }
    }
    if (d > .12) { // the light at the end, which becomes the next page
      const p = path(zEnd), r = mix(.0, 1.1, sm(seg(d, .12, .5))) + 21 * Math.max(1, this.asp / 1.7) * inn(seg(d, .84, 1));
      gl.fill(B.disc, { M: M4.trs(Gx + p[0], Gy + p[1], zEnd, 0, 0, 0, r), c: I.bg });
      const q = gl.project(Gx + p[0], Gy + p[1], zEnd); this.skin = inside(q[0], q[1], r / (cam - zEnd) / Math.tan(fov / 2) * this.H / 2, I);
    }
  }

  spotCube(F, r) { // the cube again, sitting beside the questions
    const { gl, B } = this, u = 10 / this.H, X = (r.left + r.width / 2 - gl.w / 2) * u, Y = (this.H / 2 - r.top - r.height / 2) * u, s = Math.min(r.width, r.height * .9) * u * .27, tw = .1 + clamp(this.vel * .05, -.2, .2);
    for (let L = 13; L >= 0; L--) gl.lines(B.cube, { M: M4.trs(X - .4 + L * .07, Y + .4 - L * .07, 0, .6155 + this.my * .4, this.t * .35 - this.mx * .7 - L * tw, 0, s * (1 - L * .008)), c: mix3(F.bg, mix3(F.amber, F.pink, L / 13), 1 - L * .055), w: L ? 1.25 : 1.9 });
  }

  manifest(F, base, y) {
    const { gl, B, W } = this, p = this.port, m1 = seg(y, S.m1[0] - .02, S.m1[0] + .3), burst = seg(y, S.m2[0] - .12, S.m2[1]), go = inn(burst), m3 = sm(seg(y, S.m3[0] - .25, S.m3[0] + .25)), out3 = 1 - seg(y, S.m3[1] - .12, S.m3[1]);
    const R = mix(4.1, Math.min(W * .44, 4), p), cy = mix(-.1, .1, p), n = 22;
    // one hexagon holds the first line; then it lets go and never stops growing
    if (burst < .5) gl.lines(B.hex, { M: M4.trs(0, cy, 0, 0, 0, 0, R * (1 + go * 6) * mix(.8, 1, out(m1))), c: F.ink, w: 3, d: [0, out(m1)] });
    for (let i = 0; i < n; i++) {
      const f = ((i + this.t * .22 + burst * 9) % n) / n, r = R * mix(1 - (i % 9 + 1) * .075, .12 * Math.exp(f * 4.4), sm(seg(y, S.m2[0] - .15, S.m2[0] + .25))), a0 = burst <= 0 ? (i < 9 ? .8 * out(m1) * (1 - i * .1) : 0) : 1;
      const a = a0 * Math.min(1, f * 6 + (burst <= 0 ? 1 : 0)) * out3, c = burst <= 0 ? mix3(F.bg, F.hexB, .55) : ramp(ping(i / 5), F);
      gl.lines(B.hex, { M: M4.trs(mix(0, W * .5, m3), mix(cy, -5.2, m3), 0, 0, 0, burst > 0 ? f * .25 * go : 0, r * mix(1, 1.15, m3)), c: mix3(c, F.bg, m3 * (this.tall ? .78 : .58)), a, w: mix(1.1, 1.8, f), d: [0, out(m1)] });
    }
  }

  cube(F, y) {
    const { gl, B, W, port: p } = this, wipe = seg(y, ...S.hex), c2 = seg(y, S.c2[0] - .05, S.c2[0] + .45), c3 = seg(y, S.c3[0], S.c3[0] + .5), bye = seg(y, S.dawn[0], S.dawn[0] + .5);
    const sq = io(c2) * (1 - io(c3)), grow = mix(.35, 1, out(wipe)) * (1 - inn(bye)); let X, Y, s, pt0 = .075 * mix(1, .6, p);
    if (this.tall) { // as large as the space over the words allows: closed, then opened out, then closed with a longer trail
      const S3 = ['c1', 'c2', 'c3'].map(n => this.slot(n)), q2 = io(c2), q3 = io(c3), by = (a, b, c) => mix(mix(a, b, q2), c, q3), at = k => by(...S3.map(o => o[k])), s0 = Math.min((at('h') - .25) / by(4.05, 5, 4.6), W * .9 / by(3.6, 4.6, 4.1));
      X = -s0 * by(.31, 0, .5); Y = at('m') + s0 * by(.31, -.16, .5); s = s0 * grow; pt0 = .056 * s0;
    } else { X = mix(W * .25 - sq * .35, 0, p); Y = mix(-.1 - sq * .2 - this.short * .3, 2.25 + .3 * io(c3), p); s = mix(Math.min(1.85, W * .112), .8 - .12 * io(c3), p) * grow * (1 - sq * .1); }
    if (wipe < 1) { gl.fill(B.hexFill, { M: M4.trs(X, Y, 0, 0, 0, 0, inn(wipe) * (W * .8 + 9) + .01), c: F.bg }); gl.bg = F.bg; const u = this.H / 10; this.skin = inside(gl.w / 2 + X * u, this.H / 2 - Y * u, inn(wipe) * (W * .8 + 9) * .92 * u, F); }
    if (s <= .01) return;
    const open = io(c2) * (1 - io(c3)), iso = Math.PI / 4, spin = (1 - open);
    this.cubeA += this.dt * .55 * spin; const target = Math.round((this.cubeA - iso) / (TAU / 4)) * (TAU / 4) + iso; const ang = mix(this.cubeA, target, io(c2) * (1 - c3)); if (open > .98) this.cubeA = target;
    const rx = .6155 + (this.my * .18 - .0) * (1 - open * .8), Ls = 11, tw = mix(.11, .0, open) + io(c3) * .05, pt = pt0 * mix(1, .533, open);
    const face = -Math.atan2(X, 16) * .5 * io(c2); const mat = (L, z = 0) => { const an = ang + face - L * tw - this.mx * .12; return M4.trs(X + L * pt * (1 + c3 * .8), Y - L * pt * (1 + c3 * .8), -L * .02, rx - L * .012 * (1 - open), an, 0, s * (1 - L * .008)); };
    if (open < 1) for (let L = Ls; L >= 0; L--) gl.lines(B.cube, { M: mat(L), c: mix3(F.bg, c3 > 0 ? mix3(F.amber, ramp(L / Ls, F), c3) : F.amber, (1 - L * .07) * (1 - open)), w: L ? 1.25 : 1.9, a: 1 - open * .999, d: [0, out(seg(y, S.hex[0], S.hex[0] + .6))] });
    if (open > 0.001) {
      const M = mat(0), g = open * .82;
      // whichever two side faces look at us, plus the top
      const a = (ang % TAU + TAU) % TAU, q = Math.round((a - iso) / (TAU / 4));
      const rot = -q * TAU / 4; const M2 = M4.mul(M, M4.trs(0, 0, 0, 0, rot, 0, 1));
      // faces are +x, +y, +z in a frame squared up to the viewer
      [[0, [-1, 0, 0]], [1, [0, 1, 0]], [2, [0, 0, 1]]].forEach(([f, n], i) => {
        const o = n.map(v => v * g), flip = f === 0 ? M4.trs(o[0], o[1], o[2], 0, Math.PI, 0, 1) : M4.trs(o[0], o[1], o[2]);
        const Mf = M4.mul(M2, flip), b = B.face[f], breathe = .5 + .5 * Math.sin(this.t * 1.4 - i * 2.1);
        for (let L = 5; L >= 1; L--) { const oo = n.map(v => v * (g - L * .13 * open)), fl = f === 0 ? M4.trs(oo[0], oo[1], oo[2], 0, Math.PI, 0, 1) : M4.trs(oo[0], oo[1], oo[2]); gl.lines(b.line, { M: M4.mul(M2, fl), c: mix3(F.bg, [F.cyan, F.pink, F.lav][i], .9 - L * .14), a: open, w: 1.2 }); }
        gl.fill(b.fill, { M: Mf, c: F.bg, a: open }); gl.lines(b.inner, { M: Mf, c: mix3(F.bg, F.amber, .25 + .3 * breathe), a: open, w: 1.1 }); gl.lines(b.line, { M: Mf, c: F.amber, w: 2, a: open });
        const w = M4.apply(Mf, ...(f === 0 ? [1, 0, 0] : f === 1 ? [0, 1, 0] : [0, 0, 1])); this.labels['lens' + i] = [...gl.project(w[0], w[1], w[2]), open > .8 ? 1 : 0];
      });
    }
  }

  day(F, y, h) {
    const { gl, B, W, port: p } = this, inK = io(seg(y, S.dawn[0] + .15, S.dawn[1])), outK = seg(y, S.dusk[0] + .05, S.dusk[1]), sx = W / mix(9.6, 5.4, p), hx = mix(-.5, .1, p); let amp = mix(mix(2.75, 2.1, this.short), 1.75, p), cy = mix(mix(.25, .75, this.short), .75, p), size0 = Math.min(W * mix(.6, .74, p) / 3.76, mix(3.3, 2.7, this.short)), floor = null;
    if (this.tall) { const o = this.slot('day'); size0 = Math.min(size0, o.h * .3); floor = o.b + .4; const low = floor + size0 + .3; amp = Math.max(.2, (o.t - low) / 2 - .42); cy = (o.t + low) / 2; } // the sun gets its own sky, with the clock standing under it
    const hv = Math.abs(h - this.lastH) / Math.max(this.dt, .008); this.hVel += (Math.min(hv, 14) - this.hVel) * .14; this.lastH = h;
    const night = 1 - sm(seg(lum(F.bg), .02, .2)), tt = v => (v - B.H0) / (B.H1 - B.H0), A = [h, sx, amp * mix(.05, 1, inK) * (1 - outK * .9), hx * 1], U = [cy, .1, 0, 0];
    const al = inK * (1 - outK), edge = W / sx;
    gl.lines(B.dayField, { mode: 2, A, B: U, time: this.t, c: mix3(F.ink, F.cyan, night * .85), a: al * mix(.26, .5, night), w: 1.05, cap: 0 });
    // the clock. Echo layers show the moments just gone by.
    const fmt = v => { const m = Math.round(v * 60) % 1440, H = Math.floor(m / 60) % 12 || 12; return H + ':' + String(m % 60).padStart(2, '0'); }, ap = v => (Math.round(v * 60) % 1440) < 720 ? 'AM' : 'PM';
    const size = size0 * mix(.8, 1, inK), lag = this.hVel * .012, base = floor ?? cy - size * .5, tw = [...fmt(h)].reduce((s, c) => s + (c === ':' ? .4 : .84), 0) * size, ca = seg(inK, .55, 1) * (1 - seg(outK, 0, .4));
    if (ca > 0) {
      const o = { N: 7, pitch: .062 * mix(1, .5, p), F, face: F.ink, col: L => ramp((L - 1) / 6, F), a: ca, w: 1.45 };
      const x0 = -(tw + size * .66) / 2; this.stack(fmt(h), x0, base, size, { ...o, align: 'l', at: L => fmt(Math.max(0, h - L * lag)) });
      this.stack(ap(h), x0 + tw + size * .06, base + size * .72, size * .28, { ...o, N: 4, pitch: o.pitch * .5, align: 'l' });
    }
    gl.lines(B.day, { mode: 2, A, B: [cy, 0, 0, 0], c: mix3(F.bg, F.ink, .6), a: al, w: 1.4, cap: 0, d: [tt(h), 1] });
    gl.lines(B.day, { mode: 2, A, B: [cy, 0, 0, 0], c: mix3(F.cyan, F.ink, F === DARK ? 0 : .0), a: al, w: 4, cap: 0, d: [0, tt(h)] });
    const ax0 = -(tw + size * .66) / 2 + tw - .25, onAP = (x, yy) => floor === null && x > ax0 && x < ax0 + size + .5 && yy > base + size * .55 && yy < base + size * 1.2; const Y = v => cy + Math.cos(TAU * (v - 12.25) / 24) * A[2], X = v => (v - h) * sx + hx; // stop markers
    STOPS.forEach((v, i) => { const x = X(v), yy = Y(v); if (Math.abs(x) > W * .62 || onAP(x, yy)) return; const past = v <= h + .01, r = .055; gl.fill(B.disc, { M: M4.trs(x, yy, 0, 0, 0, 0, r * 1.9), c: F.bg, a: al }); gl.fill(B.disc, { M: M4.trs(x, yy, 0, 0, 0, 0, r), c: past ? F.cyan : F.ink, a: al }); this.labels['stop' + i] = [...gl.project(x, yy, 0), al > .6 && Math.abs(v - h) > .75 && x > -W * .3 && x < W * .46 ? 1 : 0]; });
    const sun = mix3(F.pink, F.ink, night), r = mix(.34, .22, p) * Math.min(1, inK * 2) * (1 - outK), X0 = hx, Y0 = mix(mix(-.15, 2.25, p) * 0 + Y(h), Y(h), inK);
    for (let L = 5; L >= 1; L--) gl.lines(B.ring, { M: M4.trs(X0, Y0, 0, 0, 0, 0, r * (1 + ((L + this.t * .5) % 5) * .42)), c: sun, a: al * (1 - ((L + this.t * .5) % 5) / 5) * .8, w: 1.3 });
    gl.fill(B.disc, { M: M4.trs(X0, Y0, 0, 0, 0, 0, r * 1.18), c: F.bg }); gl.fill(B.disc, { M: M4.trs(X0, Y0, 0, 0, 0, 0, r), c: sun });
  }

  judge(F, y) {
    const { gl, B, W, port: p } = this, u = seg(y, S.judge[0] - .05, S.judge[1] - .35) * 4.4, js = this.tall && this.slot('judge'), R0 = js ? Math.min(js.h / 2, W / 2 - .1) - .5 : mix(2.75, Math.min(W * .335, 1.75), p), cy = js ? js.m : mix(-.35 - this.short * .25, 1.35, p), ex = inn(seg(y, ...S.pink)), far = Math.hypot(W / 2, 5 + Math.abs(cy)) * 1.15, R = mix(R0, far, ex), sp = io(seg(y, ...S.split)), snap = io(seg(u, 3.9, 4.4)), enter = out(seg(y, S.judge[0] - .1, S.judge[0] + .2));
    const u10 = this.H / 10, away = sp * (W * .75 + 5) * .7071; if (ex > 0) this.skin = (px, py) => { const dx = px / u10 - W / 2, dy = 5 - py / u10 - cy; return Math.abs(dx) > away && Math.abs(dy) > away && Math.hypot(Math.abs(dx) - away, Math.abs(dy) - away) < R ? ON_PINK : null; };
    const gap = mix(mix(.17, .1, p), 0, snap), ln = 1 - ex; // axes first, exactly like the art
    if (ln > 0 && sp === 0) { const g = R0 + mix(1.2 - this.short * .5, .3, p), s = [[1, 0], [0, 1], [-1, 0], [0, -1]]; s.forEach(([a, b], i) => { const an = Math.atan2(b, a), len = g * out(seg(enter * 1.6 - i * .15, 0, 1)); gl.lines(B.seg, { M: M4.trs(0, cy, 0, 0, 0, an, len, 1), c: F.grey, w: 1.5, a: ln }); gl.fill(B.arrow, { M: M4.trs(a * (len + .12), b * (len + .12) + cy, 0, 0, 0, an, .24, .2), c: F.grey, a: ln }); }); }
    for (let i = 3; i >= 0; i--) {
      const q = seg(u, i, i + .75); if (q <= 0) continue; const e = io(q), an = (i ? (i - 1 + e) : 0) * TAU / 4 - (i ? 0 : (1 - e) * 2.2), r = i ? R : R * back(q), dx = Math.cos(an + TAU / 8), dy = Math.sin(an + TAU / 8), of = gap * 1.414 * e + sp * (W * .75 + 5);
      const M = M4.trs(dx * of, cy + dy * of, 0, 0, 0, an, r);
      if (ex < 1 && i) gl.lines(B.seg, { M: M4.trs(dx * of, cy + dy * of, 0, 0, 0, an, r, 1), c: F.bg, w: 2, a: 1 - snap });
      gl.fill(B.quarter, { M, c: PINK });
      if (snap < 1) { const sz = js ? R0 * .33 : mix(.95, .52, p), tx = Math.cos(an + TAU / 8) * (r * .6 + of), ty = Math.sin(an + TAU / 8) * (r * .6 + of) + cy; this.stack('25', tx, ty - sz / 2, sz, { N: 0, pitch: 0, F, face: BLACK, a: seg(q, .5, 1) * (1 - snap), slot: c => c === '2' ? .8 : .8 }); }
    }
    if (snap > 0 && ex < .6) { const z = (js ? R0 * .5 : mix(1.5, .82, p)) * back(snap) * (1 + ex); this.stack('100', 0, cy - z / 2, z, { N: 0, pitch: 0, F, face: BLACK, a: snap * (1 - seg(ex, .1, .5)), slot: c => c === '1' ? .58 : .9 }); }
  }

  prizes(F, y) {
    const { gl, B, W, port: p } = this, P = S.prize, X = mix(-W * .29, -W * .16, p), sz = mix(5.1, 1.95, p), cy = mix(.55, 2.72, p), pitch = mix(.058, .034, p);
    // depth is value: one outline per Rs 2,790 of prize, per member
    [['1', 34], ['2', 12], ['3', 6], ['wave', 30]].forEach(([g, N], i) => {
      const a = i ? P[i] : S.split[0] + .1, b = P[i + 1], e = i ? io(seg(y, a - .12, a + .2)) : +(y > S.split[0]) /* the 1 is already standing behind the pink when it opens */, x = io(seg(y, b - .12, b + .2)); if (e <= 0 || x >= 1) return;
      const oy = (e - 1) * 9.5 + x * 9.5, n = N * out(seg(y, a + .02, a + .42));
      if (this.tall) { // same step between outlines for every prize, so the depths still compare; the run is kept inside the space above the words
        const o = this.slot('p' + (i + 1)), o1 = this.slot('p1'), py = Math.min(.036, o1.h * .3 / 44), run = N * py * 1.3;
        if (g !== 'wave') { const z = Math.min(o.h - run - .3, (o1.h - 44 * py - .3) * 1.3, W * .8), px = Math.min(py * 1.7, W * .4 / 44); return this.stack(g, -N * px / 2, o.m + (z + run) / 2 - z + oy, z, { N: n, pitch: py, px, F, face: F.ink, col: L => ramp(ping((L - 1) / Math.max(5, Math.min(N, 16))), F), w: 1.4 }); }
        const q = Math.min((o.h - .3) / 3.2, 1.7), wy = .042 * q; let ax = 0, ay = 0; const at = [[0, 0]]; for (let L = 1; L <= 30; L++) { const s = this.shear(L); ax += s[0] * wy * .35; ay += (-1 - (s[1] + 1) * .3) * wy; at.push([ax, ay]); }
        for (let L = 0; L < 30; L++) gl.lines(B.wave, { M: M4.trs(at[L][0] - wy * 5, o.m + .63 * q + oy + at[L][1], 0), mode: 3, A: [W * .4 * seg(n, L * .5, L * .5 + 8), .95 * q, 0, 0], B: [L, 0, 0, 0], time: this.t, c: L ? ramp(L / 29, F) : F.ink, w: L ? 1.35 : 2.6, cap: 0 });
        return;
      }
      if (g !== 'wave') return this.stack(g, X, cy - sz / 2 + oy, sz, { N: n, pitch, F, face: F.ink, col: L => ramp(ping((L - 1) / Math.max(5, Math.min(N, 16))), F), w: 1.4 });
      const ww = mix(W * .185, W * .42, p), py = mix(.082, .042, p); let ax = 0, ay = 0; const pos = [[0, 0]]; for (let L = 1; L <= 30; L++) { const s = this.shear(L); ax += s[0] * py * .35; ay += (-1 - (s[1] + 1) * .3) * py; pos.push([ax, ay]); }
      for (let L = 0; L < 30; L++) gl.lines(B.wave, { M: M4.trs(mix(-W * .265, 0, p) + pos[L][0] - py * 5, cy + oy + mix(1.25, .7, p) + pos[L][1], 0), mode: 3, A: [ww * seg(n, L * .5, L * .5 + 8), mix(1.9, .95, p), 0, 0], B: [L, 0, 0, 0], time: this.t, c: L ? ramp(L / 29, F) : F.ink, w: L ? 1.35 : 2.6, cap: 0 });
    });
  }

  perks(F, y) {
    const { gl, B, W, port: p } = this, e = io(seg(y, S.perks[0] - .3, S.perks[0] + .35)), r = seg(y, S.perks[0] + .05, S.perks[0] + .75), ps = this.tall && this.slot('perks'), pad = (this.padX || 18) * 10 / this.H, s = ps ? Math.min((W - 2 * pad) / 24.82, (ps.h - .1) / 14.4) : mix(Math.min(.4, W * .0225), Math.min(W * .92 / 25, .19), p), X = ps ? -W / 2 + pad + 12.41 * s : mix(W * .47 - 12.5 * s, 0, p), Y = ps ? ps.m : mix(.25 - this.short * .4, 3.72 - 7 * s, p);
    const M = M4.trs(X, Y - (1 - e) * 3.5, (1 - e) * -4, (1 - e) * -1.15, 0, (1 - e) * .25, s), head = r * 1.08 - .04, sweep = [head, 3.2 * (r < 1 ? 1 : 0), 900, 0], t = n => (n - .5) / 349;
    this.grid = { s, X, Y }; const o = { M, mode: 4, A: sweep, w: 1.15 }, lim = head;
    gl.lines(B.cells, { ...o, c: mix3(F.bg, F.grid, .75), a: e, d: [-1, 2] });
    const tiers = [[-1, t(50), F.pink], [t(50), t(250), F.lav], [t(250), 2, F.cyan]];
    for (const [a, b, c] of tiers) { if (lim < a) continue; gl.fill(B.cellFill, { M, mode: 4, A: sweep, c, d: [a, Math.min(b, lim)], a: e }); }
    if (r >= 1) { this.regS = (this.regS ?? this.reg) + (this.reg - (this.regS ?? this.reg)) * .35; const n = this.reg - 1, cx = X + (n % 25 - 12) * s, cy = Y + (6.5 - Math.floor(n / 25)) * s, c = F.ink, k = s * (1.55 + .12 * Math.sin(this.t * 3)); for (let L = 4; L >= 1; L--) { const q = L * .055 * mix(1, .5, p); gl.fill(B.box, { M: M4.trs(cx - k / 2 + q, cy - k / 2 - q, 0, 0, 0, 0, k), c: F.bg }); [[0, 0, 0], [k, 0, TAU / 4], [0, k, 0], [0, 0, TAU / 4]].forEach(([a, b, an]) => gl.lines(B.seg, { M: M4.trs(cx - k / 2 + q + a, cy - k / 2 - q + b, 0, 0, 0, an, k), c: ramp((L - 1) / 3, F), w: 1.4 })); } gl.fill(B.box, { M: M4.trs(cx - k / 2, cy - k / 2, 0, 0, 0, 0, k), c }); }
  }
  cellAt(px, py) { if (!this.grid) return 0; const { s, X, Y } = this.grid, x = (px / this.gl.w * 2 - 1) * this.W / 2, y = (1 - py / this.H * 2) * 5, c = Math.floor((x - X) / s + 12.5), r = Math.floor(7 - (y - Y) / s); return c >= 0 && c < 25 && r >= 0 && r < 14 ? r * 25 + c + 1 : 0; }
}
