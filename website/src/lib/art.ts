import { DROP } from './loom.ts';

/**
 * The site's drawings: flat shapes in the site's colours, one per subject, none
 * of them moving. Covers are 400 x 300 and carry the file name of their article.
 */
const R = '#b81e14';
const L = '#d8402f';
const M = '#8e170f';
const D = '#4a0d08';
const G = '#e0a030';
const C = '#fff9f5';
const S = '#f5ede1';
const P = '#f3c3b3';

const times = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
const n = (v: number) => +v.toFixed(1);
const drop = (x: number, y: number, s: number, fill: string, more = '') =>
  `<path transform="translate(${n(x - 20 * s)} ${n(y - 24 * s)}) scale(${s})" d="${DROP}" fill="${fill}" ${more}/>`;
const line = (d: string, c: string, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x: number, y: number, r: number, c: string) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const rect = (x: number, y: number, w: number, h: number, c: string, r = 0) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${c}"/>`;
const shape = (d: string, c: string) => `<path d="${d}" fill="${c}"/>`;
const text = (x: number, y: number, size: number, c: string, t: string) => `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle">${t}</text>`;
const ground = (c: string) => rect(0, 0, 400, 300, c);
const bag = (x: number, y: number, s: number, edge: string, blood: string) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${shape('M4 44Q15 38 26 44T48 44T70 44T76 44V74Q76 96 56 98H24Q4 96 4 74Z', blood)}${line('M30 8V0H50V8M14 8H66Q76 8 76 18V74Q76 96 56 98H24Q4 96 4 74V18Q4 8 14 8ZM40 98V124', edge, 4)}</g>`;

const covers = {
  // One O negative drop, tied to all the others.
  'who-can-give-blood-to-whom': () => {
    const at = (i: number) => [200 + 122 * Math.cos((i * 2 * Math.PI) / 7 - 1.57), 152 + 108 * Math.sin((i * 2 * Math.PI) / 7 - 1.57)];
    return ground(D) + times(7, (i) => line(`M200 160Q${n(200 + (at(i)[1] - 152) * 0.4)} ${n(152 - (at(i)[0] - 200) * 0.25)} ${n(at(i)[0])} ${n(at(i)[1])}`, P, 3)) + times(7, (i) => drop(at(i)[0], at(i)[1], 1, [L, G, C][i % 3])) + drop(200, 148, 2.9, L) + text(200, 178, 44, C, 'O−');
  },
  // The scale stops at the least a donor may weigh.
  'can-i-donate-blood-india': () =>
    ground(R) + shape('M70 214A130 130 0 0 1 330 214Z', C) + shape('M200 214V84A130 130 0 0 1 330 214Z', G) +
    times(17, (i) => { const a = Math.PI * ((i + 1) / 18); const r = i % 2 ? 106 : 112; return line(`M${n(200 - 122 * Math.cos(a))} ${n(214 - 122 * Math.sin(a))}L${n(200 - r * Math.cos(a))} ${n(214 - r * Math.sin(a))}`, D, 3); }) +
    line('M200 214V112', D, 7) + dot(200, 214, 15, D) + rect(46, 214, 308, 62, D, 16) + text(200, 258, 40, C, '45 kg'),
  'blood-request-message': () =>
    ground(G) + shape('M92 44H316A28 28 0 0 1 344 72V190A28 28 0 0 1 316 218H140L84 262V218A28 28 0 0 1 56 190V72A28 28 0 0 1 92 44Z', C) + drop(118, 124, 2, R) + text(118, 146, 26, C, 'B+') +
    rect(176, 88, 132, 13, D, 6) + rect(176, 116, 96, 13, P, 6) + rect(176, 144, 116, 13, P, 6) + line('M276 188l9 9 17-20M292 197l17-20', R, 5),
  // 120 days in a ring: the first 90, then the 30 more that women wait.
  'how-often-can-you-donate-blood': () =>
    ground(D) + times(120, (i) => { const a = (i * Math.PI) / 60 - Math.PI / 2; return line(`M${n(200 + 112 * Math.cos(a))} ${n(150 + 112 * Math.sin(a))}L${n(200 + 128 * Math.cos(a))} ${n(150 + 128 * Math.sin(a))}`, i < 90 ? C : G, 3); }) + drop(200, 146, 3.2, L),
  'bombay-blood-group': () =>
    ground(P) + drop(138, 146, 4.8, R) + text(138, 190, 104, C, 'O') + drop(264, 146, 4.8, G, `stroke="${P}" stroke-width="1.8"`) + text(254, 190, 104, D, 'O') + text(300, 200, 46, D, 'h'),
  // A hundred people, five of them negative.
  'negative-blood-groups-india': () => ground(M) + times(100, (i) => drop(47 + (i % 10) * 34, 28 + Math.floor(i / 10) * 27.2, 0.46, [13, 38, 56, 71, 94].includes(i) ? G : L)),
  'is-it-safe-to-donate-blood': () =>
    ground(P) + dot(200, 150, 128, S) + `<g transform="rotate(-30 200 150)">${rect(34, 106, 332, 88, R, 44)}${rect(150, 106, 100, 88, C)}${times(18, (i) => dot((i < 9 ? 76 : 280) + (i % 3) * 22, 128 + (Math.floor(i / 3) % 3) * 22, 3.6, P))}</g>` + drop(200, 148, 1.3, R),
  'organise-blood-donation-camp': () =>
    ground(G) + rect(0, 248, 400, 52, D) + rect(70, 140, 8, 112, D) + rect(322, 140, 8, 112, D) +
    times(7, (i) => shape(`M200 44L${60 + i * 40} 138A20 18 0 0 0 ${100 + i * 40} 138Z`, i % 2 ? C : R)) + line('M200 44V22', D, 5) + shape('M200 20H232L222 30L232 40H200Z', R) +
    rect(136, 216, 104, 12, R, 6) + line('M148 228V248M228 228V248', R, 6) + rect(136, 202, 30, 14, C, 7) + line('M268 248V176H288', D, 4) + bag(274, 176, 0.36, C, L),
  'platelet-donation-india': () =>
    ground(D) + [[70, 70, 46], [330, 66, 54], [205, 156, 62], [60, 232, 56], [338, 236, 48]].map(([x, y, r]) => dot(x, y, r, L) + dot(x, y, r * 0.5, R)).join('') +
    [[150, 50], [214, 40], [262, 112], [126, 128], [112, 176], [290, 170], [160, 246], [214, 258], [262, 226], [24, 150], [384, 152], [250, 74]].map(([x, y], i) => dot(x, y, 8 + (i % 3) * 2.5, G)).join(''),
  // The bell on the hospital's counter.
  'replacement-donor-blood': () =>
    ground(R) + rect(0, 216, 400, 84, D) + shape('M116 202A84 84 0 0 1 284 202Z', G) + rect(96, 202, 208, 16, C, 8) + rect(192, 102, 16, 20, C) + dot(200, 100, 13, C) +
    line('M92 150A118 118 0 0 1 130 96M308 150A118 118 0 0 0 270 96M62 134A152 152 0 0 1 108 68M338 134A152 152 0 0 0 292 68', P, 5) + line('M146 178A58 58 0 0 1 172 142', C, 6),
  'thalassaemia-blood-donation': () =>
    ground(P) + dot(76, 74, 26, C) + dot(108, 66, 34, C) + dot(142, 78, 24, C) + shape('M0 262Q110 214 230 262T400 250V300H0Z', G) +
    line('M272 196C250 250 190 170 150 208S110 204 98 210', R, 3) + shape('M272 30V104H214Z', R) + shape('M272 30V104H330Z', D) + shape('M214 104H272V196Z', C) + shape('M330 104H272V196Z', L) +
    drop(243, 220, 0.5, R) + drop(200, 204, 0.5, G) + drop(158, 204, 0.5, R) + line('M84 226L98 210', D, 7) + dot(74, 206, 13, D) + shape('M60 252Q60 220 76 220T92 252Z', R),
  'blood-charges-india': () =>
    ground(M) + `<g transform="rotate(-5 200 150)">${shape('M112 26H288V256' + times(8, (i) => `l-11 ${i % 2 ? 12 : 12} l-11 -12`) + 'Z', C)}${text(200, 124, 92, R, '₹')}${rect(136, 150, 74, 10, P, 5)}${rect(238, 150, 26, 10, D, 5)}${rect(136, 174, 56, 10, P, 5)}${rect(238, 174, 26, 10, D, 5)}${line('M136 202H264', D, 3)}</g>` + drop(206, 230, 0.8, R),
  // Idli, sambar, chutney and water.
  'before-and-after-donating-blood': () =>
    ground(R) + dot(176, 154, 122, C) + dot(176, 154, 102, S) + [[136, 118], [204, 104], [148, 186]].map(([x, y]) => dot(x + 3, y + 5, 35, P) + dot(x, y, 35, C)).join('') + dot(224, 180, 34, D) + dot(224, 180, 27, G) + dot(216, 174, 4, R) + dot(232, 186, 4, R) + dot(341, 82, 40, C) + dot(341, 82, 32, P) + line('M326 74A18 18 0 0 1 344 64', C, 4),
  // Two lit windows in a dark city.
  'why-we-built-rakta-bandhan': () =>
    ground(D) + dot(318, 58, 26, G) + [[0, 130, 74], [74, 84, 66], [140, 176, 70], [210, 150, 58], [268, 106, 70], [338, 160, 62]].map(([x, y, w], i) => rect(x, y, w, 300 - y, i % 2 ? M : R) + times(12, (k) => rect(x + 12 + (k % 3) * ((w - 30) / 2), y + 18 + Math.floor(k / 3) * 32, 8, 14, D))).join('') +
    rect(98, 126, 18, 24, G) + rect(294, 150, 18, 24, G) + line('M107 138C130 250 270 250 303 162', C, 4) + drop(204, 222, 1, C),
  'your-first-blood-donation': () =>
    ground(P) + times(5, (i) => rect(30 + i * 68, 250 - i * 38, 400, 60, [D, M, R, L, G][i])) + rect(302, 98, 98, 202, G) + rect(234, 136, 68, 164, L) + rect(166, 174, 68, 126, R) + rect(98, 212, 68, 88, M) + rect(30, 250, 68, 50, D) +
    line('M8 262C20 214 50 270 64 236S110 230 132 198S180 192 200 160S250 152 268 122S300 116 324 82', D, 3) + drop(326, 58, 1.3, R),
};

const plain = () => ground(R) + line('M0 210C90 120 130 280 200 200S320 120 400 200', G, 5) + drop(200, 132, 3.6, C);

const pictures = {
  // A drop cut from a printed page. This one and the snapped thread sit on the hero's own colour.
  book: () => drop(200, 150, 5.6, C) + rect(178, 92, 44, 9, R, 4) + rect(158, 116, 84, 9, P, 4) + rect(146, 140, 108, 9, P, 4) + rect(136, 164, 128, 9, P, 4) + rect(130, 188, 140, 9, P, 4) + rect(136, 212, 90, 9, P, 4) + shape('M246 206H262V250L254 242L246 250Z', G),
  // Chennai, loosely: streets, two rivers and the sea.
  city: () =>
    ground(P) + shape('M300 0C292 60 318 110 310 170S330 260 322 300H400V0Z', D) + line('M300 0C292 60 318 110 310 170S330 260 322 300', G, 9) + line('M0 96C60 70 100 128 160 104S250 120 308 100M0 236C70 214 120 262 190 232S270 244 320 232', D, 8) +
    line('M40 0L70 300M130 0L120 300M210 0L232 300M0 40L300 26M0 164L310 158M0 200L120 180', C, 5) + [[70, 50, R], [168, 62, D], [252, 72, R], [96, 146, G], [214, 138, R], [150, 188, R], [264, 196, G], [60, 206, D], [196, 268, R]].map(([x, y, c]) => drop(+x, +y, 0.86, String(c))).join(''),
  // A telephone, off the hook.
  call: () =>
    ground(M) + '<g transform="translate(68 54) scale(.66)">' + line('M54 250C90 216 110 284 146 250S202 216 238 250S310 284 346 250', G, 7) + `<g transform="rotate(-24 200 140)">${line('M112 150A92 64 0 0 1 288 150', C, 40)}${rect(76, 138, 72, 58, C, 18)}${rect(252, 138, 72, 58, C, 18)}${rect(90, 186, 44, 14, R, 7)}${rect(266, 186, 44, 14, R, 7)}</g>` +
    line('M306 40A60 60 0 0 1 352 86M300 12A92 92 0 0 1 382 92', G, 7) + '</g>',
  talk: () =>
    ground(M) + shape('M66 34H246A24 24 0 0 1 270 58V128A24 24 0 0 1 246 152H122L78 188V152H66A24 24 0 0 1 42 128V58A24 24 0 0 1 66 34Z', C) + text(156, 126, 96, R, '?') +
    shape('M178 124H332A24 24 0 0 1 356 148V218A24 24 0 0 1 332 242H322V276L280 242H178A24 24 0 0 1 154 218V148A24 24 0 0 1 178 124Z', G) + dot(212, 184, 10, D) + dot(255, 184, 10, D) + dot(298, 184, 10, D),
  // A phone number nobody else can read.
  hidden: () => ground(P) + rect(46, 50, 250, 72, C, 24) + times(10, (i) => dot(76 + i * 21, 86, 7, i < 5 ? D : R)) + rect(104, 146, 250, 100, R, 24) + rect(212, 184, 36, 32, C, 6) + line('M219 184V174A11 11 0 0 1 241 174V184', C, 5) + dot(230, 199, 4, R),
  // A hospital, a college and an office on one thread.
  partners: () =>
    ground(G) + rect(0, 262, 400, 38, D) + rect(28, 128, 100, 134, C) + text(78, 182, 52, R, 'H') + rect(66, 218, 24, 44, D) + shape('M146 156L200 112L254 156Z', D) + rect(156, 156, 88, 106, R) + times(4, (i) => rect(166 + i * 20, 168, 8, 94, C)) +
    rect(276, 82, 96, 180, M) + times(12, (i) => rect(290 + (i % 3) * 27, 98 + Math.floor(i / 3) * 30, 14, 18, P)) + line('M0 66C50 40 60 116 78 112S150 40 200 90S290 20 324 62S380 70 400 40', R, 5) + drop(200, 60, 1, R),
  // Filter coffee, in tumbler and davara.
  coffee: () => ground(G) + rect(0, 222, 400, 78, R) + [128, 272].map((a) => shape(`M${a - 58} 190H${a + 58}L${a + 46} 226H${a - 46}Z`, P) + shape(`M${a - 42} 96H${a + 42}L${a + 28} 206H${a - 28}Z`, C) + `<ellipse cx="${a}" cy="96" rx="42" ry="11" fill="${D}"/>` + line(`M${a - 12} 74C${a - 24} 58 ${a} 50 ${a - 12} 32M${a + 12} 74C${a} 58 ${a + 24} 50 ${a + 12} 32`, C, 5)).join(''),
  // The four strands of a rakhi, twisted into one cord.
  rakhi: () => {
    const colours = [R, D, G, L];
    const strand = (i: number, flip: number) => 'M' + Array.from({ length: 61 }, (_, k) => { const x = k * 2.4; const j = Math.min(1, x / 100); const e = j * j * (3 - 2 * j); return `${n(flip < 0 ? 400 - x : x)} ${n(150 + (i - 1.5) * 52 * (1 - e) + 12 * e * Math.sin(x / 9 + (i * Math.PI) / 2))}`; }).join('L');
    return ground(P) + times(4, (i) => line(strand(i, 1), colours[i], 6) + line(strand(i, -1), colours[i], 6)) + times(16, (i) => { const a = (i * Math.PI) / 8; return dot(200 + 74 * Math.cos(a), 150 + 74 * Math.sin(a), i % 2 ? 11 : 15, i % 2 ? D : G); }) + dot(200, 150, 64, C) + drop(200, 146, 2, R);
  },
  snapped: () => line('M0 60C120 60 90 190 164 176M164 176C184 170 184 154 200 152M164 176C184 174 194 180 206 174M164 176C180 182 182 194 194 200M400 246C310 246 320 110 262 126M262 126C246 130 240 118 226 120M262 126C246 128 238 138 224 138M262 126C248 136 248 146 236 152', G, 5),

  // Small ones, for the three rules and the five steps on Give blood.
  age: () => line('M70 96V62M100 96V52M130 96V62', C, 8) + drop(70, 44, 0.42, G) + drop(100, 34, 0.42, G) + drop(130, 44, 0.42, G) + rect(44, 96, 112, 60, C, 10) + line('M44 122Q58 138 72 122T100 122T128 122T156 122', R, 6),
  weight: () => rect(40, 52, 120, 108, D, 22) + shape('M62 112A38 38 0 0 1 138 112Z', C) + line('M100 110V84', R, 6) + dot(100, 111, 6, R),
  iron: () => `<g transform="rotate(18 100 100)">${rect(78, 36, 44, 132, C, 22)}${shape('M84 92H116V146A16 16 0 0 1 84 146Z', L)}${rect(70, 28, 60, 14, G, 7)}</g>`,
  eat: () => dot(100, 100, 66, C) + dot(100, 100, 52, P) + dot(84, 86, 20, C) + dot(120, 96, 20, C) + dot(94, 124, 18, G),
  answer: () => rect(52, 36, 96, 130, C, 10) + rect(78, 26, 44, 20, G, 8) + line('M68 74l7 7 12-14M68 104l7 7 12-14M68 134l7 7 12-14', R, 5) + rect(98, 70, 36, 8, P, 4) + rect(98, 100, 30, 8, P, 4) + rect(98, 130, 36, 8, P, 4),
  check: () => dot(112, 84, 48, C) + dot(112, 84, 38, P) + line('M112 84L132 62', R, 6) + dot(112, 84, 6, R) + line('M78 118C40 130 40 170 74 170S110 160 130 172', D, 7) + drop(52, 62, 0.8, R),
  give: () => bag(52, 28, 1.2, D, L),
  stay: () => shape('M48 78H132V120Q132 156 96 156H84Q48 156 48 120Z', C) + line('M132 92H146A14 14 0 0 1 146 124H132', C, 9) + rect(34, 162, 124, 10, D, 5) + line('M74 62C64 48 84 42 74 28M104 62C94 48 114 42 104 28', R, 6),
};

export const COVERS: Record<string, () => string> = covers;
export type Picture = keyof typeof pictures;
export const picture = (name: Picture) => pictures[name]();
/** An article without a drawing of its own still gets a cover. */
export const cover = (id: string) => (COVERS[id] ?? plain)();
