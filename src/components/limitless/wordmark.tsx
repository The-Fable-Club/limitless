// The LIMITLESS pixel wordmark, drawn the way omarchy.org draws its own: tall letters
// (16 cells) with 3-cell strokes and stepped corners, shaded in bands from light at the
// top to dark at the bottom. The hero canvas paints and animates it on its pixel grid;
// the SVG below is the server-rendered stand-in shown until the canvas has painted.

const glyphs: Record<string, string[]> = {
  L: [
    "###....", "###....", "###....", "###....", "###....", "###....", "###....", "###....",
    "###....", "###....", "###....", "###....", "###....", "###....", "#######", ".######",
  ],
  I: [
    ".#####.", "#######", "..###..", "..###..", "..###..", "..###..", "..###..", "..###..",
    "..###..", "..###..", "..###..", "..###..", "..###..", "..###..", "#######", ".#####.",
  ],
  M: [
    ".###########.", "#############", "#############", "###..###..###", "###..###..###", "###..###..###",
    "###..###..###", "###..###..###", "###..###..###", "###..###..###", "###..###..###", "###..###..###",
    "###..###..###", "###..###..###", "###..###..###", "###..###..###",
  ],
  T: [
    "#########", "#########", "...###...", "...###...", "...###...", "...###...", "...###...", "...###...",
    "...###...", "...###...", "...###...", "...###...", "...###...", "...###...", "...###...", "...###...",
  ],
  E: [
    ".######", "#######", "###....", "###....", "###....", "###....", "###....", "######.",
    "######.", "###....", "###....", "###....", "###....", "###....", "#######", ".######",
  ],
  S: [
    ".######", "#######", "###....", "###....", "###....", "###....", "###....", "######.",
    ".######", "....###", "....###", "....###", "....###", "....###", "#######", "######.",
  ],
};

export const ROWS = 16;
const GAP = 2; // empty columns between letters
const LINE_GAP = 2; // empty rows between stacked lines

/** Band colours, light to dark (Ristretto field: crest, hover, lit, mid, dim). */
export const BANDS = ["#fad4c9", "#f7af9b", "#f38d70", "#a05f4d", "#5a3830"];
/** Resting band for a row of a letter (0..15), like omarchy's: 4 light, 2, 4 lit, 3, 3 dark. */
export const bandForRow = (r: number) => (r < 4 ? 0 : r < 6 ? 1 : r < 10 ? 2 : r < 13 ? 3 : 4);

export type Cell = { x: number; y: number; row: number; letter: number };

/** One line per entry; shorter lines are centred. */
export function layout(lines: string[]) {
  const widths = lines.map((w) => [...w].reduce((n, ch) => n + glyphs[ch][0].length + GAP, -GAP));
  const cols = Math.max(...widths);
  const cells: Cell[] = [];
  const letters: { x0: number; x1: number; y0: number }[] = [];
  lines.forEach((word, li) => {
    let x = Math.floor((cols - widths[li]) / 2);
    const y0 = li * (ROWS + LINE_GAP);
    for (const ch of word) {
      const g = glyphs[ch];
      const letter = letters.length;
      letters.push({ x0: x, x1: x + g[0].length, y0 });
      g.forEach((row, r) => [...row].forEach((on, i) => on === "#" && cells.push({ x: x + i, y: y0 + r, row: r, letter })));
      x += g[0].length + GAP;
    }
  });
  return { cells, letters, cols, rows: lines.length * (ROWS + LINE_GAP) - LINE_GAP };
}

export const WIDE = ["LIMITLESS"];
export const STACKED = ["LIMIT", "LESS"];

/** `measure` marks the hero's copy: the canvas sizes its grid from it, then hides it. */
export function WordmarkSvg({ lines, className, measure }: { lines: string[]; className?: string; measure?: boolean }) {
  const { cells, cols, rows } = layout(lines);
  return (
    <svg
      viewBox={`0 0 ${cols} ${rows}`}
      className={className}
      shapeRendering="crispEdges"
      aria-hidden
      {...(measure ? { "data-wordmark": "", "data-lines": lines.join(",") } : {})}
    >
      {cells.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width={1.02} height={1.02} fill={BANDS[bandForRow(c.row)]} />
      ))}
    </svg>
  );
}
