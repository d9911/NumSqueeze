import { createBubbleSort, maxComparisons } from './domain/bubble-sort.js';

const LONGEST_MS = 8000;
const SLOWEST_STEP_MS = 220;

/** Runs the sort at such a speed that a small set can be followed by eye and a large one does not take long. */
export function createSorter({ onStep, onEnd }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let isRunning = false;

  function stop() {
    cancelAnimationFrame(frame);
    isRunning = false;
  }

  return {
    isRunning: () => isRunning,
    stop,
    start(numbers) {
      stop();
      const sort = createBubbleSort(numbers);
      const most = maxComparisons(numbers.length);
      const perMs = most / Math.min(LONGEST_MS, most * SLOWEST_STEP_MS);
      let previous;
      let due = 0;
      isRunning = true;
      const tick = (now) => {
        // A hidden tab stops the frames; the limit keeps the first frame after it smooth.
        due += Math.min(50, now - (previous ?? now)) * perMs;
        previous = now;
        const steps = still.matches ? Infinity : Math.floor(due);
        if (steps > 0) {
          due -= Number.isFinite(steps) ? steps : 0;
          sort.step(steps);
          onStep(sort);
        }
        if (sort.isDone) {
          stop();
          onEnd(sort);
        } else frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    },
  };
}
