import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getJid as fromModule } from '../events/message_upsert_events/cache_jid.js';
import { getJid as fromBarrel } from '../events/message_upsert_events/index.js';
import { buildMessageUpsertContext } from '../lib/message-upsert/build-context.js';

describe('message-upsert-context', () => {
  it('getJid is a function via cache_jid and events barrel', () => {
    assert.equal(typeof fromModule, 'function');
    assert.equal(typeof fromBarrel, 'function');
    assert.equal(fromModule, fromBarrel);
  });

  it('buildMessageUpsertContext is exported', () => {
    assert.equal(typeof buildMessageUpsertContext, 'function');
  });
});
