import { createRound, ROUND } from './domain/quiz.js';

const SIZE = 36;
const LONGEST_MS = 9000;
const PAUSE_MS = 1200;

/** Eight questions: what sort is on the screen, and what is usually asked about sorts at an interview. */
export function createQuiz({ root, facts, translate, createSort, drawBars, runFrames }) {
  const find = (name) => root.querySelector(`[data-${name}]`);
  const canvas = find('film');
  const options = find('options');
  const next = find('next');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let round = [];
  let index = 0;
  let score = 0;
  let chosen = null;
  let cancel = () => {};
  let sort = null;

  /** Shows the sort again and again until the next question. */
  function play(name) {
    const numbers = Array.from({ length: SIZE }, () => 1 + Math.floor(Math.random() * 300));
    let length = 0;
    for (sort = createSort(name, numbers); !sort.isDone; sort.step()) length++;
    sort = createSort(name, numbers);
    // Without motion the middle of the work is shown: the finished parts are already visible there.
    if (still.matches) {
      drawBars(canvas, sort.step(Math.floor(length / 2)));
      return;
    }
    let due = 0;
    let rest = PAUSE_MS;
    cancel = runFrames((passed) => {
      if (sort.isDone) {
        rest -= passed;
        if (rest > 0) return true;
        rest = PAUSE_MS;
        sort = createSort(name, numbers);
      }
      due += (passed * length) / Math.min(LONGEST_MS, length * 40);
      sort.step(Math.floor(due));
      due %= 1;
      drawBars(canvas, sort);
      return true;
    });
  }

  function ask() {
    cancel();
    chosen = null;
    const { kind, answer } = round[index];
    canvas.hidden = kind !== 'watch';
    render();
    if (kind === 'watch') play(answer);
  }

  function answerWith(name) {
    if (chosen) return;
    chosen = name;
    if (name === round[index].answer) score++;
    render();
    next.focus();
  }

  function render() {
    const isOver = index >= ROUND;
    root.toggleAttribute('data-over', isOver);
    if (isOver) {
      canvas.hidden = true;
      options.replaceChildren();
      find('step').textContent = '';
      find('question').textContent = translate('quiz_score').replace('{score}', score).replace('{all}', ROUND);
      find('answer').textContent = translate(score === ROUND ? 'quiz_perfect' : score >= ROUND / 2 ? 'quiz_good' : 'quiz_try');
      next.textContent = translate('quiz_again');
      next.hidden = false;
      return;
    }
    const { kind, answer, options: names } = round[index];
    find('step').textContent = translate('quiz_step').replace('{n}', index + 1).replace('{all}', ROUND);
    find('question').textContent = translate(`ask_${kind}`);
    options.replaceChildren(
      ...names.map((name) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button';
        button.textContent = translate(`sort_${name}`);
        button.disabled = Boolean(chosen);
        if (chosen && name === answer) button.dataset.result = 'right';
        else if (chosen === name) button.dataset.result = 'wrong';
        button.addEventListener('click', () => answerWith(name));
        return button;
      }),
    );
    find('answer').textContent = chosen
      ? `${translate(chosen === answer ? 'quiz_right' : 'quiz_wrong').replace('{name}', translate(`sort_${answer}`))} ${translate(`about_${answer}`)} ${translate('worst_case').replace('{o}', facts[answer].worst)}`
      : '';
    next.textContent = translate(index === ROUND - 1 ? 'quiz_result' : 'quiz_next');
    next.hidden = !chosen;
  }

  function start() {
    round = createRound(facts);
    index = 0;
    score = 0;
    ask();
  }

  next.addEventListener('click', () => {
    if (index >= ROUND) start();
    else {
      index++;
      if (index < ROUND) ask();
      else {
        cancel();
        render();
      }
    }
    find('question').focus();
  });
  new ResizeObserver(() => {
    if (sort && !canvas.hidden) drawBars(canvas, sort);
  }).observe(canvas);
  start();
  return { render };
}
