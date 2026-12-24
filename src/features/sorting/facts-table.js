import { FACTS } from './domain/facts.js';

/** The table to look through before an interview. */
export function createFactsTable({ root, translate }) {
  const body = root.querySelector('tbody');

  function render() {
    body.replaceChildren(
      ...Object.entries(FACTS).map(([name, { best, average, worst, memory, isStable }]) => {
        const row = document.createElement('tr');
        const title = document.createElement('th');
        title.scope = 'row';
        title.textContent = translate(`sort_${name}`);
        const cells = [best, average ?? translate('depends'), worst, memory, translate(isStable ? 'yes' : 'no')].map((text) => {
          const cell = document.createElement('td');
          cell.textContent = text;
          return cell;
        });
        row.append(title, ...cells);
        return row;
      }),
    );
  }
  render();
  return { render };
}
