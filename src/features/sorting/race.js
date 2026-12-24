import { drawBars } from './bars.js';
import { FACTS } from './domain/facts.js';
import { countSteps, createSort, RARE, SORTS } from './domain/sorts.js';
import { runFrames } from './sorter.js';

const SIZE = 60;
const MAX = 300;
const LONGEST_MS = 9000;

/** All methods sort the same numbers side by side, with the same number of steps per second. */
export function createRace({ root, translate, formatNumber, fruitColor }) {
  const known = root.querySelector('[data-lanes="known"]');
  const rare = root.querySelector('[data-lanes="rare"]');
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
    const worst = document.createElement('p');
    count.className = 'lane__count';
    worst.className = 'lane__worst';
    canvas.setAttribute('aria-hidden', 'true');
    lane.append(title, text, worst, canvas, count);
    (RARE.includes(name) ? rare : known).append(lane);
    return { name, lane, title, text, worst, canvas, count, sort: null, place: 0 };
  });

  const draw = ({ canvas, sort }) => drawBars(canvas, sort, fruitColor);

  function render() {
    for (const { name, title, text, worst, count, sort, place } of lanes) {
      title.textContent = translate(`sort_${name}`);
      text.textContent = translate(`about_${name}`);
      worst.textContent = translate('worst_case').replace('{o}', FACTS[name].worst);
      const amount = translate('steps').replace('{n}', formatNumber(sort.steps));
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
    // Methods that needed the same number of steps share the place.
    for (const lane of finished) {
      lane.place = 1 + lanes.filter(({ sort, place }) => place && sort.steps < lane.sort.steps).length;
      lane.lane.toggleAttribute('data-first', lane.place === 1);
    }
  }

  function start() {
    cancel();
    const numbers = prepare();
    const slowest = Math.max(...lanes.map(({ name }) => countSteps(name, numbers)));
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
        const finished = running.filter(({ sort }) => sort.isDone).sort((x, y) => x.sort.steps - y.sort.steps);
        for (const lane of finished) finish([lane]);
        isFinished = lanes.every(({ sort }) => sort.isDone);
        render();
      }
      return !isFinished;
    });
  }

  button.addEventListener('click', start);
  new ResizeObserver(() => lanes.forEach(draw)).observe(known);
  prepare();
  return { render };
}
