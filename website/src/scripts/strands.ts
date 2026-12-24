import { strandPath, strandPoints } from '../lib/loom';

/** The strands behind the portrait: they breathe at rest, and twang when a pointer or a scroll crosses them. */
const section = document.getElementById('president')!;
const svg = section.querySelector('svg')!;
const strands = [...svg.querySelectorAll('path')].map((path, i) => ({ path, i, pull: 0, speed: 0 }));
const still = matchMedia('(prefers-reduced-motion: reduce)');

let frame = 0;
let last = 0;
let scrolled = scrollY;

function step(now: number) {
  const dt = Math.min((now - last) / 1000, 0.032);
  last = now;
  const jolt = Math.max(-60, Math.min(60, scrollY - scrolled));
  scrolled = scrollY;
  for (const s of strands) {
    s.speed += jolt * (s.i < 4 ? -1.4 : 1.4) + (-120 * s.pull - 5 * s.speed) * dt;
    s.pull += s.speed * dt;
    s.path.setAttribute('d', strandPath(s.i, s.pull + 5 * Math.sin(now / 1500 + s.i * 0.8)));
  }
  frame = requestAnimationFrame(step);
}

/** Where a strand is, left to right, at a given height. */
function across(i: number, y: number) {
  const p = strandPoints(i);
  const at = (t: number, k: 0 | 1) =>
    (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t ** 2 * p[2][k] + t ** 3 * p[3][k];
  let t = 0;
  while (t < 1 && at(t, 1) < y) t += 0.04;
  return at(t, 0);
}

let before: number | null = null;
section.addEventListener('pointermove', (e) => {
  const box = svg.getBoundingClientRect();
  const x = ((e.clientX - box.left) / box.width) * 800;
  const y = ((e.clientY - box.top) / box.height) * 100;
  if (before !== null && y < 90) {
    for (const s of strands) {
      const at = across(s.i, y);
      if (at > before !== at > x) s.speed += Math.max(-420, Math.min(420, (x - before) * 24));
    }
  }
  before = x;
});
section.addEventListener('pointerleave', () => (before = null));

new IntersectionObserver(([entry]) => {
  cancelAnimationFrame(frame);
  if (!entry.isIntersecting || still.matches) return;
  last = performance.now();
  scrolled = scrollY;
  frame = requestAnimationFrame(step);
}).observe(section);
