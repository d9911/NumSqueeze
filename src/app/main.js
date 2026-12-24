// Features do not import each other; this file is the only place where they meet.
import { createBenchmark } from '../features/benchmark/benchmark.js';
import { createSorter } from '../features/bubble-sort/bubble-sort.js';
import { squeeze, unsqueeze } from '../features/codec/domain/codec.js';
import { countSets, rankSet, unrankSet } from '../features/codec/domain/combinations.js';
import { parseNumbers } from '../features/codec/domain/parse.js';
import { createDesignPrompt } from '../features/design-prompt/design-prompt.js';
import { createLanguage } from '../features/language/language.js';
import { createPress, fruitColor } from '../features/press/press.js';
import { createShelf } from '../features/shelf/shelf.js';
import { createWorkbench, PRESETS } from '../features/workbench/workbench.js';

let current;
let benchmark;
const button = document.querySelector('#squeeze');
const sortButton = document.querySelector('#sort');
const sortStatus = document.querySelector('[data-sort-status]');
const language = createLanguage({
  root: document.querySelector('#language'),
  onChange() {
    stopSort();
    readNumbers(workbench.getText(), { keepHeap: true });
    renderButton();
    benchmark.render();
  },
});
const { translate, formatNumber } = language;
const press = createPress(document.querySelector('.press'));
const workbench = createWorkbench({ root: document.querySelector('#workbench'), translate, onNumbers: readNumbers, onString: readString });

const sorter = createSorter({
  onStep({ values, comparisons, swaps, pair }) {
    press.show(values, pair);
    showSortStatus('sort_running', { comparisons, swaps });
  },
  onEnd({ values, comparisons, swaps }) {
    takeOrder(values);
    showSortStatus('sort_done', { comparisons, swaps });
  },
});

function showSortStatus(key, counts) {
  // The running counter is only for the eyes; a screen reader hears the result.
  sortStatus.setAttribute('aria-live', key === 'sort_done' ? 'polite' : 'off');
  sortStatus.textContent = key ? translate(key).replace(/\{(\w+)\}/g, (_, name) => formatNumber(counts[name])) : '';
}

/** A new order of the same numbers: the string stays as it was. */
function takeOrder(values) {
  current.numbers = [...values];
  workbench.setNumbers(values);
  renderButton();
}

function stopSort() {
  if (!sorter.isRunning()) return;
  sorter.stop();
  press.show(press.numbers());
  takeOrder(press.numbers());
}

function renderButton() {
  button.textContent = translate(press.isSqueezed() ? 'release' : 'squeeze');
  sortButton.textContent = translate(sorter.isRunning() ? 'sort_stop' : 'sort');
  sortButton.disabled = button.disabled || press.isSqueezed();
}

function showResult() {
  const before = current.numbers.join(',').length;
  workbench.showResult({
    text: current.text,
    before: formatNumber(before),
    after: formatNumber(current.text.length),
    ratio: formatNumber(before / current.text.length, 2),
  });
}

function readNumbers(input, { keepHeap = false } = {}) {
  sorter.stop();
  showSortStatus('');
  const { numbers, error, detail } = parseNumbers(input);
  button.disabled = Boolean(error);
  if (error) {
    renderButton();
    workbench.showInputError(error, detail);
    return;
  }
  current = { numbers, text: squeeze(numbers) };
  if (!keepHeap) press.fill(numbers);
  showResult();
  renderButton();
}

function readString(text) {
  try {
    const numbers = unsqueeze(text);
    workbench.showBackError();
    workbench.setNumbers(numbers);
    readNumbers(numbers.join(','));
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    workbench.showBackError(error.message);
  }
}

button.addEventListener('click', () => {
  stopSort();
  showSortStatus('');
  if (press.isSqueezed()) {
    const sorted = unsqueeze(current.text);
    press.release(sorted);
    workbench.setNumbers(sorted);
  } else press.squeeze(current.text);
  renderButton();
});

sortButton.addEventListener('click', () => {
  if (sorter.isRunning()) stopSort();
  else sorter.start(current.numbers);
  renderButton();
});

workbench.setNumbers(PRESETS.thousand());
readNumbers(workbench.getText());
createShelf({ root: document.querySelector('#shelf'), countSets, rankSet, unrankSet, fruitColor });
benchmark = createBenchmark({ root: document.querySelector('#benchmark'), squeeze, unsqueeze, translate, formatNumber });
createDesignPrompt({ translate });
