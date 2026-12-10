// The LIMITLESS pixel wordmark: 10 rows tall, 2-cell strokes, shaded in bands from
// light (top) to dark (bottom). The hero canvas paints it onto its pixel grid; the SVG
// below is the server-rendered stand-in shown until the canvas has painted.

const glyphs: Record<string, string[]> = {
  L: ["11.....", "11.....", "11.....", "11.....", "11.....", "11.....", "11.....", "11.....", "1111111", "1111111"],
  I: ["111111", "111111", "..11..", "..11..", "..11..", "..11..", "..11..", "..11..", "111111", "111111"],
  M: [
    "11......11",
    "111....111",
    "1111..1111",
    "11.1111.11",
    "11..11..11",
    "11......11",
    "11......11",
    "11......11",
    "11......11",
    "11......11",
  ],
  T: ["11111111", "11111111", "...11...", "...11...", "...11...", "...11...", "...11...", "...11...", "...11...", "...11..."],
  E: ["1111111", "1111111", "11.....", "11.....", "111111.", "111111.", "11.....", "11.....", "1111111", "1111111"],
  S: [".111111", "1111111", "11.....", "11.....", "111111.", ".111111", ".....11", ".....11", "1111111", "111111."],
};

export const ROWS = 10;
/** Band colours, top to bottom (Ristretto field: crest, hover, lit, mid, dim). */
export const BANDS = ["#fad4c9", "#f7af9b", "#f38d70", "#a05f4d", "#5a3830"];
export const bandOf = (row: number) => BANDS[Math.min(BANDS.length - 1, Math.floor((row % (ROWS + 1)) / 2))];

/** One line per entry; lines are stacked with one empty row between them. */
export function layout(lines: string[]) {
  const cells: { x: number; y: number }[] = [];
  let cols = 0;
  lines.forEach((word, li) => {
    let x = 0;
    for (const ch of word) {
      const g = glyphs[ch];
      g.forEach((row, y) => [...row].forEach((on, i) => on === "1" && cells.push({ x: x + i, y: li * (ROWS + 1) + y })));
      x += g[0].length + 2;
    }
    cols = Math.max(cols, x - 2);
  });
  // centre shorter lines
  const widths = lines.map((w) => [...w].reduce((n, ch) => n + glyphs[ch][0].length + 2, -2));
  for (const c of cells) {
    const li = Math.floor(c.y / (ROWS + 1));
    c.x += Math.floor((cols - widths[li]) / 2);
  }
  return { cells, cols, rows: lines.length * (ROWS + 1) - 1 };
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
        <rect key={i} x={c.x} y={c.y} width={1} height={1} fill={bandOf(c.y)} />
      ))}
    </svg>
  );
}
