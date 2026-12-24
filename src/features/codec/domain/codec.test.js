import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALPHABET, squeeze, unsqueeze } from './codec.js';
import { choose, countSets, rankSet, unrankSet } from './combinations.js';
import { parseNumbers } from './parse.js';

const sort = (numbers) => [...numbers].sort((a, b) => a - b);
const random = (size, min = 1, max = 300) => Array.from({ length: size }, () => min + Math.floor(Math.random() * (max - min + 1)));

test('choose', () => {
  assert.equal(choose(6, 3), 20n);
  assert.equal(choose(3, 5), 0n);
  assert.equal(String(countSets(1000, 300)).length, 303);
});

test('every small set has its own place, without gaps', () => {
  const total = Number(countSets(3, 4));
  assert.equal(total, 20);
  for (let place = 0; place < total; place++) assert.equal(rankSet(unrankSet(BigInt(place), 3, 4), 4), BigInt(place));
});

test('numbers come back for every kind of set', () => {
  const sets = [
    [1, 1, 1, 1, 1],
    [300, 300, 300, 300, 300],
    Array(1000).fill(1),
    Array(1000).fill(300),
    Array.from({ length: 300 }, (_, i) => [i + 1, i + 1, i + 1]).flat(),
    ...[5, 6, 50, 100, 500, 1000].map((size) => random(size)),
    random(50, 1, 9),
    random(100, 10, 99),
    random(900, 100, 300),
  ];
  for (const numbers of sets) {
    const text = squeeze(numbers);
    assert.ok([...text].every((letter) => ALPHABET.includes(letter)));
    assert.deepEqual(unsqueeze(text), sort(numbers));
  }
});

test('strings of the first version of 2026 are still readable', () => {
  assert.equal(new Set(ALPHABET).size, 89);
  assert.equal(squeeze([1, 1, 1, 1, 1]), '0');
  assert.deepEqual(unsqueeze('8XfD~3'), [1, 5, 5, 5, 6, 8]);
});

test('the longest string has 156 characters', () => {
  assert.equal(squeeze(Array(1000).fill(300)).length, 156);
});

test('wrong strings are refused', () => {
  assert.throws(() => unsqueeze(''), /empty/);
  assert.throws(() => unsqueeze('a b'), /unknown_letter/);
  assert.throws(() => unsqueeze('00'), /not_a_string/);
  assert.throws(() => unsqueeze('~'.repeat(200)), /not_a_string/);
  assert.throws(() => squeeze([1, 2, 3]), /wrong_size/);
  assert.throws(() => squeeze([1, 2, 3, 4, 301]), /wrong_value/);
});

test('input', () => {
  assert.deepEqual(parseNumbers('1, 2;3\n4 5').numbers, [1, 2, 3, 4, 5]);
  assert.deepEqual(parseNumbers('1,2,abc,4,5'), { error: 'wrong_value', detail: 'abc' });
  assert.deepEqual(parseNumbers('1,2,3,4,0'), { error: 'wrong_value', detail: '0' });
  assert.deepEqual(parseNumbers('1,2'), { error: 'wrong_size', detail: '2' });
});
