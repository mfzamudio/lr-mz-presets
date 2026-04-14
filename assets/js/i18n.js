/**
 * i18n.js — módulo de internacionalización
 * Idiomas: es (default), en, fr
 * Uso: I18n.init() en cada página, I18n.t('clave.anidada') para obtener texto
 */
const I18n = (() => {
  const SUPPORTED = ['es', 'en', 'fr'];
  const DEFAULT_LANG = 'es';
  const STORAGE_KEY = 'lr_presets_lang';

  let current = DEFAULT_LANG;
  let data = {};
  const listeners = [];

  /**
   * Carga el archivo JSON del idioma y renderiza la página.
   * @param {string} lang - Código de idioma: 'es' | 'en' | 'fr'
   */
  async function load(lang) {
    if (!SUPPORTED.includes(lang)) lang = DEFAULT_LANG;

    // Detectar base path: desde preset/[slug].html hay que ir un nivel arriba
    const depth = window.location.pathname.replace(/\/[^/]*$/, '').split('/').filter(Boolean).length;
    const isSubdir = depth > 0 && !window.location.pathname.endsWith('/') && window.location.pathname.includes('/preset/');
    const base = isSubdir ? '../' : './';

    try {
      const res = await fetch(`${base}i18n/${lang}.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.json();
      current = lang;
      localStorage.setItem(STORAGE_KEY, lang);
      render();
      listeners.forEach(fn => fn(lang));
    } catch (err) {
      console.error(`[i18n] No se pudo cargar el idioma "${lang}":`, err);
    }
  }

  /**
   * Obtiene la cadena de texto para una clave dot-notation.
   * @param {string} key - Ej: 'hero.headline', 'difficulty.beginner'
   * @returns {string}
   */
  function t(key) {
    return key.split('.').reduce((obj, k) => obj?.[k], data) ?? key;
  }

  /**
   * Aplica las traducciones a todos los elementos [data-i18n] del DOM.
   */
  function render() {
    // Textos
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const val = t(el.dataset.i18n);
      if (val !== el.dataset.i18n) el.textContent = val;
    });
    // Placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const val = t(el.dataset.i18nPlaceholder);
      if (val !== el.dataset.i18nPlaceholder) el.placeholder = val;
    });
    // Títulos (title attribute)
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const val = t(el.dataset.i18nTitle);
      if (val !== el.dataset.i18nTitle) el.title = val;
    });
    // Atributo lang del documento
    document.documentElement.lang = current;
    // Estado activo en el selector de idioma
    document.querySelectorAll('[data-lang]').forEach(btn => {
      btn.classList.toggle('lang-active', btn.dataset.lang === current);
    });
    // Texto del botón del selector
    const currentLabel = document.getElementById('lang-current');
    if (currentLabel) currentLabel.textContent = current.toUpperCase();
  }

  /**
   * Registra un callback que se ejecuta cada vez que cambia el idioma.
   * @param {Function} fn - Recibe el código del nuevo idioma como argumento
   */
  function on(fn) {
    listeners.push(fn);
  }

  /**
   * Detecta e inicializa el idioma. Llamar una vez por página.
   */
  function init() {
    const saved = localStorage.getItem(STORAGE_KEY);
    const browser = (navigator.language || '').slice(0, 2).toLowerCase();
    const lang = (saved && SUPPORTED.includes(saved))
      ? saved
      : (SUPPORTED.includes(browser) ? browser : DEFAULT_LANG);
    load(lang);
  }

  return { load, t, render, on, init, get current() { return current; } };
})();
