import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FACTS } from '../../sorting/domain/facts.js';
import { SORTS } from '../../sorting/domain/sorts.js';
import { createRound, QUESTIONS, ROUND } from './quiz.js';

test('there are facts about every sort', () => {
  assert.deepEqual(Object.keys(FACTS), Object.keys(SORTS));
});

test('every question has four different options and exactly one right answer', () => {
  for (let i = 0; i < 500; i++) {
    const round = createRound(FACTS);
    assert.equal(round.length, ROUND);
    for (const { kind, answer, options } of round) {
      assert.equal(new Set(options).size, 4);
      assert.ok(options.includes(answer));
      if (kind !== 'watch') assert.deepEqual(options.filter((name) => QUESTIONS[kind](FACTS[name], name)), [answer]);
    }
    const drawings = round.filter(({ kind }) => kind === 'watch').map(({ answer }) => answer);
    assert.equal(new Set(drawings).size, drawings.length);
  }
});

test('sorts that look alike are not offered together', () => {
  for (let i = 0; i < 500; i++) {
    for (const { kind, answer, options } of createRound(FACTS)) {
      if (kind === 'watch' && answer === 'gnome') assert.ok(!options.includes('insertion'));
    }
  }
});
