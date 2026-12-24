// Guards for articles and the blood bank list: the mistakes that are easy to make when adding one.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { COVERS } from '../src/lib/art.ts';
import { CENTRES } from '../src/lib/blood-centres.ts';

const at = (path) => new URL(`../${path}`, import.meta.url);
const articles = readdirSync(at('src/content/blog'))
  .map((file) => ({ id: file.replace('.md', ''), text: readFileSync(at(`src/content/blog/${file}`), 'utf8') }))
  .filter((a) => !/^draft: true/m.test(a.text));

test('every article has its own link preview', () => {
  for (const { id } of articles) assert.ok(existsSync(at(`public/og/blog-${id}.png`)), `${id}: run python tool/make_website_assets.py`);
});

test('every article has its own drawing', () => {
  for (const { id } of articles) assert.ok(COVERS[id], `${id}: add a cover to src/lib/art.ts`);
});

test('90 days for men never appears without 120 for women', () => {
  for (const { id, text } of articles) if (/\b90 days\b/.test(text)) assert.match(text, /\b120\b/, id);
});

test('articles name their sources, and links inside the site lead somewhere', () => {
  for (const { id, text } of articles) {
    if (!/^topic: Our work/m.test(text)) assert.match(text, /^sources:/m, id);
    for (const [, path] of text.matchAll(/\]\((\/[^)#]*)/g)) {
      const found = path === '/' || existsSync(at(`src/pages${path}.astro`)) || articles.some((a) => `/blog/${a.id}` === path);
      assert.ok(found, `${id} links to ${path}`);
    }
  }
});

test('blood bank numbers are ones a phone in India can dial', () => {
  for (const { name, phones } of CENTRES) for (const n of phones) assert.match(n, /^(044\d{8}|[6-9]\d{9})$/, name);
  assert.equal(new Set(CENTRES.map((c) => c.name)).size, CENTRES.length);
});
