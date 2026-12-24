/** The drop on the home page: eight bundles of thread, one per blood group, wound around a drop. */
export const PLIES = 3;
export const TURNS = 1.1;

/** Where a thread is, tip (u = 0) to base (u = 1). scripts/skein.ts has the same shape in its shader. */
export function windAt(u: number, strand: number): [x: number, y: number, z: number] {
  const f = u * Math.PI;
  const r = 0.035 + Math.sin(f) * Math.sin(f / 2) ** 1.7;
  const a = Math.PI * 2 * (strand / (8 * PLIES) + TURNS * u);
  return [r * Math.cos(a), Math.cos(f), r * Math.sin(a)];
}

/** The front of the drop as flat paths, for browsers that cannot draw it in 3D. */
export function flatSkein(): string[] {
  return Array.from({ length: 8 * PLIES }, (_, s) => {
    let d = '';
    let pen = false;
    for (let k = 0; k <= 32; k++) {
      const [x, y, z] = windAt(k / 32, s);
      if (z > -0.02) d += `${pen ? 'L' : 'M'}${Math.round(200 + x * 180)} ${Math.round(220 - y * 180)}`;
      pen = z > -0.02;
    }
    return d;
  });
}
