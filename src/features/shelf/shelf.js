/** A tiny model of the method: all sets of three numbers from 1 to 4 stand on one shelf, each in its own place. */
const SIZE = 3;
const MAX = 4;

export function createShelf({ root, countSets, rankSet, unrankSet, fruitColor }) {
  const jars = root.querySelector('[data-jars]');
  const pickers = root.querySelector('[data-pickers]');
  const answer = root.querySelector('[data-place]');
  const chosen = [2, 4, 2];
  const drops = [];

  function drop(value) {
    const node = document.createElement('span');
    node.className = 'drop';
    paint(node, value);
    return node;
  }

  function paint(node, value) {
    node.style.setProperty('--fruit', fruitColor(value, MAX));
    node.style.color = value === MAX ? '#ffffff' : '';
    node.textContent = value;
  }

  for (let place = 0; place < Number(countSets(SIZE, MAX)); place++) {
    const jar = document.createElement('li');
    const number = document.createElement('b');
    number.textContent = place;
    const inside = document.createElement('span');
    inside.append(...unrankSet(BigInt(place), SIZE, MAX).map(drop));
    jar.append(inside, number);
    jars.append(jar);
  }

  chosen.forEach((value, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'drop drop--big';
    button.addEventListener('click', () => {
      chosen[i] = (chosen[i] % MAX) + 1;
      render();
    });
    drops.push(button);
    pickers.append(button);
  });

  function render() {
    chosen.forEach((value, i) => paint(drops[i], value));
    const place = Number(rankSet([...chosen].sort((a, b) => a - b), MAX));
    [...jars.children].forEach((jar, i) => jar.toggleAttribute('data-chosen', i === place));
    answer.textContent = place;
  }
  render();
}
