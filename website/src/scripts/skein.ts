import { GROUPS, answer, donorsFor, patientsFor, type Group } from '../lib/blood';
import { PLIES, TURNS } from '../lib/skein';

const VERTEX = `
precision highp float;
attribute vec3 a;
uniform float slack[8], tone[8];
uniform float spin, time, aspect;
varying vec3 vNormal, vColor;
varying float vDepth, vPly;
const float TAU = 6.2831853;

vec3 wind(float u, float s, float loose) {
  float up = max(0., -u), v = clamp(u, 0., 1.), f = v * TAU * .5;
  float r = .035 + sin(f) * pow(sin(f * .5), 1.7);
  float ends = smoothstep(0., .3, v) * smoothstep(1., .75, v);
  r *= 1. + loose * ends * (.2 + .09 * sin(u * 8. + s * 1.7 + time * .8));
  float turn = TAU * (s / ${8 * PLIES}. + ${TURNS} * v - up * 5.) + spin + loose * ends * .16 * sin(u * 6. + s * 2.3);
  return vec3(r * .94 * cos(turn), 1.08 * cos(f) + up * 4., r * .94 * sin(turn));
}

void main() {
  int g = int(floor(a.z / ${PLIES}. + .01));
  float loose = 0., t = 1.;
  for (int i = 0; i < 8; i++) if (i == g) { loose = slack[i]; t = tone[i]; }
  float v = clamp(a.x, 0., 1.);
  vec3 p = wind(a.x, a.z, loose);
  vec3 along = normalize(wind(a.x + .004, a.z, loose) - wind(a.x - .004, a.z, loose));
  vec3 out1 = normalize(vec3(p.x, 0., p.z));
  out1 = normalize(out1 - along * dot(out1, along));
  vec3 out2 = cross(along, out1);
  vec3 n = out1 * cos(a.y) + out2 * sin(a.y);
  float thick = .066 * mix(.34, 1., smoothstep(0., .34, v)) * mix(.45, 1., smoothstep(1., .82, v)) * mix(1., .5, clamp(1. - t, 0., 1.));
  p += n * thick;
  // Seen from a little below, the way you look at something hanging.
  float c = cos(-.14), s = sin(-.14);
  p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
  vNormal = vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c);
  vDepth = p.z;
  vPly = a.x * 210. + a.y * 2.;
  vec3 pale = vec3(1.0, .84, .72), red = vec3(.80, .115, .075), gold = vec3(.93, .64, .17);
  vColor = t < 1. ? mix(pale, red, t) : mix(red, gold, t - 1.);
  float far = 5.2 - p.z;
  gl_Position = vec4(p.x * 4. / aspect, (p.y - .08) * 4., (far - 5.) * .5 * far / 3., far);
}`;

const FRAGMENT = `
precision mediump float;
varying vec3 vNormal, vColor;
varying float vDepth, vPly;
void main() {
  vec3 n = normalize(vNormal), l = normalize(vec3(-.45, .65, .75));
  float light = .5 + .5 * dot(n, l);
  float shine = pow(max(0., dot(n, normalize(l + vec3(0., 0., 1.)))), 26.);
  vec3 c = vColor * (.36 + .86 * light * light) * (.88 + .12 * sin(vPly));
  c *= mix(.62, 1., smoothstep(-.7, .35, vDepth));
  gl_FragColor = vec4(c + shine * .3, 1.);
}`;

const SEGMENTS = 150;
const SIDES = 7;

const root = document.getElementById('skein')!;
const canvas = root.querySelector('canvas')!;
const form = root.querySelector('form')!;
const line = document.getElementById('skein-answer')!;
const write = document.querySelector<HTMLAnchorElement>('[data-write]')!;
const still = matchMedia('(prefers-reduced-motion: reduce)');

// Every thread starts loose and pulls tight as the page opens.
const threads = GROUPS.map(() => ({ slack: still.matches ? 0 : 2.6, speed: 0, goal: 0, tone: 1, to: 1 }));
let draw = () => {};

function choose() {
  const picked = new FormData(form);
  const group = picked.get('group') as Group | null;
  const side = picked.get('side') as 'give' | 'need';
  if (!group) return;
  const matches: readonly Group[] = side === 'need' ? donorsFor(group) : patientsFor(group);
  GROUPS.forEach((g, i) => {
    const on = matches.includes(g);
    threads[i].goal = on ? 0 : 1;
    threads[i].to = g === group ? 2 : on ? 1 : 0;
  });
  for (const label of form.querySelectorAll<HTMLElement>('[data-group]')) label.classList.toggle('on', matches.includes(label.dataset.group as Group));
  line.textContent = answer(side, group);
  // The request writer opens with the group already filled in.
  write.href = side === 'need' ? `/need-blood#group=${encodeURIComponent(group)}` : '/need-blood#write';
  draw();
}

function start(gl: WebGLRenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return; // The flat drawing stays.
  gl.useProgram(program);

  const points: number[] = [];
  const faces: number[] = [];
  for (let s = 0; s < 8 * PLIES; s++) {
    for (let k = 0; k <= SEGMENTS; k++) {
      for (let j = 0; j < SIDES; j++) {
        if (k < SEGMENTS) {
          const at = points.length / 3;
          const next = at - j + ((j + 1) % SIDES);
          faces.push(at, next, at + SIDES, next, next + SIDES, at + SIDES);
        }
        points.push(-0.3 + (1.3 * k) / SEGMENTS, (j / SIDES) * Math.PI * 2, s);
      }
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 3, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = { slack: at('slack'), tone: at('tone'), spin: at('spin'), time: at('time'), aspect: at('aspect') };
  let spin = 0.4;
  let speed = 0;
  let last = 0;
  let scrolled = scrollY;
  let frame = 0;
  let held: number | null = null;

  const paint = (now: number) => {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1fv(uniforms.slack, threads.map((t) => t.slack));
    gl.uniform1fv(uniforms.tone, threads.map((t) => t.tone));
    gl.uniform1f(uniforms.spin, spin);
    gl.uniform1f(uniforms.time, now / 1000);
    gl.uniform1f(uniforms.aspect, canvas.width / canvas.height);
    gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);
  };
  const step = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.032);
    last = now;
    speed += (scrollY - scrolled) * 0.02;
    scrolled = scrollY;
    speed += (0.22 - speed) * Math.min(1, dt * 2.2);
    if (held === null) spin += speed * dt;
    for (const t of threads) {
      t.speed += (-90 * (t.slack - t.goal) - 9 * t.speed) * dt;
      t.slack += t.speed * dt;
      t.tone += (t.to - t.tone) * Math.min(1, dt * 7);
    }
    paint(now);
    frame = requestAnimationFrame(step);
  };

  // Someone who asked for less motion gets one picture per choice.
  draw = () => {
    if (!still.matches) return;
    for (const t of threads) [t.slack, t.tone] = [t.goal, t.to];
    paint(0);
  };

  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    gl.viewport(0, 0, canvas.width, canvas.height);
    paint(last);
  }).observe(canvas);

  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (!entry.isIntersecting || still.matches) return draw();
    last = performance.now();
    scrolled = scrollY;
    frame = requestAnimationFrame(step);
  }).observe(canvas);

  canvas.addEventListener('pointerdown', (e) => {
    held = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (held === null) return;
    const turn = (held - e.clientX) * 0.009;
    spin += turn;
    speed = turn * 40;
    held = e.clientX;
    draw();
  });
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => (held = null));
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('live'));
  root.classList.add('live');
}

const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
if (gl) start(gl);
form.addEventListener('change', choose);
choose(); // The browser may have kept a choice from before a reload.
