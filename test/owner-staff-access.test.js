import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { cmd, registerCommand } from '../lib/commands.js';

// Stubs : les commandes se chargent sans base de données ni fichiers.
const waConfRow = { save: async () => {} };
const WA_CONF = { findOrCreate: async () => [waConfRow] };
const stubs = {
  '../cmd/status/deps.js': { registerCommand, WA_CONF, config: { PREFIXE: '.' } },
  '../cmd/tools/deps.js': {
    fs: { readFileSync: () => '[]' },
    config: { PREFIXE: '.' },
    pkg: {},
    stylize: (text) => text,
    WA_CONF,
  },
  '../lib/menu-helpers.js': {
    groupCommandsByClass: () => ({}),
    buildStatusHeader: () => '',
    sendThemedCaption: async () => {},
  },
};
for (const [file, namedExports] of Object.entries(stubs)) {
  mock.module(new URL(file, import.meta.url).href, { namedExports });
}
await import('../cmd/status/toggles.js');
await import('../cmd/tools/menus/theme.js');

const DENIED = /réservée|Seuls les utilisateurs|pas le droit|pas l'autorisation/i;

async function isAllowed(name, { isOwner = false, isSudo = false }) {
  const replies = [];
  const record = async (text) => {
    replies.push(typeof text === 'string' ? text : text.text || text.caption || '');
  };
  const command = cmd.find((entry) => entry.nom_cmd === name);
  await command.fonction(
    '123@s.whatsapp.net',
    { sendMessage: async (_jid, payload) => record(payload) },
    {
      isOwner,
      isSudo,
      isStaff: isOwner || isSudo,
      arg: [],
      auteur_Message: '111@s.whatsapp.net',
      auteur_Msg_Repondu: '222@s.whatsapp.net',
      getJid: async (jid) => jid,
      repondre: record,
      ms: {},
    }
  );
  assert.ok(replies.length > 0, `${name} : aucune réponse`);
  return !replies.some((text) => DENIED.test(text));
}

describe('accès owner/sudo', () => {
  for (const name of ['lecture_status', 'dl_status', 'likestatus', 'theme']) {
    it(`${name} : owner et sudo autorisés, autres refusés`, async () => {
      assert.equal(await isAllowed(name, { isOwner: true }), true, 'owner');
      assert.equal(await isAllowed(name, { isSudo: true }), true, 'sudo');
      assert.equal(await isAllowed(name, {}), false, 'autre');
    });
  }
});
