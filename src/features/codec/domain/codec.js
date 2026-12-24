import { countSets, rankSet, unrankSet } from './combinations.js';

export const MAX_VALUE = 300;
export const MIN_SIZE = 5;
export const MAX_SIZE = 1000;
/** Printable characters without a space, quotes, a comma and a backslash. */
export const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-./:;<=>?@[]^_{|}~';
const BASE = BigInt(ALPHABET.length);

/**
 * Sets of 5 numbers take the first places, sets of 6 come after them, and so on.
 * The place alone tells the size, so the size is not stored.
 * The sum of countSets(5..size - 1) folds into one difference.
 */
const firstPlace = (size) => countSets(MAX_VALUE, size) - countSets(MAX_VALUE, MIN_SIZE);

function toText(place) {
  let text = '';
  let left = place;
  do {
    text += ALPHABET[Number(left % BASE)];
    left /= BASE;
  } while (left > 0n);
  return text;
}

function toPlace(text) {
  let place = 0n;
  for (const letter of [...text].reverse()) {
    const digit = ALPHABET.indexOf(letter);
    if (digit < 0) throw new RangeError('unknown_letter');
    place = place * BASE + BigInt(digit);
  }
  return place;
}

export function squeeze(numbers) {
  if (numbers.length < MIN_SIZE || numbers.length > MAX_SIZE) throw new RangeError('wrong_size');
  if (numbers.some((value) => !Number.isInteger(value) || value < 1 || value > MAX_VALUE)) throw new RangeError('wrong_value');
  const sorted = [...numbers].sort((a, b) => a - b);
  return toText(firstPlace(sorted.length) + rankSet(sorted, MAX_VALUE));
}

/** Returns the numbers in ascending order: the original order is the only thing that is lost. */
export function unsqueeze(text) {
  if (!text) throw new RangeError('empty');
  const place = toPlace(text);
  if (place >= firstPlace(MAX_SIZE + 1) || toText(place) !== text) throw new RangeError('not_a_string');
  let low = MIN_SIZE;
  let high = MAX_SIZE;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (firstPlace(middle) <= place) low = middle;
    else high = middle - 1;
  }
  return unrankSet(place - firstPlace(low), low, MAX_VALUE);
}
