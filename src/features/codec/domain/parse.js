import { MAX_SIZE, MAX_VALUE, MIN_SIZE } from './codec.js';

/** Reads numbers separated by commas, semicolons or spaces. Nothing is dropped silently. */
export function parseNumbers(text) {
  const words = text.split(/[\s,;]+/).filter(Boolean);
  const wrong = words.find((word) => !/^\d+$/.test(word) || Number(word) < 1 || Number(word) > MAX_VALUE);
  if (wrong !== undefined) return { error: 'wrong_value', detail: wrong };
  if (words.length < MIN_SIZE || words.length > MAX_SIZE) return { error: 'wrong_size', detail: String(words.length) };
  return { numbers: words.map(Number) };
}
