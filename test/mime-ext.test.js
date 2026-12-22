import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { extensionFromMime } from '../lib/mime-ext.js';

describe('mime-ext', () => {
  it('maps common WhatsApp mime types', () => {
    assert.equal(extensionFromMime('image/jpeg'), 'jpg');
    assert.equal(extensionFromMime('video/mp4'), 'mp4');
    assert.equal(extensionFromMime('audio/ogg; codecs=opus'), 'ogg');
  });

  it('falls back for unknown mime', () => {
    assert.equal(extensionFromMime('application/x-custom'), 'x-custom');
    assert.equal(extensionFromMime(''), 'bin');
  });
});
