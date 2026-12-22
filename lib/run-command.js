// @ts-check
'use strict';

const {
  isRestrictedGroup,
  canUseRestrictedGroup,
} = require('./parse-env-lists');

/**
 * @typedef {import('../types/command').Command} Command
 * @typedef {Pick<Command, 'nom_cmd' | 'alias' | 'classe'>} CommandRule
 *
 * @typedef {object} AclInput
 * @property {CommandRule} cmd
 * @property {Pick<import('../types/command').Config, 'MODE' | 'RESTRICTED_GROUPS' | 'RESTRICTED_GROUP_ALLOWLIST'>} config
 * @property {string} chatJid
 * @property {string | null | undefined} senderJid
 * @property {boolean} isGroup
 * @property {boolean} isOwner
 * @property {boolean} isStaff
 * @property {boolean} isAdmin
 * @property {(type: 'private' | 'public') => Promise<{ nom_cmd: string }[]>} listCmd
 * @property {(type: 'user' | 'group', id: string | null | undefined) => Promise<boolean>} isBanned
 * @property {(groupJid: string) => Promise<unknown>} onlyAdminsFindOne
 *
 * @typedef {object} RunInput
 * @property {Command} cmd
 * @property {boolean} [skipReact]
 * @property {import('../types/command').Config} config
 * @property {import('../types/command').BotSocket} sock
 * @property {import('@whiskeysockets/baileys').WAMessage} msg
 * @property {import('../types/command').CommandContext} owerlap
 * @property {(config: import('../types/command').Config) => boolean} resolveCommandReactEnabled
 */

/**
 * @param {Pick<CommandRule, 'nom_cmd' | 'alias'>} cmd
 * @param {{ nom_cmd: string }[]} entries
 */
function commandMatchesList(cmd, entries) {
  return entries.some(
    (entry) => entry.nom_cmd === cmd.nom_cmd || cmd.alias?.includes(entry.nom_cmd)
  );
}

/**
 * Pure ACL gate — returns true if the command may run.
 * DB access is injected via deps for testability.
 *
 * @param {AclInput} input
 * @returns {Promise<boolean>}
 */
async function shouldAllowCommand({
  cmd,
  config,
  chatJid,
  senderJid,
  isGroup,
  isOwner,
  isStaff,
  isAdmin,
  listCmd,
  isBanned,
  onlyAdminsFindOne,
}) {
  if (chatJid.endsWith('@newsletter')) {
    return true;
  }

  if (cmd.classe === 'Owner' && !isOwner) {
    return false;
  }

  const privateCmds = await listCmd('private');
  const publicCmds = await listCmd('public');
  const isPrivateCmd = commandMatchesList(cmd, privateCmds);
  const isPublicCmd = commandMatchesList(cmd, publicCmds);

  if (config.MODE !== 'public' && !isStaff && !isPublicCmd) {
    return false;
  }
  if (config.MODE === 'public' && !isStaff && isPrivateCmd) {
    return false;
  }
  if (isRestrictedGroup(chatJid, config) && !canUseRestrictedGroup(senderJid, isStaff, config)) {
    return false;
  }
  if (!isStaff && (await isBanned('user', senderJid))) {
    return false;
  }
  if (!isStaff && isGroup && (await isBanned('group', chatJid))) {
    return false;
  }
  if (!isAdmin && isGroup && (await onlyAdminsFindOne(chatJid))) {
    return false;
  }

  return true;
}

/** @param {Omit<AclInput, 'cmd' | 'config'> & RunInput} input */
async function runCommand({
  cmd,
  skipReact = false,
  config,
  chatJid,
  senderJid,
  isGroup,
  isOwner,
  isStaff,
  isAdmin,
  sock,
  msg,
  owerlap,
  listCmd,
  isBanned,
  onlyAdminsFindOne,
  resolveCommandReactEnabled,
}) {
  const allowed = await shouldAllowCommand({
    cmd,
    config,
    chatJid,
    senderJid,
    isGroup,
    isOwner,
    isStaff,
    isAdmin,
    listCmd,
    isBanned,
    onlyAdminsFindOne,
  });
  if (!allowed) {
    return;
  }

  if (!skipReact && resolveCommandReactEnabled(config)) {
    await sock.sendMessage(chatJid, {
      react: {
        text: cmd.react || '🪄',
        key: msg.key,
      },
    });
  }

  await cmd.fonction(chatJid, sock, owerlap);
}

module.exports = {
  commandMatchesList,
  shouldAllowCommand,
  runCommand,
};
