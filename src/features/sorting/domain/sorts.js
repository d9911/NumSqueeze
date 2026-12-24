// Every method changes the array in place and gives back its steps one by one:
// [the two places it looks at, the first and the last place of the part it works on now].
// A step is one comparison. Counting and radix sort do not compare, so their step is one look at a number or a counter.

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

/** Finds the smallest value of the rest and puts it at the start. */
function* selection(values) {
  const last = values.length - 1;
  for (let start = 0; start < last; start++) {
    let smallest = start;
    for (let i = start + 1; i <= last; i++) {
      yield [smallest, i, start, last];
      if (values[i] < values[smallest]) smallest = i;
    }
    swap(values, start, smallest);
  }
}

/**
 * Real programs write the result into a new array. Here the needed value changes places with the one that stands there,
 * so all the values stay on the screen.
 */
function place(values, at, value) {
  swap(values, at, values.indexOf(value, at));
}

/** Counts how many times every value occurs and writes the values out by these counts. */
function* counting(values) {
  const last = values.length - 1;
  const counts = [];
  for (let i = 0; i <= last; i++) {
    yield [i, i, 0, last];
    counts[values[i]] = (counts[values[i]] ?? 0) + 1;
  }
  let at = 0;
  for (let value = 1; value < counts.length; value++) {
    yield [Math.min(at, last), Math.min(at, last), Math.min(at, last), last];
    for (let left = counts[value] ?? 0; left > 0; left--) {
      yield [at, at, at, last];
      place(values, at++, value);
    }
  }
}

/** Sorts by the last digit, then by the one before it, and so on. */
function* radix(values) {
  const last = values.length - 1;
  const largest = values.reduce((most, value) => Math.max(most, value), 0);
  for (let unit = 1; unit <= largest; unit *= 10) {
    const boxes = Array.from({ length: 10 }, () => []);
    for (let i = 0; i <= last; i++) {
      yield [i, i, 0, last];
      boxes[Math.floor(values[i] / unit) % 10].push(values[i]);
    }
    let at = 0;
    for (const value of boxes.flat()) {
      yield [at, at, at, last];
      place(values, at++, value);
    }
  }
}

/** Walks like a gnome along flower pots: swaps two wrong ones and steps back, otherwise steps forward. */
function* gnome(values) {
  let i = 1;
  while (i < values.length) {
    yield [i - 1, i, 0, values.length - 1];
    if (values[i - 1] <= values[i]) i++;
    else {
      swap(values, i - 1, i);
      i = Math.max(1, i - 1);
    }
  }
}

/** Bubble sort that goes to the right and back to the left, like a shaker. */
function* cocktail(values) {
  let from = 0;
  let to = values.length - 1;
  while (from < to) {
    let lastSwap = from;
    for (let i = from; i < to; i++) {
      yield [i, i + 1, from, to];
      if (values[i] > values[i + 1]) {
        swap(values, i, i + 1);
        lastSwap = i;
      }
    }
    to = lastSwap;
    for (let i = to; i > from; i--) {
      yield [i - 1, i, from, to];
      if (values[i - 1] > values[i]) {
        swap(values, i - 1, i);
        lastSwap = i;
      }
    }
    if (lastSwap === to) return;
    from = lastSwap;
  }
}

/** Bubble sort with a large gap between the compared values; every pass makes the gap 1.3 times smaller. */
function* comb(values) {
  let gap = values.length;
  let isSwapped = true;
  while (gap > 1 || isSwapped) {
    gap = Math.max(1, Math.floor(gap / 1.3));
    isSwapped = false;
    for (let i = 0; i + gap < values.length; i++) {
      yield [i, i + gap, 0, values.length - 1];
      if (values[i] > values[i + gap]) {
        swap(values, i, i + gap);
        isSwapped = true;
      }
    }
  }
}

export const SORTS = { bubble, insertion, selection, merge, quick, heap, counting, shell, gnome, cocktail, comb, radix };
/** Rarely asked about and rarely seen. */
export const RARE = ['gnome', 'cocktail', 'comb', 'radix'];

/** A sort that can be stopped after any number of steps. The input is not changed. */
export function createSort(name, input) {
  const values = [...input];
  const run = SORTS[name](values);
  const state = { values, steps: 0, isDone: false, now: null };
  let next = run.next();

  function settle() {
    state.isDone = Boolean(next.done);
    state.now = next.done ? null : next.value;
  }

  state.step = (count = 1) => {
    for (let i = 0; i < count && !next.done; i++) {
      next = run.next();
      state.steps++;
    }
    settle();
    return state;
  };
  settle();
  return state;
}

export const countSteps = (name, input) => createSort(name, input).step(Infinity).steps;
