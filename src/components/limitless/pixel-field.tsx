"use client";

import { useEffect, useRef } from "react";
import { BANDS, bandOf, layout } from "./wordmark";

// The hero's pixel field, after omarchy.org: a grid of squares lit around the pointer,
// a square ripple on click, slow twinkles, and the wordmark painted on the same grid.
// The grid is sized from the wordmark stand-in ([data-wordmark] in the hero), so the
// letters and the field line up exactly; the stand-in is hidden once this has painted.

const BG = "#181414";
const FIELD = ["#5a3830", "#a05f4d", "#f38d70"]; // dim, mid, lit
const HOVER = "#f7af9b";
const CREST = "#fad4c9";

// cheap stable hash -> [0, 1)
const hash = (x: number, y: number) => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

type Ripple = { x: number; y: number; t: number };

export function PixelField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const hero = canvas.parentElement!;
    const ctx = canvas.getContext("2d")!;
    let w = 0, h = 0, dpr = 1;
    let c = 8; // fine cell (wordmark pixel); the field uses 2c steps with c-sized squares
    let ox = 0, oy = 0; // grid origin (wordmark top-left)
    let mark: { x: number; y: number; color: string }[] = [];
    let markEl: SVGSVGElement | null = null;
    let energy = new Float32Array(0);
    let gw = 0, gh = 0, gx0 = 0, gy0 = 0; // coarse grid size and index offset
    const pointer = { x: -1e4, y: -1e4, inside: false };
    const ripples: Ripple[] = [];
    let raf = 0;
    let visible = true;

    const measure = () => {
      const r = hero.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      markEl = [...hero.querySelectorAll<SVGSVGElement>("[data-wordmark]")].find((el) => el.getBoundingClientRect().width > 0) ?? null;
      if (markEl) {
        const m = markEl.getBoundingClientRect();
        const lines = (markEl.dataset.lines ?? "LIMITLESS").split(",");
        const l = layout(lines);
        c = m.width / l.cols;
        ox = m.left - r.left;
        oy = m.top - r.top;
        mark = l.cells.map((p) => ({ x: p.x, y: p.y, color: bandOf(p.y) }));
      }
      const step = 2 * c;
      gx0 = Math.ceil(ox / step);
      gy0 = Math.ceil(oy / step);
      gw = Math.ceil(w / step) + gx0 + 1;
      gh = Math.ceil(h / step) + gy0 + 1;
      energy = new Float32Array(gw * gh);
    };

    // coarse cell (i, j) -> top-left in px; i and j may be negative (left/above the origin)
    const cellX = (i: number) => ox + (i - gx0) * 2 * c;
    const cellY = (j: number) => oy + (j - gy0) * 2 * c;

    const draw = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, w, h);
      const s = Math.max(1, c);
      const mr = markEl?.getBoundingClientRect();
      const markBox = mr ? { l: ox - 2 * c, t: oy - 2 * c, r: ox + mr.width + 2 * c, b: oy + mr.height + 2 * c } : null;

      // pointer feeds energy
      if (pointer.inside) {
        const pi = (pointer.x - ox) / (2 * c) + gx0;
        const pj = (pointer.y - oy) / (2 * c) + gy0;
        const R = 3.2;
        for (let j = Math.floor(pj - R); j <= Math.ceil(pj + R); j++) {
          for (let i = Math.floor(pi - R); i <= Math.ceil(pi + R); i++) {
            if (i < 0 || j < 0 || i >= gw || j >= gh) continue;
            const d = Math.hypot(i + 0.5 - pi, j + 0.5 - pj);
            if (d > R) continue;
            const e = (1 - d / R) * (0.55 + 0.45 * hash(i + Math.floor(t / 120), j));
            const idx = j * gw + i;
            energy[idx] = Math.max(energy[idx], e);
          }
        }
      }

      // the field
      let live = ripples.length > 0 || pointer.inside;
      for (let j = 0; j < gh; j++) {
        const y = cellY(j);
        if (y > h || y + s < 0) continue;
        const yn = y / h;
        for (let i = 0; i < gw; i++) {
          const x = cellX(i);
          if (x > w || x + s < 0) continue;
          if (markBox && x + s > markBox.l && x < markBox.r && y + s > markBox.t && y < markBox.b) continue;
          const idx = j * gw + i;
          const e = energy[idx];
          if (e > 0.01) {
            live = true;
            energy[idx] = e * 0.92;
            ctx.globalAlpha = Math.min(1, e * 1.4);
            ctx.fillStyle = e > 0.6 ? CREST : e > 0.3 ? HOVER : FIELD[2];
            ctx.fillRect(x, y, s, s);
            ctx.globalAlpha = 1;
            if (e > 0.5) continue;
          }
          // static scatter: sparse in the middle, denser towards the edges and the bottom
          const xn = Math.abs(x / w - 0.5) * 2;
          let p = 0.01 + 0.3 * yn ** 5 + 0.22 * xn ** 4;
          if (xn < 0.55 && yn > 0.18 && yn < 0.8) p *= 0.12; // keep the middle clear for the text
          const r = hash(i, j);
          if (r >= p) continue;
          let tone = r < p * 0.05 ? 2 : r < p * 0.28 ? 1 : 0;
          // a few twinkle
          const tw = hash(j, i);
          let a = 0.85;
          if (tw < 0.08) {
            const k = 0.5 + 0.5 * Math.sin(t / (700 + tw * 9000) + tw * 40);
            a = 0.35 + 0.65 * k;
            if (k > 0.92) tone = Math.min(2, tone + 1);
          }
          ctx.globalAlpha = a;
          ctx.fillStyle = FIELD[tone];
          ctx.fillRect(x, y, s, s);
          ctx.globalAlpha = 1;
        }
      }

      // click ripples: a square ring of pixels running outwards, fading as it goes
      for (let k = ripples.length - 1; k >= 0; k--) {
        const rp = ripples[k];
        const radius = ((t - rp.t) / 1000) * 24;
        if (radius > 22) {
          ripples.splice(k, 1);
          continue;
        }
        live = true;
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

      // the wordmark, brightened near the pointer
      const pr = 6 * c;
      for (const m of mark) {
        const x = ox + m.x * c;
        const y = oy + m.y * c;
        let color = m.color;
        if (pointer.inside) {
          const d = Math.hypot(x + c / 2 - pointer.x, y + c / 2 - pointer.y);
          if (d < pr) {
            const lift = d < pr * 0.45 ? 2 : 1;
            const b = BANDS.indexOf(m.color);
            color = BANDS[Math.max(0, b - lift)];
          }
        }
        ctx.fillStyle = color;
        ctx.fillRect(x, y, c + 0.5, c + 0.5);
      }
      return live;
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
      start();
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
      start();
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
