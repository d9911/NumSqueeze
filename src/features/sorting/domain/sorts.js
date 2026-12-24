// Every method changes the array in place and gives back one step per comparison:
// [the two compared places, the first and the last place of the part it works on now].

function swap(values, a, b) {
  [values[a], values[b]] = [values[b], values[a]];
}

/** Compares neighbours; the largest value rises to the end like a bubble. */
function* bubble(values) {
  let end = values.length - 1;
  while (end > 0) {
    let lastSwap = 0;
    for (let i = 0; i < end; i++) {
      yield [i, i + 1, 0, end];
      if (values[i] > values[i + 1]) {
        swap(values, i, i + 1);
        lastSwap = i;
      }
    }
    // Everything after the last swap is already in order.
    end = lastSwap;
  }
}

/** Moves every value back with a step of `gap` until it meets a smaller one. */
function* insertWithGap(values, gap) {
  for (let i = gap; i < values.length; i++) {
    for (let j = i; j >= gap; j -= gap) {
      yield [j - gap, j, 0, gap === 1 ? i : values.length - 1];
      if (values[j - gap] <= values[j]) break;
      swap(values, j - gap, j);
    }
  }
}

const insertion = (values) => insertWithGap(values, 1);

/** Insertion with large steps first, so that far values travel quickly. */
function* shell(values) {
  for (let gap = Math.floor(values.length / 2); gap > 0; gap = Math.floor(gap / 2)) yield* insertWithGap(values, gap);
}

/** Splits in half, sorts both halves, joins them. */
function* merge(values, from = 0, to = values.length - 1) {
  if (from >= to) return;
  const middle = Math.floor((from + to) / 2);
  yield* merge(values, from, middle);
  yield* merge(values, middle + 1, to);
  let left = from;
  let right = middle + 1;
  while (left < right && right <= to) {
    yield [left, right, from, to];
    if (values[left] > values[right]) {
      // Usually a second array is used here; a shift keeps all the values on the screen.
      const value = values[right];
      values.copyWithin(left + 1, left, right);
      values[left] = value;
      right++;
    }
    left++;
  }
}

/** Puts smaller values to the left of a chosen one and larger to the right, then does the same with both parts. */
function* quick(values, from = 0, to = values.length - 1) {
  if (from >= to) return;
  let place = Math.floor((from + to) / 2);
  const chosen = values[place];
  let left = from;
  let right = to;
  while (left <= right) {
    for (; ; left++) {
      yield [left, place, from, to];
      if (values[left] >= chosen) break;
    }
    for (; ; right--) {
      yield [right, place, from, to];
      if (values[right] <= chosen) break;
    }
    if (left <= right) {
      swap(values, left, right);
      if (place === left) place = right;
      else if (place === right) place = left;
      left++;
      right--;
    }
  }
  yield* quick(values, from, right);
  yield* quick(values, left, to);
}

/** Builds a pyramid with the largest value on top and takes the top away again and again. */
function* heap(values) {
  function* sink(parent, end) {
    for (;;) {
      let child = 2 * parent + 1;
      if (child > end) return;
      if (child < end) {
        yield [child, child + 1, 0, end];
        if (values[child + 1] > values[child]) child++;
      }
      yield [parent, child, 0, end];
      if (values[parent] >= values[child]) return;
      swap(values, parent, child);
      parent = child;
    }
  }
  const last = values.length - 1;
  for (let parent = Math.floor(last / 2); parent >= 0; parent--) yield* sink(parent, last);
  for (let end = last; end > 0; end--) {
    swap(values, 0, end);
    yield* sink(0, end - 1);
  }
}

export const SORTS = { merge, quick, heap, shell, insertion, bubble };

/** A sort that can be stopped after any number of comparisons. The input is not changed. */
export function createSort(name, input) {
  const values = [...input];
  const steps = SORTS[name](values);
  const state = { values, comparisons: 0, isDone: false, now: null };
  let next = steps.next();

  function settle() {
    state.isDone = Boolean(next.done);
    state.now = next.done ? null : next.value;
  }

  state.step = (count = 1) => {
    for (let i = 0; i < count && !next.done; i++) {
      next = steps.next();
      state.comparisons++;
    }
    settle();
    return state;
  };
  settle();
  return state;
}

export const countComparisons = (name, input) => createSort(name, input).step(Infinity).comparisons;
