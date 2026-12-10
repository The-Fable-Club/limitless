"use client";

import { useEffect, useRef } from "react";
import { BANDS, bandForRow, layout, type Cell } from "./wordmark";

// The hero's pixel field, after omarchy.org. One grid holds both the LIMITLESS wordmark
// and a sparse field of squares around it:
//  - on load the letters flicker through random patches, then settle into their
//    light-to-dark bands one by one, each with a quick downward wipe;
//  - afterwards a small glitch hits a random letter every few seconds;
//  - field squares fade in from the edges and form pixel hills whose edges drift and
//    shimmer on their own, with sparks rising from the bottom;
//  - squares light up around the pointer and a square ripple runs out from a click.
// The grid is sized from the wordmark stand-in ([data-wordmark] in the hero), so the
// canvas letters land exactly where the stand-in was; it is hidden once painted.

const BG = "#181414";
const FIELD = ["#3d2a26", "#5a3830", "#a05f4d", "#f38d70"]; // faint, dim, mid, lit
const HOVER = "#f7af9b";
const CREST = "#fad4c9";

// stable hash -> [0, 1)
const hash = (x: number, y: number) => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// smooth value noise in [0, 1)
const noise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

type Ripple = { x: number; y: number; t: number };
type Spark = { i: number; j: number; v: number; t: number };
type Glitch = { letter: number; kind: "shift" | "sweep" | "box"; t: number; dur: number; r0: number; h: number; dx: number };

