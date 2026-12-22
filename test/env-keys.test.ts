import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { ALLOWED_ENV_KEYS, isAllowedEnvKey } from '../lib/env-keys.ts';
import { updateEnvFile } from '../lib/manage_env.ts';
import fs from 'fs';
import os from 'os';
import path from 'path';

describe('env-keys', () => {
  it('ALLOWED_ENV_KEYS is frozen and non-empty', () => {
    assert.ok(Object.isFrozen(ALLOWED_ENV_KEYS));
    assert.ok(ALLOWED_ENV_KEYS.includes('PREFIXE'));
    assert.ok(ALLOWED_ENV_KEYS.includes('COMMAND_REACT'));
    assert.ok(ALLOWED_ENV_KEYS.includes('WHATSAPP_NEWSLETTER_JID'));
    assert.ok(ALLOWED_ENV_KEYS.includes('WHATSAPP_NEWSLETTER_NAME'));
  });

  it('isAllowedEnvKey is case-insensitive', () => {
    assert.equal(isAllowedEnvKey('prefixe'), true);
    assert.equal(isAllowedEnvKey('PREFIXE'), true);
    assert.equal(isAllowedEnvKey('SECRET_TOKEN'), false);
    assert.equal(isAllowedEnvKey(123 as unknown as string), false);
  });
});

describe('manage_env updateEnvFile', () => {
  it('writes and updates allowed keys only', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ovl-env-'));
    const envPath = path.join(dir, '.env');

    updateEnvFile(envPath, 'PREFIXE', '!');
    assert.match(fs.readFileSync(envPath, 'utf8'), /^PREFIXE=!\n?$/);

    updateEnvFile(envPath, 'prefixe', '??');
    assert.match(fs.readFileSync(envPath, 'utf8'), /^PREFIXE=\?\?\n?$/);

    assert.throws(() => updateEnvFile(envPath, 'EVIL', 'x'), /non autorisée/);
  });
});
