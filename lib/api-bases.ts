import config from '../set.ts';

function trimSlash(url: string) {
  return String(url || '').replace(/\/$/, '');
}

function wiktionaryFrWordUrl(word: string) {
  const base = trimSlash(config.WIKTIONARY_FR_BASE || 'https://fr.wiktionary.org/wiki');
  return base + '/' + encodeURIComponent(word);
}

export {
  wiktionaryFrWordUrl,
};
