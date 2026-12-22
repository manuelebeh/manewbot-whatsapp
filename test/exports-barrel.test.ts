import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as upsertEvents from '../events/message_upsert_events/index.ts';
import * as events from '../events/index.ts';

describe('exports-barrel', () => {
  it('message_upsert_events barrel exports only functions', () => {
    const barrel = upsertEvents;
    for (const [name, fn] of Object.entries(barrel)) {
      assert.equal(typeof fn, 'function', `${name} must be a function`);
    }
    assert.ok(barrel.getJid);
    assert.ok(barrel.rankAndLevelUp);
  });

  it('events index exports only functions', () => {
    const barrel = events;
    const expected = [
      'message_upsert',
      'group_participants_update',
      'group_update',
      'connection_update',
      'call',
      'dl_save_media_ms',
      'recup_msg',
    ];
    for (const name of expected) {
      assert.equal(typeof (barrel as Record<string, unknown>)[name], 'function', `${name} must be a function`);
    }
  });
});
