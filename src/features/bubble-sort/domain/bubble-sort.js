/**
 * Bubble sort that can be stopped after any number of comparisons.
 * Two neighbours are compared; if the left one is larger, they change places.
 * After pass number p the p largest values stand at the end.
 */
export function createBubbleSort(input) {
  const values = [...input];
  let end = values.length - 1;
  let index = 0;
  let lastSwap = 0;
  const state = { values, comparisons: 0, swaps: 0, isDone: end < 1, pair: null };

  state.step = (count = 1) => {
    for (let i = 0; i < count && !state.isDone; i++) {
      state.pair = [index, index + 1];
      state.comparisons++;
      if (values[index] > values[index + 1]) {
        [values[index], values[index + 1]] = [values[index + 1], values[index]];
        state.swaps++;
        lastSwap = index;
      }
      index++;
      if (index >= end) {
        // Everything after the last swap is already in order.
        end = lastSwap;
        index = 0;
        lastSwap = 0;
        state.isDone = end < 1;
      }
    }
    if (state.isDone) state.pair = null;
    return state;
  };
  return state;
}

/** The largest possible number of comparisons: n × (n − 1) / 2. */
export const maxComparisons = (size) => (size * (size - 1)) / 2;
