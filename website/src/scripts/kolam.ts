import { kolam, kolamPath } from '../lib/kolam';

/** Each kolam breathes at rest, and its line leans away from the pointer. */
const still = matchMedia('(prefers-reduced-motion: reduce)');

for (const svg of document.querySelectorAll<SVGSVGElement>('svg[data-kolam]')) {
  const [cols, rows] = svg.dataset.kolam!.split(' ').map(Number);
  const knots = kolam(cols, rows);
  const lines = svg.querySelectorAll('path');
  let to = [-9, -9];
  let at = [-9, -9];
  let force = 0;
  let near = false;
  let frame = 0;

  const draw = (now: number) => {
    force += ((near ? 1 : 0) - force) * 0.1;
    at = at.map((v, i) => v + (to[i] - v) * 0.18);
    const t = now / 1400;
    const d = kolamPath(knots, ([x, y]) => {
      const [ax, ay] = [x - at[0], y - at[1]];
      const away = Math.hypot(ax, ay) || 1;
      const push = (force * 0.42 * Math.exp(-away * away * 0.9)) / away;
      return [ax * push + 0.03 * Math.sin(t + y * 1.3), ay * push + 0.03 * Math.cos(t + x * 1.1)];
    });
    for (const line of lines) line.setAttribute('d', d);
    frame = requestAnimationFrame(draw);
  };

  svg.parentElement!.addEventListener('pointermove', (e) => {
    const box = svg.getBoundingClientRect();
    to = [((e.clientX - box.left) / box.width) * cols, ((e.clientY - box.top) / box.height) * rows];
    if (!near && force < 0.05) at = to;
    near = true;
  });
  svg.parentElement!.addEventListener('pointerleave', () => (near = false));

  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting && !still.matches) frame = requestAnimationFrame(draw);
  }).observe(svg);
}
