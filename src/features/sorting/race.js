import { countComparisons, createSort, SORTS } from './domain/sorts.js';
import { runFrames } from './sorter.js';

const SIZE = 60;
const MAX = 300;
const LONGEST_MS = 9000;

/** All methods sort the same numbers side by side, with the same number of comparisons per second. */
export function createRace({ root, translate, formatNumber, fruitColor }) {
  const list = root.querySelector('[data-lanes]');
  const button = root.querySelector('[data-start]');
  const status = root.querySelector('[data-race-status]');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let cancel = () => {};
  let isFinished = false;

  const lanes = Object.keys(SORTS).map((name) => {
    const lane = document.createElement('li');
    const title = document.createElement('h3');
    const text = document.createElement('p');
    const canvas = document.createElement('canvas');
    const count = document.createElement('p');
    count.className = 'lane__count';
    canvas.setAttribute('aria-hidden', 'true');
    lane.append(title, text, canvas, count);
    list.append(lane);
    return { name, lane, title, text, canvas, count, sort: null, place: 0 };
  });

  function draw({ canvas, sort }) {
    const ratio = Math.min(2, devicePixelRatio || 1);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
    if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
    const context = canvas.getContext('2d');
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    const step = width / SIZE;
    const [a, b, from, to] = sort.now ?? [-1, -1, 0, SIZE];
    sort.values.forEach((value, i) => {
      const length = 6 + (value / MAX) * (height - 6);
      context.globalAlpha = i >= from && i <= to ? 1 : 0.3;
      context.fillStyle = i === a || i === b ? '#ffffff' : fruitColor(value);
      context.fillRect(i * step, height - length, Math.max(1, step - 1.5), length);
    });
    context.globalAlpha = 1;
  }

  function render() {
    for (const { name, title, text, count, sort, place } of lanes) {
      title.textContent = translate(`sort_${name}`);
      text.textContent = translate(`about_${name}`);
      const amount = translate('comparisons').replace('{n}', formatNumber(sort.comparisons));
      count.textContent = place ? `${translate('place').replace('{n}', place)} ${amount}` : amount;
    }
    button.textContent = translate(isFinished ? 'race_again' : 'race_start');
    status.textContent = isFinished ? translate('race_done').replace('{name}', translate(`sort_${lanes.find(({ place }) => place === 1).name}`)) : '';
  }

  function prepare() {
    const numbers = Array.from({ length: SIZE }, () => 1 + Math.floor(Math.random() * MAX));
    isFinished = false;
    for (const lane of lanes) {
      lane.sort = createSort(lane.name, numbers);
      lane.place = 0;
      lane.lane.removeAttribute('data-first');
      draw(lane);
    }
    render();
    return numbers;
  }

  function finish(finished) {
    // Methods that needed the same number of comparisons share the place.
    for (const lane of finished) {
      lane.place = 1 + lanes.filter(({ sort, place }) => place && sort.comparisons < lane.sort.comparisons).length;
      lane.lane.toggleAttribute('data-first', lane.place === 1);
    }
  }

  function start() {
    cancel();
    const numbers = prepare();
    const slowest = Math.max(...lanes.map(({ name }) => countComparisons(name, numbers)));
    const perMs = slowest / LONGEST_MS;
    let due = 0;
    cancel = runFrames((passed) => {
      due += passed * perMs;
      const steps = still.matches ? Infinity : Math.floor(due);
      if (steps > 0) {
        due -= Number.isFinite(steps) ? steps : 0;
        const running = lanes.filter(({ sort }) => !sort.isDone);
        for (const lane of running) {
          lane.sort.step(steps);
          draw(lane);
        }
        const finished = running.filter(({ sort }) => sort.isDone).sort((x, y) => x.sort.comparisons - y.sort.comparisons);
        for (const lane of finished) finish([lane]);
        isFinished = lanes.every(({ sort }) => sort.isDone);
        render();
      }
      return !isFinished;
    });
  }

  button.addEventListener('click', start);
  new ResizeObserver(() => lanes.forEach(draw)).observe(list);
  prepare();
  return { render };
}
