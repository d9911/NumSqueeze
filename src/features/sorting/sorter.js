import { countComparisons, createSort } from './domain/sorts.js';

const LONGEST_MS = 9000;
const SLOWEST_STEP_MS = 220;

/** Calls `onTime` with the time since the last frame until it answers false. */
export function runFrames(onTime) {
  let previous;
  let frame = requestAnimationFrame(function tick(now) {
    // A hidden tab stops the frames; the limit keeps the first frame after it smooth.
    const passed = Math.min(50, now - (previous ?? now));
    previous = now;
    if (onTime(passed) !== false) frame = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(frame);
}

/** Sorts the whole heap. Every method gets about the same time, so that its way of working can be seen. */
export function createSorter({ onStep, onEnd }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let cancel = () => {};
  let isRunning = false;

  function stop() {
    cancel();
    isRunning = false;
  }

  return {
    isRunning: () => isRunning,
    stop,
    start(name, numbers) {
      stop();
      const sort = createSort(name, numbers);
      const total = countComparisons(name, numbers);
      const perMs = total / Math.min(LONGEST_MS, total * SLOWEST_STEP_MS);
      let due = 0;
      isRunning = true;
      cancel = runFrames((passed) => {
        due += passed * perMs;
        const steps = still.matches ? Infinity : Math.floor(due);
        if (steps > 0) {
          due -= Number.isFinite(steps) ? steps : 0;
          onStep(sort.step(steps));
        }
        if (!sort.isDone) return true;
        stop();
        onEnd(sort);
        return false;
      });
    },
  };
}
