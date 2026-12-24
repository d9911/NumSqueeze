/**
 * A drop-down list: one button and a list of options.
 * The focus stays on the button; the active option is named with aria-activedescendant.
 */
export function createDropdown({ root, options, lang = false, onChange }) {
  const button = root.querySelector('[role="combobox"]');
  const list = root.querySelector('[role="listbox"]');
  const text = button.querySelector('[data-value]');
  let selected = 0;
  let active = 0;

  const items = options.map(({ value, label }, i) => {
    const item = document.createElement('li');
    item.id = `${list.id}-${value}`;
    item.setAttribute('role', 'option');
    if (lang) item.lang = value;
    item.textContent = label;
    item.addEventListener('click', () => choose(i));
    item.addEventListener('pointermove', () => setActive(i));
    return item;
  });
  list.append(...items);

  const isOpen = () => !list.hidden;

  function setActive(index) {
    active = index;
    items.forEach((item, i) => item.toggleAttribute('data-active', i === index));
    button.setAttribute('aria-activedescendant', items[index].id);
    // Only the list is scrolled, never the page.
    const { offsetTop, offsetHeight } = items[index];
    if (offsetTop < list.scrollTop) list.scrollTop = offsetTop;
    else if (offsetTop + offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = offsetTop + offsetHeight - list.clientHeight;
  }

  function toggle(open) {
    list.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    if (open) setActive(selected);
    else button.removeAttribute('aria-activedescendant');
  }

  function show(index) {
    selected = index;
    text.textContent = options[index].label;
    items.forEach((item, i) => item.setAttribute('aria-selected', String(i === index)));
  }

  function choose(index) {
    toggle(false);
    if (index === selected) return;
    show(index);
    onChange(options[index].value);
  }

  button.addEventListener('click', () => toggle(!isOpen()));
  button.addEventListener('blur', () => toggle(false));
  // Without this a press on an option would take the focus away and close the list before the click.
  list.addEventListener('pointerdown', (event) => event.preventDefault());
  button.addEventListener('keydown', (event) => {
    const { key } = event;
    const last = options.length - 1;
    const moves = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last };
    if (key in moves) {
      event.preventDefault();
      if (isOpen()) setActive(moves[key]);
      else toggle(true);
    } else if (isOpen() && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      choose(active);
    } else if (isOpen() && key === 'Escape') toggle(false);
    else if (key.length === 1 && key !== ' ') {
      const found = options.findIndex(({ label }) => label.toLowerCase().startsWith(key.toLowerCase()));
      if (found >= 0) {
        if (!isOpen()) toggle(true);
        setActive(found);
      }
    }
  });

  return {
    show: (value) => show(options.findIndex((option) => option.value === value)),
    /** New texts after a change of the language. */
    rename(getLabel) {
      options.forEach((option, i) => {
        option.label = getLabel(option.value);
        items[i].textContent = option.label;
      });
      text.textContent = options[selected].label;
    },
    disable(isDisabled) {
      button.disabled = isDisabled;
      if (isDisabled) toggle(false);
    },
  };
}
