export const ROUND = 8;
const OPTIONS = 4;

/** Methods that move in almost the same way: they never stand together in a question about a drawing. */
const TWINS = [
  ['insertion', 'gnome'],
  ['shell', 'comb'],
  ['bubble', 'cocktail'],
];

/** Questions about facts: exactly one option answers "yes". */
export const QUESTIONS = {
  worst_log: ({ worst }) => worst === 'O(n log n)',
  worst_square: ({ worst }) => worst === 'O(n²)',
  best_linear: ({ best }) => best === 'O(n)',
  stable: ({ isStable }) => isStable,
  unstable: ({ isStable }) => !isStable,
  no_compare: (_, name) => name === 'counting' || name === 'radix',
};

function shuffle(list, random) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const areTwins = (a, b) => TWINS.some((pair) => pair.includes(a) && pair.includes(b));

/** Drawings and questions about facts go in turn; a drawing never repeats in one round. */
export function createRound(facts, random = Math.random) {
  const names = Object.keys(facts);
  const drawings = shuffle(names, random);
  const kinds = shuffle(Object.keys(QUESTIONS), random);
  return Array.from({ length: ROUND }, (_, i) => {
    const isDrawing = i % 2 === 0;
    const kind = isDrawing ? 'watch' : kinds[(i - 1) / 2];
    const fits = (name) => QUESTIONS[kind](facts[name], name);
    const answer = isDrawing ? drawings[i / 2] : shuffle(names.filter(fits), random)[0];
    const wrong = names.filter((name) => (isDrawing ? name !== answer && !areTwins(name, answer) : !fits(name)));
    return { kind, answer, options: shuffle([answer, ...shuffle(wrong, random).slice(0, OPTIONS - 1)], random) };
  });
}
