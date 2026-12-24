const known = new Map();

/** How many ways there are to choose k things out of n. The arguments never exceed 1500. */
export function choose(n, k) {
  if (k < 0 || k > n) return 0n;
  const smaller = Math.min(k, n - k);
  const key = n * 2000 + smaller;
  let result = known.get(key);
  if (result === undefined) {
    result = 1n;
    for (let i = 1; i <= smaller; i++) result = (result * BigInt(n - i + 1)) / BigInt(i);
    known.set(key, result);
  }
  return result;
}

/** How many different sets of `size` numbers from 1 to `max` exist; repeats are allowed, the order does not matter. */
export const countSets = (size, max) => choose(size + max - 1, size);

/** The place of a sorted set in the list of all sets of the same size. The first place is 0. */
export function rankSet(sorted, max) {
  let rank = 0n;
  let lowest = 1;
  sorted.forEach((value, i) => {
    const rest = sorted.length - 1 - i;
    for (let skipped = lowest; skipped < value; skipped++) rank += choose(max - skipped + rest, rest);
    lowest = value;
  });
  return rank;
}

/** The set that stands at the given place. */
export function unrankSet(rank, size, max) {
  const values = [];
  let value = 1;
  let left = rank;
  for (let rest = size - 1; rest >= 0; rest--) {
    for (let count = choose(max - value + rest, rest); left >= count; count = choose(max - value + rest, rest)) {
      left -= count;
      value++;
    }
    values.push(value);
  }
  return values;
}
