// Geometry. Hero pieces are plotted at their measured positions in the key art (1326 x 852 px),
// in units of 100 px with the origin where the art's two axes cross.
import G from './glyphs.js';

const A = (x, y) => [(x - 645) / 100, (396 - y) / 100];
export const TAU = Math.PI * 2;

function poly(pts, closed = false, part = 0, tOf = null) {
  const p = closed ? [...pts, pts[0]] : pts, len = [0];
  for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], (p[i][2] || 0) - (p[i - 1][2] || 0)));
  const T = len[len.length - 1] || 1, rows = [];
  for (let i = 1; i < p.length; i++) rows.push([p[i - 1][0], p[i - 1][1], p[i - 1][2] || 0, p[i][0], p[i][1], p[i][2] || 0, tOf ? tOf(i - 1) : len[i - 1] / T, tOf ? tOf(i) : len[i] / T, part]);
  return rows;
}
const tri = (pts, part = 0, t = 0) => pts.map(p => [p[0], p[1], p[2] || 0, t, part]);
const quad = (x, y, w, h, t = 0, part = 0) => tri([[x, y], [x + w, y], [x + w, y + h], [x, y], [x + w, y + h], [x, y + h]], part, t);

function spline(p, n = 14) {
  const o = []; const g = i => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  o.push(p[p.length - 1]); return o;
}
const circle = (r = 1, n = 64, a0 = 0, a1 = TAU) => Array.from({ length: n + (a1 - a0 < TAU ? 1 : 0) }, (_, i) => [Math.cos(a0 + (a1 - a0) * i / n) * r, Math.sin(a0 + (a1 - a0) * i / n) * r]);
const pts = a => a.map(p => A(...p));

// letters: character, left edge, cap-top, width, all measured from the art
const CAP = 2.64;
export const LETTERS = [['L', 209, 115, 173], ['I', 395, 115, 63], ['M', 478, 115, 295], ['I', 793, 115, 63], ['T', 867, 115, 223], ['L', 241, 423, 173], ['E', 427, 423, 184], ['S', 623, 423, 215], ['S', 842, 423, 216]]
  .map(([ch, x, y, w]) => { const [X, Y] = A(x, y + 264), W = w / 100; return { ch, x: X, y: Y, w: W, h: CAP, cx: X + W / 2, cy: Y + CAP / 2, sx: W / G[ch].w }; });
export const CENTRES = new Float32Array(20); LETTERS.forEach((l, i) => { CENTRES[i * 2] = l.cx; CENTRES[i * 2 + 1] = l.cy; });

