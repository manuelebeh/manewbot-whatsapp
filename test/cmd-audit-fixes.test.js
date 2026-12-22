import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { cmd } from '../lib/commands.js';
import { isAllowedEnvKey } from '../lib/env-keys.js';
import { loadCommands } from '../lib/plugin.js';

describe('cmd-audit-fixes', () => {
  it('registers unique nom_cmd after loading all indexes', async () => {
    const before = cmd.length;
    await loadCommands();
    assert.ok(cmd.length > before);
    const seen = new Map();
    for (const c of cmd) {
      seen.set(c.nom_cmd, (seen.get(c.nom_cmd) || 0) + 1);
    }
    const dups = [...seen.entries()].filter(([, n]) => n > 1);
    assert.deepEqual(dups, [], `duplicate commands: ${dups.map(([k]) => k).join(', ')}`);
  });

  it('setvar uses allowed env keys module', () => {
    assert.equal(isAllowedEnvKey('MODE'), true);
    assert.equal(isAllowedEnvKey('WHATSAPP_NEWSLETTER_JID'), true);
    assert.equal(isAllowedEnvKey('TELEGRAM_BOT_TOKEN'), false);
  });

  it('does not register removed community contact commands', () => {
    const names = new Set(cmd.map((c) => c.nom_cmd));
    assert.equal(names.has('support'), false);
    assert.equal(names.has('developpeur'), false);
    assert.equal(names.has('pginstall'), false);
    assert.equal(names.has('pglist'), false);
    assert.equal(names.has('pgremove'), false);
    assert.ok(names.has('owner'));
    assert.ok(names.has('repo'));
  });

  it('loadCommands ne réenregistre pas les commandes à la reconnexion', async () => {
    await loadCommands();
    const count = cmd.length;
    await loadCommands();
    assert.equal(cmd.length, count);
  });
});
