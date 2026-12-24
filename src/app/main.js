// Features do not import each other; this file is the only place where they meet.
import { createBenchmark } from '../features/benchmark/benchmark.js';
import { squeeze, unsqueeze } from '../features/codec/domain/codec.js';
import { countSets, rankSet, unrankSet } from '../features/codec/domain/combinations.js';
import { parseNumbers } from '../features/codec/domain/parse.js';
import { createDesignPrompt } from '../features/design-prompt/design-prompt.js';
import { createLanguage } from '../features/language/language.js';
import { createPress, fruitColor } from '../features/press/press.js';
import { createShelf } from '../features/shelf/shelf.js';
import { createQuiz } from '../features/quiz/quiz.js';
import { FACTS } from '../features/sorting/domain/facts.js';
import { createSort, SORTS } from '../features/sorting/domain/sorts.js';
import { drawBars } from '../features/sorting/bars.js';
import { createFactsTable } from '../features/sorting/facts-table.js';
import { createRace } from '../features/sorting/race.js';
import { createSorter, runFrames } from '../features/sorting/sorter.js';
import { createWorkbench, PRESETS } from '../features/workbench/workbench.js';
import { createDropdown } from '../shared/dropdown.js';

let current;
let benchmark;
let race;
let quiz;
let factsTable;
let method = 'bubble';
/** The heap is in order because a sort has just finished, not because such numbers were typed. */
let isJustSorted = false;
const button = document.querySelector('#squeeze');
const sortButton = document.querySelector('#sort');
const shuffleButton = document.querySelector('#shuffle');
const sortStatus = document.querySelector('[data-sort-status]');
const language = createLanguage({
  root: document.querySelector('#language'),
  onChange() {
    stopSort();
    readNumbers(workbench.getText(), { keepHeap: true });
    methods.rename((name) => translate(`sort_${name}`));
    renderButton();
    benchmark.render();
    race.render();
    quiz.render();
    factsTable.render();
  },
});
const { translate, formatNumber } = language;
const press = createPress(document.querySelector('.press'));
const workbench = createWorkbench({ root: document.querySelector('#workbench'), translate, onNumbers: readNumbers, onString: readString });

const methods = createDropdown({
  root: document.querySelector('#method'),
  options: Object.keys(SORTS).map((name) => ({ value: name, label: translate(`sort_${name}`) })),
  onChange(name) {
    method = name;
    stopSort();
    if (isJustSorted) shuffleHeap();
    showSortStatus();
  },
});
methods.show(method);

const sorter = createSorter({
  onStep({ values, steps, now }) {
    press.show(values, now);
    if (sorter.isSorting()) showSortStatus('sort_running', steps);
  },
  onEnd({ values, steps }) {
    takeOrder(values);
    isJustSorted = true;
    showSortStatus('sort_done', steps);
  },
});

/** Before a sort the line explains the chosen method, later it counts. */
function showSortStatus(key = `about_${method}`, count = 0) {
  // The running counter is only for the eyes; a screen reader hears the rest.
  sortStatus.setAttribute('aria-live', key === 'sort_running' ? 'off' : 'polite');
  sortStatus.textContent = translate(key).replace('{n}', formatNumber(count));
}

/** A new order of the same numbers: the string stays as it was. */
function takeOrder(values) {
  isJustSorted = false;
  current.numbers = [...values];
  workbench.setNumbers(values);
  renderButton();
}

function shuffleHeap(then = () => {}) {
  isJustSorted = false;
  showSortStatus();
  sorter.shuffle(current.numbers, (values) => {
    takeOrder(values);
    then();
  });
  renderButton();
}

function startSort() {
  sorter.start(method, current.numbers);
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
  sortButton.textContent = translate(sorter.isSorting() ? 'sort_stop' : 'sort');
  sortButton.disabled = button.disabled || press.isSqueezed();
  shuffleButton.disabled = sortButton.disabled;
  methods.disable(sortButton.disabled);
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
  isJustSorted = false;
  showSortStatus();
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
  showSortStatus();
  if (press.isSqueezed()) {
    const sorted = unsqueeze(current.text);
    press.release(sorted);
    workbench.setNumbers(sorted);
  } else press.squeeze(current.text);
  renderButton();
});

sortButton.addEventListener('click', () => {
  if (sorter.isSorting()) stopSort();
  else {
    stopSort();
    // A second press after a finished sort shows the work again.
    if (isJustSorted) shuffleHeap(startSort);
    else startSort();
  }
  renderButton();
});

shuffleButton.addEventListener('click', () => {
  stopSort();
  shuffleHeap();
});

workbench.setNumbers(PRESETS.thousand());
readNumbers(workbench.getText());
createShelf({ root: document.querySelector('#shelf'), countSets, rankSet, unrankSet, fruitColor });
benchmark = createBenchmark({ root: document.querySelector('#benchmark'), squeeze, unsqueeze, translate, formatNumber });
race = createRace({ root: document.querySelector('#race'), translate, formatNumber, fruitColor });
factsTable = createFactsTable({ root: document.querySelector('.facts'), translate });
quiz = createQuiz({ root: document.querySelector('.quiz'), facts: FACTS, translate, createSort, drawBars: (canvas, sort) => drawBars(canvas, sort, fruitColor), runFrames });
createDesignPrompt({ translate });
