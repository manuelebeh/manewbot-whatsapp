import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';

let mode = 'all-pv';

// Stubs : la configuration et les métadonnées de groupe sont simulées.
const moduleUrl = (file: string) => new URL(file, import.meta.url).href;
mock.module(moduleUrl('../database/wa_conf.ts'), {
  namedExports: { WA_CONF: { findOne: async () => ({ antidelete: mode }) } },
});
mock.module(moduleUrl('../lib/groupe_cache.ts'), {
  namedExports: { getGroupMetadata: async () => ({ subject: 'Groupe test' }) },
});
const { antidelete } = await import('../events/message_upsert_events/antidelete.ts');

const BOT = '999@s.whatsapp.net';
const CHAT = '222@s.whatsapp.net';
const GROUP = '120363000000000000@g.us';
const STATUS = 'status@broadcast';

async function run(configured: string, { chat = CHAT, botJid = BOT, message = { conversation: 'salut' } as object } = {}) {
  mode = configured;
  const key =
    chat === CHAT
      ? { remoteJid: '222@lid', remoteJidAlt: CHAT }
      : { remoteJid: chat, participant: '222@s.whatsapp.net' };
  const deleted = { key, message };
  const sent: { jid: string; payload: any }[] = [];
  const sock = { sendMessage: async (jid: string, payload: any) => sent.push({ jid, payload }) };
  const revoke = { message: { protocolMessage: { key: { id: 'abc' } } } };
  await antidelete(sock as any, revoke as any, '222@s.whatsapp.net', 'protocolMessage', () => deleted as any, chat, botJid);
  return sent;
}

const targets = (sent: { jid: string }[]) => [...new Set(sent.map((entry) => entry.jid))];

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
