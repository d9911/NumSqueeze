import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countSteps, createSort, SORTS } from './sorts.js';

const byValue = (a, b) => a - b;
const random = (size, max = 300) => Array.from({ length: size }, () => 1 + Math.floor(Math.random() * max));
const upTo = (size) => Array.from({ length: size }, (_, i) => i + 1);

for (const name of Object.keys(SORTS)) {
  test(`${name}: sorts any set and does not change the input`, () => {
    const sets = [[], [7], [2, 1], [300, 1, 300, 1], upTo(50), upTo(50).reverse(), Array(200).fill(9), random(300, 5), random(1000)];
    for (const input of sets) {
      const copy = [...input];
      const sort = createSort(name, input).step(Infinity);
      assert.deepEqual(sort.values, [...input].sort(byValue));
      assert.deepEqual(input, copy);
      assert.equal(sort.isDone, true);
      assert.equal(sort.now, null);
    }
  });

  test(`${name}: no number is lost at any step`, () => {
    const input = random(30);
    const expected = [...input].sort(byValue);
    const sort = createSort(name, input);
    while (!sort.isDone) {
      const [a, b, from, to] = sort.now;
      assert.ok(from <= Math.min(a, b) && Math.max(a, b) <= to && to < input.length);
      assert.deepEqual([...sort.step().values].sort(byValue), expected);
    }
  });
}

test('known numbers of steps', () => {
  assert.equal(countSteps('bubble', [5, 4, 3, 2, 1]), 10);
  assert.equal(countSteps('bubble', [1, 2, 3, 4, 5]), 4);
  assert.equal(countSteps('insertion', [5, 4, 3, 2, 1]), 10);
  assert.equal(countSteps('merge', [1, 2, 3, 4]), 4);
  assert.equal(countSteps('selection', [1, 2, 3, 4, 5]), 10);
  assert.equal(countSteps('gnome', [1, 2, 3, 4, 5]), 4);
  assert.equal(countSteps('cocktail', [1, 2, 3, 4, 5]), 4);
  // Five looks, three counters, five values written.
  assert.equal(countSteps('counting', [3, 1, 2, 1, 3]), 13);
  // Two digits, each needs a look at three numbers and three values written.
  assert.equal(countSteps('radix', [10, 2, 33]), 12);
});

test('methods that split are much faster on a thousand numbers', () => {
  const input = random(1000);
  assert.ok(countSteps('merge', input) < 10_000);
  assert.ok(countSteps('bubble', input) > 400_000);
});
