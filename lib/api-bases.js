'use strict';

const config = require('../set');

function trimSlash(url) {
  return String(url || '').replace(/\/$/, '');
}

function wiktionaryFrWordUrl(word) {
  const base = trimSlash(config.WIKTIONARY_FR_BASE || 'https://fr.wiktionary.org/wiki');
  return base + '/' + encodeURIComponent(word);
}

module.exports = {
  wiktionaryFrWordUrl,
};