export function build(gl) {
  const B = {}, pairs = f => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };

  // single glyphs, cap height 1, origin at the left of the ink on the baseline
  B.glyph = {};
  for (const [ch, g] of Object.entries(G)) B.glyph[ch] = { w: g.w, line: gl.lineBatch(g.c.flatMap(c => poly(pairs(c), true))), fill: gl.fillBatch(tri(pairs(g.t))) };

  const lr = [], fr = [];
  LETTERS.forEach((l, i) => {
    const m = ([x, y]) => [l.x + x * l.sx, l.y + y * l.h];
    G[l.ch].c.forEach(c => lr.push(...poly(pairs(c).map(m), true, i))); fr.push(...tri(pairs(G[l.ch].t).map(m), i));
  });
  B.word = gl.lineBatch(lr); B.wordFill = gl.fillBatch(fr);

  // axes and arrowheads
  B.axes = gl.lineBatch([...poly([A(-1400, 396), A(1300, 396)]), ...poly([A(645, 396), A(645, 28)]), ...poly([A(645, 396), A(645, 816)])]);
  B.heads = gl.fillBatch([...tri(pts([[1308, 396], [1290, 387], [1290, 405]])), ...tri(pts([[645, 18], [636, 36], [654, 36]])), ...tri(pts([[645, 826], [636, 807], [654, 807]]))]);
  B.marksTL = gl.lineBatch([...poly(pts([[75, 122], [420, 122]])), ...poly(pts([[34, 241], [102, 241]])), ...poly(pts([[34, 255], [82, 255]])), ...poly(pts([[34, 269], [92, 269]]))]);
  B.marksTR = gl.lineBatch([...poly(pts([[1062, 71], [1253, 71]])), ...poly(pts([[1267, 71], [1253, 64], [1253, 78]]), true), ...poly(pts([[1050, 197], [1138, 98]]))]);
  B.headTR = gl.fillBatch(tri(pts([[1147, 87], [1141, 102], [1131, 93]])));
  B.marksBL = gl.lineBatch([...poly(pts([[68, 773], [68, 701]])), ...poly(pts([[68, 687], [61, 701], [75, 701]]), true), ...poly(pts([[68, 773], [157, 773]])), ...poly(pts([[171, 773], [157, 766], [157, 780]]), true)]);
  B.marksBR = gl.lineBatch([...poly(pts([[1164, 602], [1202, 602], [1202, 629], [1164, 629]]), true), ...poly(pts([[1070, 692], [1207, 784]])), ...poly(circle(.1, 28).map(([x, y]) => { const c = A(1215, 790); return [c[0] + x, c[1] + y]; }), true)]);
  B.dash = gl.lineBatch([0, 1, 2, 3, 4].flatMap(i => poly(pts([[531 + i * 10.6, 37 - i * 5.2], [537 + i * 10.6, 34 - i * 5.2]]))));
  B.sq = [1129.5, 1144.5, 1160].map(x => gl.fillBatch(quad(...A(x, 310.5), .09, .09)));
  B.tick = gl.lineBatch(poly(pts([[68, 447], [68, 628]])));

  B.sine = gl.lineBatch(poly(B.sinePts = spline(pts([[120, 327], [170, 270], [230, 222], [300, 190], [375, 178], [450, 190], [520, 224], [590, 285], [640, 340], [684, 396], [740, 470], [800, 535], [870, 585], [940, 612], [1015, 621], [1090, 608], [1160, 575], [1215, 533]]))));
  B.log = gl.lineBatch(poly(spline(pts([[171, 601], [260, 540], [350, 489], [450, 438], [550, 398], [645, 364], [750, 330], [880, 293], [1000, 264], [1147, 224]]))));

  const field = []; for (let j = 0; j < 15; j++) for (let i = 0; i < 100; i++) field.push([i / 100, j / 7 - 1, 0, (i + 1) / 100, j / 7 - 1, 0, i / 100, (i + 1) / 100, 0]);
  B.field = gl.lineBatch(field);

  // the 2:1 isometric hexagon in the art, unit apex height
  B.hexPts = [[0, 1], [1.007, .501], [1.007, -.501], [0, -1], [-1.007, -.501], [-1.007, .501]];
  B.hex = gl.lineBatch(poly(B.hexPts, true)); B.hexFill = gl.fillBatch(B.hexPts.flatMap((p, i) => tri([[0, 0], p, B.hexPts[(i + 1) % 6]])));

  const gr = []; for (let i = 0; i <= 11; i++) gr.push(...poly(pts([[856 + i * 17, 53], [856 + i * 17, 257]]))); for (let i = 0; i <= 12; i++) gr.push(...poly(pts([[856, 53 + i * 17], [1043, 53 + i * 17]])));
  B.grid = gl.lineBatch(gr);
  const q = circle(1, 48, 0, TAU / 4); B.quarter = gl.fillBatch(q.slice(1).flatMap((p, i) => tri([[0, 0], q[i], p])));
  B.quarterAt = A(993, 107);
  const d = circle(1, 96); B.disc = gl.fillBatch(d.flatMap((p, i) => tri([[0, 0], p, d[(i + 1) % 96]]))); B.ring = gl.lineBatch(poly(d, true));
  B.seg = gl.lineBatch(poly([[0, 0], [1, 0]])); B.arrow = gl.fillBatch(tri([[0, 0], [-1, .5], [-1, -.5]])); B.box = gl.fillBatch(quad(0, 0, 1, 1));

  // cube with side 2. Edges for the closed form, faces (with nested squares) for the open one
  const c = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  B.cube = gl.lineBatch([[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].flatMap(([a, b]) => poly([c[a], c[b]])));
  const face = (f, s) => { const p = [[-s, -s], [s, -s], [s, s], [-s, s]]; return p.map(([a, b]) => f === 0 ? [1, a, b] : f === 1 ? [a, 1, b] : [a, b, 1]); };
  B.face = [0, 1, 2].map(f => ({ line: gl.lineBatch(poly(face(f, 1), true)), inner: gl.lineBatch([.86, .72, .58, .44, .3].flatMap(s => poly(face(f, s), true))), fill: gl.fillBatch(tri([0, 1, 2, 0, 2, 3].map(i => face(f, 1)[i]))) }));

  // day curve: hours -4..52
  const H0 = B.H0 = -4, H1 = B.H1 = 52, step = .125, day = k => { const r = []; for (let h = H0; h < H1; h += step) r.push([h, k, 0, h + step, k, 0, (h - H0) / (H1 - H0), (h + step - H0) / (H1 - H0), 0]); return r; };
  B.day = gl.lineBatch(day(1)); const hm = []; for (let i = 0; i < 13; i++) hm.push(...day(.86 - i * .155)); B.dayField = gl.lineBatch(hm);

  const wv = []; for (let i = 0; i < 220; i++) wv.push([i / 110 - 1, 0, 0, (i + 1) / 110 - 1, 0, 0, i / 220, (i + 1) / 220, 0]); B.wave = gl.lineBatch(wv);

  // 350 registrations, 25 across, in order
  const cl = [], cf = [], s = .82; for (let i = 0; i < 350; i++) { const x = i % 25 - 12.5 + (1 - s) / 2, y = 6 - Math.floor(i / 25) + (1 - s) / 2, t = i / 349; cl.push(...poly([[x, y], [x + s, y], [x + s, y + s], [x, y + s]], true, 0, () => t)); cf.push(...quad(x, y, s, s, t)); }
  B.cells = gl.lineBatch(cl); B.cellFill = gl.fillBatch(cf);
  return B;
}
