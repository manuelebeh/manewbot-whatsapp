'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

describe('api-bases', () => {
  it('builds wiktionary URL from config', () => {
    const { wiktionaryFrWordUrl } = require('../lib/api-bases');
    assert.match(wiktionaryFrWordUrl('chat'), /wiktionary.*chat/i);
  });
});
