import { createDropdown } from '../../shared/dropdown.js';
import { storage } from '../../shared/storage.js';
import en from './locales/en.js';
import es from './locales/es.js';
import ru from './locales/ru.js';

const LOCALES = { ru, en, es };
const NAMES = { ru: 'Русский', en: 'English', es: 'Español' };
const KEY = 'numsqueeze.language';

export function createLanguage({ root, onChange }) {
  const known = (code) => (Object.hasOwn(LOCALES, code ?? '') ? code : undefined);
  const fromBrowser = navigator.languages.map((tag) => known(tag.split('-')[0])).find(Boolean);
  let code = known(storage.get(KEY)) ?? fromBrowser ?? 'en';

  const translate = (key) => LOCALES[code][key] ?? LOCALES.en[key] ?? key;
  const formatNumber = (value, digits = 0) => new Intl.NumberFormat(code, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: 'always' }).format(value);

  function apply() {
    document.documentElement.lang = code;
    document.title = translate('page_title');
    dropdown.show(code);
    for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = translate(node.dataset.i18n);
    for (const node of document.querySelectorAll('[data-i18n-label]')) {
      node.setAttribute('aria-label', translate(node.dataset.i18nLabel));
      if (node.title) node.title = translate(node.dataset.i18nLabel);
    }
  }

  const dropdown = createDropdown({
    root,
    lang: true,
    options: Object.entries(NAMES).map(([value, label]) => ({ value, label })),
    onChange(value) {
      code = value;
      storage.set(KEY, code);
      apply();
      onChange();
    },
  });
  apply();
  return { translate, formatNumber };
}
