import { canModerateTarget } from './parse-env-lists.ts';
import type { BotSocket, CommandContext } from '../types/command.ts';
import type { WAMessage } from '@whiskeysockets/baileys';
import type { Participant } from '../types/command.ts';

function groupReply(sock: BotSocket, chatJid: string, ms: WAMessage, text: string, payload = {}) {
  return sock.sendMessage(chatJid, { text, ...payload }, { quoted: ms });
}

async function resolveModerationTarget(ctx: CommandContext, sock: BotSocket, chatJid: string, argIndex = 0) {
  const { getJid, auteur_Msg_Repondu, arg } = ctx;
  const raw =
    auteur_Msg_Repondu ||
    (arg[argIndex]?.includes('@') ? arg[argIndex].replace('@', '') + '@lid' : undefined);
  return getJid(raw, chatJid, sock);
}

function getAdminJids(participants: Participant[]) {
  return participants.filter((member: Participant) => member.admin).map((member: Participant) => member.jid);
}

function getSuperAdminJid(participants: Participant[]) {
  return participants.find((member: Participant) => member.admin === 'superadmin')?.jid || participants[0]?.jid;
}

function getKickallAllowed(participants: Participant[], botJid: string, ownerJid: string) {
  return [getSuperAdminJid(participants), botJid, ownerJid].filter(Boolean);
}

function canRunKickall(actorJid: string | null | undefined, kickallAllowed: (string | undefined)[], isOwner: boolean) {
  return kickallAllowed.includes(actorJid as string) || isOwner;
}

function filterKickableMembers(participants: Participant[], isOwner: boolean, ownerJid: string, sudoJids: string[], prefix: string | null = null) {
  return participants
    .filter(
      (member: Participant) =>
        (!prefix || member.jid?.startsWith(prefix)) &&
        !member.admin &&
        canModerateTarget(isOwner, member.jid as string, ownerJid, sudoJids)
    )
    .map((member: Participant) => member.jid);
}

function moderationDeniedText(isOwner: boolean, targetJid: string, ownerJid: string, verb: string) {
  if (ownerJid && targetJid === ownerJid) {
    return `Impossible ${verb} le propriétaire du bot.`;
  }
  return `Seul le propriétaire du bot peut ${verb} un utilisateur sudo.`;
}

async function ensureGoodbyeDisabled(chatJid: string, GroupSettings: any, sock: BotSocket, ms: WAMessage, message: string) {
  const record = await GroupSettings.findOne({ where: { id: chatJid } });
  if (record?.goodbye === 'oui') {
    groupReply(sock, chatJid, ms, message);
    return false;
  }
  return true;
}

function requireGroup(ctx: CommandContext, sock: BotSocket, chatJid: string, ms: WAMessage) {
  if (!ctx.verif_Groupe) {
    groupReply(sock, chatJid, ms, 'Commande utilisable uniquement dans les groupes.');
    return false;
  }
  return true;
}

function requireGroupAdmin(ctx: CommandContext, sock: BotSocket, chatJid: string, ms: WAMessage) {
  if (!ctx.isSudo && !ctx.verif_Admin) {
    groupReply(sock, chatJid, ms, "Vous n'avez pas la permission d'utiliser cette commande.");
    return false;
  }
  return true;
}

function requireBotAdmin(ctx: CommandContext, sock: BotSocket, chatJid: string, ms: WAMessage) {
  if (!ctx.verif_Bot_Admin) {
    groupReply(sock, chatJid, ms, 'Je dois être administrateur pour effectuer cette action.');
    return false;
  }
  return true;
}

async function prepareKickall(ctx: CommandContext, sock: BotSocket, chatJid: string, ms: WAMessage, GroupSettings: any, options: { deniedMsg?: string; goodbyeMsg?: string } = {}) {
  if (!requireGroup(ctx, sock, chatJid, ms)) return null;

  const participants: Participant[] = ctx.infos_Groupe.participants ?? [];
  const kickallAllowed = getKickallAllowed(participants, ctx.id_Bot, ctx.ownerJid);

  if (!canRunKickall(ctx.auteur_Message, kickallAllowed, ctx.isOwner)) {
    groupReply(
      sock,
      chatJid,
      ms,
      options.deniedMsg ||
        'Seul le créateur du groupe ou le propriétaire du bot peut utiliser cette commande.'
    );
    return null;
  }

  if (!requireBotAdmin(ctx, sock, chatJid, ms)) return null;

  const goodbyeOk = await ensureGoodbyeDisabled(
    chatJid,
    GroupSettings,
    sock,
    ms,
    options.goodbyeMsg ||
      'Désactivez le goodbye message (goodbye off) avant de continuer.'
  );
  if (!goodbyeOk) return null;

  return { participants, kickallAllowed };
}

export {
  groupReply,
  resolveModerationTarget,
  getAdminJids,
  getKickallAllowed,
  canRunKickall,
  filterKickableMembers,
  moderationDeniedText,
  ensureGoodbyeDisabled,
  requireGroup,
  requireGroupAdmin,
  requireBotAdmin,
  prepareKickall,
};
