import assert from 'node:assert/strict';
import test from 'node:test';
import { kolam } from '../src/lib/kolam.ts';

// Every grid drawn on the site. One line must pass all four sides of every dot.
for (const [c, r] of [[7, 5], [17, 3], [10, 9], [5, 1], [8, 1], [1, 4], [4, 1], [8, 5], [4, 3], [5, 4], [3, 2], [16, 1]]) {
  test(`${c} x ${r} is one unbroken line`, () => assert.equal(kolam(c, r).length, 4 * c * r));
}
