import config from '../set.js';

function trimSlash(url) {
  return String(url || '').replace(/\/$/, '');
}

function wiktionaryFrWordUrl(word) {
  const base = trimSlash(config.WIKTIONARY_FR_BASE || 'https://fr.wiktionary.org/wiki');
  return base + '/' + encodeURIComponent(word);
}

export {
  wiktionaryFrWordUrl,
};