export function PixelField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const hero = canvas.parentElement!;
    const ctx = canvas.getContext("2d")!;
    let w = 0, h = 0, dpr = 1;
    let c = 8; // wordmark pixel; the field uses squares of c on a 2c step
    let ox = 0, oy = 0; // wordmark top-left, also the grid origin
    let cells: Cell[] = [];
    let letters: { x0: number; x1: number; y0: number }[] = [];
    let markW = 0, markH = 0;
    let energy = new Float32Array(0);
    let gw = 0, gh = 0, gx0 = 0, gy0 = 0;
    const pointer = { x: -1e4, y: -1e4, inside: false };
    const ripples: Ripple[] = [];
    const sparks: Spark[] = [];
    let glitch: Glitch | null = null;
    let nextGlitch = 0;
    let raf = 0;
    let visible = true;
    const t0 = performance.now();

    // letters settle one after another, a little out of order
    const settleAt = (l: number) => 650 + l * 150 + hash(l, 7) * 260;

    const measure = () => {
      const r = hero.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const el = [...hero.querySelectorAll<SVGSVGElement>("[data-wordmark]")].find((e) => e.getBoundingClientRect().width > 0);
      if (el) {
        const m = el.getBoundingClientRect();
        const l = layout((el.dataset.lines ?? "LIMITLESS").split(","));
        c = m.width / l.cols;
        ox = m.left - r.left;
        oy = m.top - r.top;
        markW = m.width;
        markH = m.height;
        cells = l.cells;
        letters = l.letters;
      }
      const step = 2 * c;
      gx0 = Math.ceil(ox / step) + 1;
      gy0 = Math.ceil(oy / step) + 1;
      gw = Math.ceil(w / step) + gx0 + 1;
      gh = Math.ceil(h / step) + gy0 + 1;
      energy = new Float32Array(gw * gh);
    };

    const cellX = (i: number) => ox + (i - gx0) * 2 * c;
    const cellY = (j: number) => oy + (j - gy0) * 2 * c;

    const pickGlitch = (t: number) => {
      const kinds: Glitch["kind"][] = ["shift", "sweep", "box", "shift"];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      const letter = Math.floor(Math.random() * letters.length);
      glitch = {
        letter,
        kind,
        t,
        dur: kind === "sweep" ? 700 : kind === "box" ? 520 : 360,
        r0: 2 + Math.floor(Math.random() * 9),
        h: 2 + Math.floor(Math.random() * 4),
        dx: Math.random() < 0.5 ? -1 : 1,
      };
      nextGlitch = t + 1800 + Math.random() * 2600;
    };

    const draw = (t: number) => {
      const age = t - t0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, w, h);
      const s = c;

      // ---- field ----
      const pad = 2 * c;
      const box = { l: ox - pad, t: oy - pad, r: ox + markW + pad, b: oy + markH + pad };
      if (pointer.inside) {
        const pi = (pointer.x - ox) / (2 * c) + gx0;
        const pj = (pointer.y - oy) / (2 * c) + gy0;
        const R = 3.4;
        for (let j = Math.floor(pj - R); j <= Math.ceil(pj + R); j++) {
          for (let i = Math.floor(pi - R); i <= Math.ceil(pi + R); i++) {
            if (i < 0 || j < 0 || i >= gw || j >= gh) continue;
            const d = Math.hypot(i + 0.5 - pi, j + 0.5 - pj);
            if (d > R) continue;
            // checkered falloff, like omarchy's pointer glow
            const e = (1 - d / R) * ((i + j) % 2 === 0 ? 1 : 0.55);
            const idx = j * gw + i;
            energy[idx] = Math.max(energy[idx], e);
          }
        }
      }
      for (let j = 0; j < gh; j++) {
        const y = cellY(j);
        if (y > h || y + s < 0) continue;
        const yn = clamp(y / h);
        for (let i = 0; i < gw; i++) {
          const x = cellX(i);
          if (x > w || x + s < 0) continue;
          if (x + s > box.l && x < box.r && y + s > box.t && y < box.b) continue;
          const idx = j * gw + i;
          const e = energy[idx];
          if (e > 0.02) {
            energy[idx] = e * 0.9;
            ctx.globalAlpha = clamp(e * 1.5);
            ctx.fillStyle = e > 0.65 ? CREST : e > 0.35 ? HOVER : FIELD[3];
            ctx.fillRect(x, y, s, s);
            ctx.globalAlpha = 1;
            if (e > 0.4) continue;
          }
          // a living terrain: pixel hills rise from the bottom and the sides, and their
          // drifting, noisy edges keep switching squares on and off even when nothing moves
          const xs = x / w;
          const xn = Math.abs(xs - 0.5) * 2;
          const horizon =
            0.72 + 0.07 * Math.sin(xs * 5.2 + t * 0.00042) + 0.045 * Math.sin(xs * 12.7 - t * 0.0007) - 0.22 * xn ** 3;
          let score = (yn - horizon) * 3.2 + 0.55 * xn ** 7;
          score += (noise(i * 0.32 + t * 0.00055, j * 0.32 - t * 0.0003) - 0.5) * 0.9;
          if (xn < 0.5 && yn < 0.82) score -= 0.35; // keep the text clear
          const r = hash(i, j);
          if (score < 0.28 + r * 0.6) {
            // the odd loose square above the hills, blinking slowly
            if (r > 0.006) continue;
            const k = Math.sin(t / (1100 + hash(j, i) * 5000) + r * 900);
            if (k < 0) continue;
            ctx.globalAlpha = k;
            ctx.fillStyle = FIELD[1];
            ctx.fillRect(x, y, s, s);
            ctx.globalAlpha = 1;
            continue;
          }
          // fade in from the edges on load
          const appear = clamp((age - (1 - xn) * 500 - hash(j, i) * 900) / 400);
          if (appear <= 0) continue;
          const deep = score - (0.28 + r * 0.6);
          let tone = deep > 1.4 ? 2 : deep > 0.45 ? 1 : 0;
          if (hash(i + Math.floor(t / 1400 + r * 7), j) < 0.012) tone = hash(j, i) < 0.5 ? 3 : 2; // brief bright flecks
          ctx.globalAlpha = appear * (deep < 0.12 ? 0.35 + deep * 5 : 1);
          ctx.fillStyle = FIELD[tone];
          ctx.fillRect(x, y, s, s);
          ctx.globalAlpha = 1;
        }
      }

      // ---- sparks: a few squares rising from the bottom, fading as they climb ----
      if (sparks.length < 7 && Math.random() < 0.04) {
        const i = Math.floor(Math.random() * gw);
        const xn = Math.abs(cellX(i) / w - 0.5) * 2;
        if (xn > 0.35 || Math.random() < 0.3) sparks.push({ i, j: gh - 1 + Math.random() * 2, v: 0.004 + Math.random() * 0.005, t });
      }
      for (let k = sparks.length - 1; k >= 0; k--) {
        const sp = sparks[k];
        const life = (t - sp.t) * sp.v;
        if (life > 12) {
          sparks.splice(k, 1);
          continue;
        }
        const j = Math.round(sp.j - life);
        const x = cellX(sp.i);
        const y = cellY(j);
        if (y + s < 0) continue;
        if (x + s > box.l && x < box.r && y + s > box.t && y < box.b) continue;
        ctx.globalAlpha = clamp(1 - life / 12) * clamp(life * 2);
        ctx.fillStyle = life < 4 ? HOVER : FIELD[3];
        ctx.fillRect(x, y, s, s);
        ctx.globalAlpha = 1;
      }

      // ---- ripples ----
      for (let k = ripples.length - 1; k >= 0; k--) {
        const rp = ripples[k];
        const radius = ((t - rp.t) / 1000) * 24;
        if (radius > 22) {
          ripples.splice(k, 1);
          continue;
        }
        const ring = Math.max(1, Math.round(radius));
        ctx.globalAlpha = 1 - radius / 22;
        ctx.fillStyle = radius < 6 ? CREST : HOVER;
        for (let d = -ring; d <= ring; d++) {
          for (const [i, j] of [
            [rp.x + d, rp.y - ring],
            [rp.x + d, rp.y + ring],
            [rp.x - ring, rp.y + d],
            [rp.x + ring, rp.y + d],
          ]) {
            const x = cellX(i);
            const y = cellY(j);
            if (x > w || y > h || x + s < 0 || y + s < 0) continue;
            ctx.fillRect(x, y, s, s);
          }
        }
        ctx.globalAlpha = 1;
      }

      // ---- wordmark ----
      const allSettled = age > settleAt(letters.length - 1) + 400;
      if (allSettled && !glitch && t > nextGlitch && letters.length) pickGlitch(t);
      if (glitch && t > glitch.t + glitch.dur) glitch = null;
      const flickSlot = Math.floor(age / 95);
      const pr = 7 * c;

      for (const m of cells) {
        let band = bandForRow(m.row);
        let dx = 0;
        const settle = settleAt(m.letter);
        if (age < settle + 260) {
          // intro: blocky random patches, then a wipe down to the resting bands
          const wipeRow = ((age - settle) / 260) * 16;
          if (age < settle || m.row > wipeRow) {
            const n = hash(Math.floor(m.x / 2) + flickSlot * 37, Math.floor(m.y / 2) + m.letter * 13);
            const warm = clamp(age / settle); // patches brighten as the letter nears its turn
            band = n < 0.12 + 0.3 * warm ? (n < 0.06 ? 0 : 1) : n < 0.45 ? 2 : n < 0.75 ? 3 : 4;
          }
        } else if (glitch && glitch.letter === m.letter) {
          const g = glitch;
          const p = (t - g.t) / g.dur;
          if (g.kind === "sweep") {
            const row = p * 22 - 3;
            const d = Math.abs(m.row - row);
            if (d < 1.5) band = 0;
            else if (d < 3) band = Math.max(0, band - 2);
          } else if (g.kind === "shift") {
            if (m.row >= g.r0 && m.row < g.r0 + g.h) {
              dx = Math.floor(p * 6) % 2 === 0 ? g.dx : 0;
              band = Math.max(0, band - 2);
            }
          } else if (g.kind === "box" && Math.floor(p * 5) % 2 === 0) {
            if (m.row >= g.r0 && m.row < g.r0 + g.h + 2) band = Math.max(0, band - 3);
          }
        }
        const x = ox + (m.x + dx) * c;
        const y = oy + m.y * c;
        if (pointer.inside) {
          const d = Math.hypot(x + c / 2 - pointer.x, y + c / 2 - pointer.y);
          if (d < pr) band = Math.max(0, band - (d < pr * 0.45 ? 2 : 1));
        }
        ctx.fillStyle = BANDS[band];
        // snap both edges to device pixels so neighbouring cells meet without seams
        const x0 = Math.round(x * dpr) / dpr;
        const y0 = Math.round(y * dpr) / dpr;
        ctx.fillRect(x0, y0, Math.round((x + c) * dpr) / dpr - x0, Math.round((y + c) * dpr) / dpr - y0);
      }

      // box glitch: a bright hollow frame laid over part of the letter
      if (glitch?.kind === "box" && Math.floor(((t - glitch.t) / glitch.dur) * 5) % 2 === 0) {
        const L = letters[glitch.letter];
        const bx = ox + (L.x0 + 1) * c;
        const by = oy + (L.y0 + glitch.r0) * c;
        const bw = Math.max(3, L.x1 - L.x0 - 2) * c;
        const bh = (glitch.h + 2) * c;
        ctx.strokeStyle = CREST;
        ctx.lineWidth = c;
        ctx.strokeRect(bx + c / 2, by + c / 2, bw - c, bh - c);
      }
    };

    const loop = (t: number) => {
      raf = 0;
      draw(t);
      if (visible) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.inside = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= r.width && pointer.y <= r.height;
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    const onDown = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      ripples.push({ x: Math.floor((x - ox) / (2 * c)) + gx0, y: Math.floor((y - oy) / (2 * c)) + gy0, t: performance.now() });
    };

    measure();
    draw(performance.now());
    hero.dataset.painted = "";
    start();

    const ro = new ResizeObserver(() => {
      measure();
      draw(performance.now());
    });
    ro.observe(hero);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) start();
    });
    io.observe(hero);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 block" />;
}
