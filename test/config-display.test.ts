import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatConfigValue } from '../lib/config-display.ts';

describe('config-display', () => {
  it('masks DATABASE entirely', () => {
    assert.equal(formatConfigValue('DATABASE', 'postgres://user:pass@host/db'), '[MASQUÉ]');
  });

  it('masks API keys with truncation', () => {
    const masked = formatConfigValue('GOOGLE_SEARCH_API_KEY', 'abcdefghijklmnop');
    assert.equal(masked, 'abcd…mnop');
  });

  it('leaves normal values visible', () => {
    assert.equal(formatConfigValue('MODE', 'private'), 'private');
  });

  it('masks TELEGRAM_BOT_TOKEN entirely', () => {
    assert.equal(formatConfigValue('TELEGRAM_BOT_TOKEN', '123:ABCsecret'), '[MASQUÉ]');
  });

  it('masks ACRCLOUD_HOST like other API config', () => {
    const masked = formatConfigValue('ACRCLOUD_HOST', 'identify-eu-west-1.acrcloud.com');
    assert.equal(masked, 'iden….com');
  });
});
