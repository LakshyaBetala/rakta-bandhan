/** One drawing per page, all made of the same thread. */
export interface Drawing {
  box: [width: number, height: number];
  /** Lines in the order they are drawn. The first carries the pulse. */
  lines: { d: string; tone?: 'light' | 'gold' | 'pink' }[];
  dots?: { x: number; y: number; r: number; gold?: boolean }[];
  /** A shape that fills with gold once the thread has reached it. */
  fill?: string;
}

const n = (v: number) => +v.toFixed(1);
const through = (points: [number, number][]) => 'M' + points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L');

/** Vision: a request leaves a phone and arrives as a drop of blood. */
const drop = 'C425 232 392 198 392 160C392 112 445 92 470 36C495 92 548 112 548 160C548 198 515 232 470 232';
const route: Drawing = {
  box: [600, 490],
  lines: [
    { d: `M172 330H68A28 28 0 0 1 40 302V68A28 28 0 0 1 68 40H172A28 28 0 0 1 200 68V302C200 350 120 350 120 400C120 480 215 470 260 420C300 375 320 310 380 320C450 332 400 450 480 455C570 460 585 350 545 290C525 260 505 232 470 232${drop}` },
    { d: 'M100 68H140' },
  ],
  fill: `M470 232${drop}Z`,
};

/** How it works: one line draws both people, with a loop for each of the five steps between them. */
const head = (x: number) => `C${x - 30} 215 ${x - 14} 212 ${x - 20} 188C${x - 74} 158 ${x - 62} 62 ${x} 62C${x + 62} 62 ${x + 74} 158 ${x + 20} 188C${x + 14} 212 ${x + 30} 215 `;
const loops = Array.from({ length: 5 }, (_, i) => 262 + i * 84).map((x) => `C${x + 74} 246 ${x + 88} 146 ${x + 42} 146C${x - 4} 146 ${x + 10} 246 ${x + 84} 246`).join('');
const tie: Drawing = {
  box: [940, 310],
  lines: [{ d: `M10 300C10 236 60 222 84 218${head(115)}150 219C196 226 220 246 262 246${loops}C724 246 750 226 794 219${head(825)}856 218C880 222 930 236 930 300` }],
};

/** Partner: four loose threads twist into the cord of a rakhi, with a drop at its heart. */
const rope: Drawing = {
  box: [620, 340],
  lines: ([undefined, 'light', 'gold', 'pink'] as const).map((tone, i) => ({
    tone,
    d: through(
      Array.from({ length: 106 }, (_, k) => {
        const x = 10 + k * 3.9;
        const join = Math.min(1, x / 270);
        const ease = join * join * (3 - 2 * join);
        return [x, 170 + (i - 1.5) * 92 * (1 - ease) + 30 * ease * Math.sin(x / 24 + (i * Math.PI) / 2)];
      }),
    ),
  })),
  dots: [
    ...[0, 1, 2, 3].map((i) => ({ x: 10, y: 170 + (i - 1.5) * 92, r: 9 })),
    ...Array.from({ length: 16 }, (_, i) => ({ x: n(512 + 92 * Math.cos((i * Math.PI) / 8)), y: n(170 + 92 * Math.sin((i * Math.PI) / 8)), r: i % 2 ? 8 : 13, gold: i % 2 === 0 })),
  ],
  fill: 'M512 108C524 134 556 154 556 184A44 40 0 0 1 468 184C468 154 500 134 512 108Z',
};

/** Page not found: the thread has snapped. */
const snap: Drawing = {
  box: [600, 400],
  lines: [
    { d: 'M0 70C150 70 130 250 236 232' },
    { d: 'M236 232C262 226 268 206 288 204' },
    { d: 'M236 232C262 230 276 238 292 232' },
    { d: 'M236 232C258 238 262 254 278 262' },
    { d: 'M600 330C470 330 480 150 386 172' },
    { d: 'M386 172C364 178 356 162 338 164' },
    { d: 'M386 172C362 176 352 188 334 188' },
    { d: 'M386 172C366 184 366 200 350 208' },
  ],
};

/** Give blood: ninety beads on a thread that winds outward into a drop, a day at a time. */
const arm = (turn: number): [number, number] => {
  const up = Math.max(0, -Math.sin(turn));
  const r = (26 + turn * 7) * (1 + 0.42 * up ** 7);
  return [250 + r * Math.cos(turn), 372 + r * Math.sin(turn)];
};
const beads: [number, number][] = [];
const coilLine: [number, number][] = [];
{
  const TURNS = Math.PI * 9.5;
  const steps = Array.from({ length: 6001 }, (_, i) => arm((i / 6000) * TURNS));
  const far = [0];
  for (let i = 1; i < steps.length; i++) far.push(far[i - 1] + Math.hypot(steps[i][0] - steps[i - 1][0], steps[i][1] - steps[i - 1][1]));
  for (let i = 0, day = 0; i < steps.length; i++) {
    if (i % 24 === 0) coilLine.push(steps[i]);
    if (far[i] >= (day * far[6000]) / 89 - 1e-6) {
      beads.push(steps[i]);
      day++;
    }
  }
}
const coil: Drawing = {
  box: [500, 620],
  lines: [{ d: through(coilLine) }],
  dots: beads.map(([x, y], i) => ({ x: n(x), y: n(y), r: i === 89 ? 19 : 6.5, gold: i === 89 })),
};

/** The club: 51 members as 51 stars. Joined by the thread, some of them make a drop. The gold one is the president. */
const outline: [number, number][] = [[300, 60], [352, 150], [408, 232], [446, 322], [430, 412], [372, 474], [300, 494], [228, 474], [170, 412], [154, 322], [192, 232], [248, 150]];
const sky: [number, number][] = [...outline];
{
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  while (sky.length < 51) {
    const star: [number, number] = [n(12 + random() * 576), n(12 + random() * 536)];
    if (sky.every((s) => Math.hypot(s[0] - star[0], s[1] - star[1]) > 44)) sky.push(star);
  }
}
const stars: Drawing = {
  box: [600, 560],
  lines: [{ d: through(outline) + 'Z' }],
  dots: sky.map(([x, y], i) => ({ x, y, r: i === 0 ? 15 : i < outline.length ? 7 : 2.8 + (i % 3) * 1.3, gold: i === 0 })),
};

export const DRAWINGS = { route, tie, rope, snap, coil, stars };
