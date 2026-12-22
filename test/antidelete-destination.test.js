'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');

let mode = 'all-pv';

// Stubs : pas de node_modules ni de base de données.
const originalLoad = Module._load;
Module._load = function load(request, parent, isMain) {
  if (request === '../../database/wa_conf') {
    return { WA_CONF: { findOne: async () => ({ antidelete: mode }) } };
  }
  if (request === '../../lib/groupe_cache') {
    return { getGroupMetadata: async () => ({ subject: 'Groupe test' }) };
  }
  return originalLoad.call(this, request, parent, isMain);
};
let antidelete;
try {
  ({ antidelete } = require('../events/message_upsert_events/antidelete'));
} finally {
  Module._load = originalLoad;
}

const BOT = '999@s.whatsapp.net';
const CHAT = '222@s.whatsapp.net';
const GROUP = '120363000000000000@g.us';
const STATUS = 'status@broadcast';

async function run(configured, { chat = CHAT, botJid = BOT, message = { conversation: 'salut' } } = {}) {
  mode = configured;
  const key =
    chat === CHAT
      ? { remoteJid: '222@lid', remoteJidAlt: CHAT }
      : { remoteJid: chat, participant: '222@s.whatsapp.net' };
  const deleted = { key, message };
  const sent = [];
  const sock = { sendMessage: async (jid, payload) => sent.push({ jid, payload }) };
  const revoke = { message: { protocolMessage: { key: { id: 'abc' } } } };
  await antidelete(sock, revoke, '222@s.whatsapp.net', 'protocolMessage', () => deleted, chat, botJid);
  return sent;
}

const targets = (sent) => [...new Set(sent.map((entry) => entry.jid))];

describe('antidelete : destination', () => {
  for (const chat of [CHAT, GROUP]) {
    it(`pv envoie dans l'inbox du bot (${chat})`, async () => {
      const sent = await run('all-pv', { chat });
      assert.deepEqual(targets(sent), [BOT]);
      assert.equal(sent[1].payload.text, 'salut');
    });

    it(`org renvoie dans le chat d'origine (${chat})`, async () => {
      const sent = await run('all-org', { chat });
      assert.deepEqual(targets(sent), [chat]);
      assert.ok(sent[1].payload.forward);
    });
  }

  it('pv transfère les médias vers le bot', async () => {
    const sent = await run('all-pv', { message: { imageMessage: {} } });
    assert.deepEqual(targets(sent), [BOT]);
    assert.ok(sent[1].payload.forward);
  });

  it('une valeur sans suffixe vaut pv', async () => {
    assert.deepEqual(targets(await run('all')), [BOT]);
  });

  for (const configured of ['status-pv', 'status-org']) {
    it(`${configured} : un statut supprimé n'est pas republié`, async () => {
      assert.deepEqual(targets(await run(configured, { chat: STATUS })), [BOT]);
    });

    it(`${configured} : sans botJid, rien n'est envoyé pour un statut`, async () => {
      assert.deepEqual(await run(configured, { chat: STATUS, botJid: '' }), []);
    });
  }

  it("pv sans botJid n'envoie rien", async () => {
    assert.deepEqual(await run('all-pv', { botJid: '' }), []);
  });
});
