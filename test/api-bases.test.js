import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { wiktionaryFrWordUrl } from '../lib/api-bases.js';

describe('api-bases', () => {
  it('builds wiktionary URL from config', () => {
    assert.match(wiktionaryFrWordUrl('chat'), /wiktionary.*chat/i);
  });
});
