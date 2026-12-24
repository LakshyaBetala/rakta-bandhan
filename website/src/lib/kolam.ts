/**
 * A sikku kolam: one line that winds around every dot of a cols x rows grid and
 * comes back to where it began. It is a single line only when cols and rows
 * share no factor, so 5 x 7 works and 4 x 6 does not.
 */
export type Knot = [x: number, y: number, dx: number, dy: number];

export function kolam(cols: number, rows: number): Knot[] {
  const knots: Knot[] = [];
  let [x, y, dx, dy] = [0.5, 0, 1, 1];
  do {
    const wall = x === 0 || x === cols;
    const edge = y === 0 || y === rows;
    // Along the border at the rim, diagonally through the gaps between dots.
    knots.push([x, y, wall ? 0 : edge ? dx : dx * Math.SQRT1_2, edge ? 0 : wall ? dy : dy * Math.SQRT1_2]);
    x += dx / 2;
    y += dy / 2;
    if (x === 0 || x === cols) dx = -dx;
    if (y === 0 || y === rows) dy = -dy;
  } while (!(x === 0.5 && y === 0));
  return knots;
}

/** One cell is 100 units wide: browsers measure tiny curves too roughly, and the line would not close. */
export const CELL = 100;
const n = (v: number) => +(v * CELL).toFixed(1);

/** The line as an SVG path. move shifts each knot by [x, y]. */
export function kolamPath(knots: Knot[], move: (k: Knot) => [number, number] = () => [0, 0]): string {
  const at = knots.map((k) => {
    const [mx, my] = move(k);
    return [k[0] + mx, k[1] + my, k[2] * 0.28, k[3] * 0.28];
  });
  let d = `M${n(at[0][0])} ${n(at[0][1])}`;
  at.forEach((a, i) => {
    const b = at[(i + 1) % at.length];
    d += `C${n(a[0] + a[2])} ${n(a[1] + a[3])} ${n(b[0] - b[2])} ${n(b[1] - b[3])} ${n(b[0])} ${n(b[1])}`;
  });
  return d;
}
