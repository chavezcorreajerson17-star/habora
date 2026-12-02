import { translations } from './translations.js';

const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navegacion');
const languageControl = document.querySelector('.language-control');
const languageSelect = document.querySelector('#language');
const storageKey = 'habora-language';

const localizedElements = [...document.querySelectorAll('[data-i18n]')].map((element) => {
  const attribute = element.dataset.i18nAttr;
  return {
    element,
    key: element.dataset.i18n,
    attribute,
    original: attribute ? element.getAttribute(attribute) : element.textContent,
  };
});

let activeLanguage = 'es';

function setMenu(open) {
  const labels = translations[activeLanguage];
  const label = open ? labels?.closeMenu ?? 'Cerrar menú' : labels?.openMenu ?? 'Abrir menú';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', label);
}

function setLanguage(language) {
  if (language !== 'es' && !Object.hasOwn(translations, language)) return;

  const copy = translations[language];
  activeLanguage = language;
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  languageSelect.value = language;

  for (const { element, key, attribute, original } of localizedElements) {
    const value = copy?.[key] ?? original;
    if (attribute) element.setAttribute(attribute, value);
    else element.textContent = value;
  }

  setMenu(menu.getAttribute('aria-expanded') === 'true');
}

try {
  setLanguage(localStorage.getItem(storageKey) || 'es');
} catch {
  setLanguage('es');
}
languageControl.hidden = false;

languageSelect.addEventListener('change', () => {
  setLanguage(languageSelect.value);
  try {
    localStorage.setItem(storageKey, activeLanguage);
  } catch {
    // The switch still works when the browser blocks storage.
  }
});

menu.addEventListener('click', () => {
  setMenu(menu.getAttribute('aria-expanded') === 'false');
});

navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
