// What is usually asked about sorts. n is how many numbers there are, k is how many different values are possible,
// d is how many digits a number has. "Shell" is the version with halved steps.
const N = 'O(n)';
const N_LOG = 'O(n log n)';
const N_SQUARE = 'O(n²)';
const ONE = 'O(1)';

export const FACTS = {
  bubble: { best: N, average: N_SQUARE, worst: N_SQUARE, memory: ONE, isStable: true },
  insertion: { best: N, average: N_SQUARE, worst: N_SQUARE, memory: ONE, isStable: true },
  selection: { best: N_SQUARE, average: N_SQUARE, worst: N_SQUARE, memory: ONE, isStable: false },
  merge: { best: N_LOG, average: N_LOG, worst: N_LOG, memory: N, isStable: true },
  quick: { best: N_LOG, average: N_LOG, worst: N_SQUARE, memory: 'O(log n)', isStable: false },
  heap: { best: N_LOG, average: N_LOG, worst: N_LOG, memory: ONE, isStable: false },
  counting: { best: 'O(n + k)', average: 'O(n + k)', worst: 'O(n + k)', memory: 'O(n + k)', isStable: true },
  shell: { best: N_LOG, average: null, worst: N_SQUARE, memory: ONE, isStable: false },
  gnome: { best: N, average: N_SQUARE, worst: N_SQUARE, memory: ONE, isStable: true },
  cocktail: { best: N, average: N_SQUARE, worst: N_SQUARE, memory: ONE, isStable: true },
  comb: { best: N_LOG, average: N_SQUARE, worst: N_SQUARE, memory: ONE, isStable: false },
  radix: { best: 'O(d · n)', average: 'O(d · n)', worst: 'O(d · n)', memory: N, isStable: true },
};
