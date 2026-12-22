'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const { cmd } = require('../lib/commands');

// Stubs : les commandes se chargent sans node_modules ni base de données.
const waConfRow = { save: async () => {} };
const WA_CONF = { findOrCreate: async () => [waConfRow] };
const stubs = {
  'cmd/economy/deps.js': {
    getInfosUtilisateur: async () => ({}),
    modifierSolde: async () => {},
    resetEconomie: async () => true,
    generateUserId: () => 'User-test',
    ECONOMIE: { findOne: async () => ({}) },
  },
  'cmd/status/deps.js': {
    registerCommand: require('../lib/commands').registerCommand,
    WA_CONF,
    config: { PREFIXE: '.' },
  },
  'cmd/tools/deps.js': {
    fs: { readFileSync: () => '[]' },
    config: { PREFIXE: '.' },
    pkg: {},
    stylize: (text) => text,
    WA_CONF,
  },
  'lib/menu-helpers.js': {},
};
const byPath = new Map(
  Object.entries(stubs).map(([file, exports]) => [path.join(root, file), exports])
);

const originalLoad = Module._load;
Module._load = function load(request, parent, isMain) {
  if (request.startsWith('.')) {
    const resolved = Module._resolveFilename(request, parent, isMain);
    if (byPath.has(resolved)) return byPath.get(resolved);
  }
  return originalLoad.call(this, request, parent, isMain);
};
try {
  require('../cmd/economy/admin');
  require('../cmd/economy/wallet');
  require('../cmd/status/toggles');
  require('../cmd/tools/menus/theme');
} finally {
  Module._load = originalLoad;
}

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
  for (const name of ['don', 'resetaccount', 'lecture_status', 'dl_status', 'likestatus', 'theme']) {
    it(`${name} : owner et sudo autorisés, autres refusés`, async () => {
      assert.equal(await isAllowed(name, { isOwner: true }), true, 'owner');
      assert.equal(await isAllowed(name, { isSudo: true }), true, 'sudo');
      assert.equal(await isAllowed(name, {}), false, 'autre');
    });
  }
});
