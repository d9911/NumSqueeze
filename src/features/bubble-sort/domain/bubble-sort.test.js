import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBubbleSort, maxComparisons } from './bubble-sort.js';

const sort = (values) => createBubbleSort(values).step(Infinity);

test('sorts any set and does not change the input', () => {
  for (const size of [0, 1, 2, 5, 60, 1000]) {
    const input = Array.from({ length: size }, () => 1 + Math.floor(Math.random() * 300));
    const copy = [...input];
    const { values, comparisons } = sort(input);
    assert.deepEqual(values, [...input].sort((a, b) => a - b));
    assert.deepEqual(input, copy);
    assert.ok(comparisons <= maxComparisons(size));
  }
});

test('counts comparisons and swaps', () => {
  const reversed = sort([5, 4, 3, 2, 1]);
  assert.deepEqual([reversed.comparisons, reversed.swaps], [10, 10]);
  const ready = sort([1, 2, 3, 4, 5]);
  assert.deepEqual([ready.comparisons, ready.swaps], [4, 0]);
});

test('can go step by step', () => {
  const state = createBubbleSort([3, 1, 2]);
  assert.deepEqual(state.step().values, [1, 3, 2]);
  assert.deepEqual(state.pair, [0, 1]);
  assert.equal(state.step(Infinity).isDone, true);
  assert.equal(state.pair, null);
});
