const random = (size, min, max) => Array.from({ length: size }, () => min + Math.floor(Math.random() * (max - min + 1)));

const CASES = [
  ['case_simple', () => [10, 20, 30, 40, 50]],
  ['case_random_50', () => random(50, 1, 300)],
  ['case_random_100', () => random(100, 1, 300)],
  ['case_random_500', () => random(500, 1, 300)],
  ['case_random_1000', () => random(1000, 1, 300)],
  ['case_one_digit', () => random(50, 1, 9)],
  ['case_two_digits', () => random(100, 10, 99)],
  ['case_three_digits', () => random(900, 100, 300)],
  ['case_triples', () => Array.from({ length: 300 }, (_, i) => [i + 1, i + 1, i + 1]).flat()],
  ['case_nines', () => Array(5).fill(9)],
];

/** Squeezes ten kinds of sets, brings them back and compares. */
export function createBenchmark({ root, squeeze, unsqueeze, translate, formatNumber }) {
  const body = root.querySelector('tbody');
  let results = [];

  function run() {
    results = CASES.map(([key, make]) => {
      const numbers = make();
      const text = squeeze(numbers);
      const isSame = unsqueeze(text).join() === [...numbers].sort((a, b) => a - b).join();
      return { key, before: numbers.join(',').length, after: text.length, isSame };
    });
    render();
  }

  function render() {
    body.replaceChildren(
      ...results.map(({ key, before, after, isSame }) => {
        const row = document.createElement('tr');
        const name = document.createElement('th');
        name.scope = 'row';
        name.textContent = translate(key);
        const cells = [formatNumber(before), formatNumber(after), `×${formatNumber(before / after, 2)}`, translate(isSame ? 'same' : 'different')].map((text) => {
          const cell = document.createElement('td');
          cell.textContent = text;
          return cell;
        });
        row.append(name, ...cells);
        return row;
      }),
    );
  }

  root.querySelector('[data-run]').addEventListener('click', run);
  run();
  return { render };
}
