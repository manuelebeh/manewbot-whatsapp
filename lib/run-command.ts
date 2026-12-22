import {
  isRestrictedGroup,
  canUseRestrictedGroup,
} from './parse-env-lists.ts';
import type { WAMessage } from '@whiskeysockets/baileys';
import type { BotSocket, Command, CommandContext, Config } from '../types/command.ts';

type CommandRule = Pick<Command, 'nom_cmd' | 'alias' | 'classe'>;

interface AclInput {
  cmd: CommandRule;
  config: Pick<Config, 'MODE' | 'RESTRICTED_GROUPS' | 'RESTRICTED_GROUP_ALLOWLIST'>;
  chatJid: string;
  senderJid: string | null | undefined;
  isGroup: boolean;
  isOwner: boolean;
  isStaff: boolean;
  isAdmin: boolean;
  listCmd: (type: 'private' | 'public') => Promise<{ nom_cmd: string }[]>;
  isBanned: (type: 'user' | 'group', id: string | null | undefined) => Promise<boolean>;
  onlyAdminsFindOne: (groupJid: string) => Promise<unknown>;
}

interface RunInput extends Omit<AclInput, 'cmd' | 'config'> {
  cmd: Command;
  skipReact?: boolean;
  config: Config;
  sock: BotSocket;
  msg: WAMessage;
  owerlap: CommandContext;
  resolveCommandReactEnabled: (config: Config) => boolean;
}

function commandMatchesList(cmd: Pick<CommandRule,'nom_cmd'|'alias'>, entries: { nom_cmd: string; }[]) {
  return entries.some(
    (entry) => entry.nom_cmd === cmd.nom_cmd || cmd.alias?.includes(entry.nom_cmd)
  );
}

/**
 * Pure ACL gate — returns true if the command may run.
 * DB access is injected via deps for testability.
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
}: AclInput): Promise<boolean> {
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
}: RunInput) {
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

export {
  commandMatchesList,
  shouldAllowCommand,
  runCommand,
};
