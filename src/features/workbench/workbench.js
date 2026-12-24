const RESULT_VISIBLE_MS = 3000;

const random = (size, min = 1, max = 300) => Array.from({ length: size }, () => min + Math.floor(Math.random() * (max - min + 1)));
export const PRESETS = {
  few: () => random(5),
  fifty: () => random(50),
  hundreds: () => random(300),
  thousand: () => random(1000),
  digits: () => random(50, 1, 9),
  triples: () => Array.from({ length: 300 }, (_, i) => [i + 1, i + 1, i + 1]).flat(),
};

/** The numbers, the string, and the way back. */
export function createWorkbench({ root, translate, onNumbers, onString }) {
  const find = (name) => root.querySelector(`[data-${name}]`);
  const input = find('input');
  const inputError = find('input-error');
  const output = find('output');
  const back = find('back');
  const backError = find('back-error');
  const status = find('status');
  let timer;

  input.addEventListener('input', () => onNumbers(input.value));
  root.querySelectorAll('[data-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      input.value = PRESETS[button.dataset.preset]().join(',');
      onNumbers(input.value);
    });
  });
  find('back-form').addEventListener('submit', (event) => {
    event.preventDefault();
    onString(back.value.trim());
  });
  back.addEventListener('input', () => showError(backError, back));
  find('copy').addEventListener('click', async () => {
    let key = 'copied';
    try {
      await navigator.clipboard.writeText(output.textContent);
    } catch (error) {
      console.error(error);
      key = 'copy_failed';
    }
    status.textContent = translate(key);
    clearTimeout(timer);
    timer = setTimeout(() => {
      status.textContent = '';
    }, RESULT_VISIBLE_MS);
  });

  function showError(node, field, error, detail = '') {
    node.textContent = error ? translate(`error_${error}`).replace('{detail}', detail) : '';
    field.toggleAttribute('aria-invalid', Boolean(error));
    if (error) field.setAttribute('aria-invalid', 'true');
  }

  return {
    setNumbers(numbers) {
      input.value = numbers.join(',');
    },
    getText: () => input.value,
    showResult({ text, before, after, ratio }) {
      showError(inputError, input);
      output.textContent = text;
      find('copy').disabled = false;
      find('before').textContent = before;
      find('after').textContent = after;
      find('ratio').textContent = ratio;
    },
    showInputError(error, detail) {
      showError(inputError, input, error, detail);
      output.textContent = '';
      find('copy').disabled = true;
      for (const name of ['before', 'after', 'ratio']) find(name).textContent = '–';
    },
    showBackError: (error) => showError(backError, back, error),
  };
}
