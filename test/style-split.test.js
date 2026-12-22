import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fancy from '../lib/style.js';

describe('style-split', () => {
  it('re-exports maps and apply from lib/style', () => {
    assert.equal(typeof fancy.apply, 'function');
    assert.equal(typeof fancy.list, 'function');
    assert.ok(fancy[0]);
    assert.equal(fancy.apply(fancy[0], 'abc'), fancy.apply(fancy[0], 'abc'));
  });
});
