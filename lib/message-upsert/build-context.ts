import { getGroupMetadata } from '../groupe_cache.ts';
import { decodeJid } from '../jid.ts';
import { getJid } from '../../events/message_upsert_events/cache_jid.ts';
import config from '../../set.ts';
import {
  getOwnerJid,
  getSudoOnlyJids,
  getPrivilegedJids,
} from '../parse-env-lists.ts';
import { logIncomingMessage } from '../bot-log.ts';
import {
  resolveMessageContent,
  getQuotedMessageInfo,
  getSudoUsers,
} from './helpers.ts';
import type { GroupParticipant, WAMessage, proto } from '@whiskeysockets/baileys';
import type { BotSocket, CommandContext, Participant, Reply } from '../../types/command.ts';

/**
 * Parse one incoming notify message into command context (owerlap) and metadata.
 */
async function buildMessageUpsertContext(msg: WAMessage, sock: BotSocket) {
  const resolvedMessage = resolveMessageContent(msg.message);
  const contentType = resolvedMessage.contentType;
  const viewOnce = resolvedMessage.viewOnce;
  msg.message = resolvedMessage.message;
  const message = msg.message as proto.IMessage;
  const me = sock.user!;

  const messageText =
    ({
      conversation: message.conversation,
      imageMessage: message.imageMessage?.caption,
      videoMessage: message.videoMessage?.caption,
      extendedTextMessage: message.extendedTextMessage?.text,
      buttonsResponseMessage:
        message.buttonsResponseMessage?.selectedButtonId,
      listResponseMessage:
        message.listResponseMessage?.singleSelectReply?.selectedRowId,
      messageContextInfo:
        message.buttonsResponseMessage?.selectedButtonId ||
        message.listResponseMessage?.singleSelectReply?.selectedRowId ||
        // `text` n'existe pas sur WAMessage : repli conservé tel quel.
        (msg as { text?: string }).text,
    } as Record<string, string | null | undefined>)[contentType as string] || '';

  const botJid = decodeJid(me.id);
  const botNumber = botJid.split('@')[0];
  const chatJid = (
    (msg.key.remoteJidAlt || msg.key.remoteJid) === decodeJid(me.lid)
      ? botJid
      : msg.key.remoteJidAlt || msg.key.remoteJid
  ) as string;
  const isGroup = chatJid.endsWith('@g.us');
  const groupMeta = isGroup ? await getGroupMetadata(sock, chatJid) : {};
  groupMeta.participants &&= groupMeta.participants.map((participant: GroupParticipant) => ({
    ...participant,
    jid: participant.phoneNumber,
  }));
  const groupName = groupMeta.subject || '';
  const participants: Participant[] = isGroup ? groupMeta.participants : [];
  const groupAdminJids = participants
    .filter((member) => member.admin)
    .map((member) => member.jid);
  const isBotAdmin = isGroup && groupAdminJids.includes(botJid);
  const senderJid = isGroup
    ? await getJid(
        decodeJid(msg.key.participantAlt || msg.key.participant),
        chatJid,
        sock
      )
    : msg.key.fromMe
      ? botJid
      : decodeJid(
          msg.key.remoteJidAlt ||
            msg.key.participantAlt ||
            msg.key.participant ||
            // `senderPn` n'existe plus dans Baileys 7.
            (msg.key as { senderPn?: string }).senderPn ||
            msg.key.remoteJid
        );
  const quotedMessage = message?.[contentType as 'extendedTextMessage']?.contextInfo?.quotedMessage;
  const quoteContext = message?.[contentType as 'extendedTextMessage']?.contextInfo;
  const quotedParticipant = message?.[contentType as 'extendedTextMessage']?.contextInfo?.participant;
  const quotedAuthorJid =
    quotedParticipant == decodeJid(me.lid)
      ? botJid
      : await getJid(decodeJid(quotedParticipant), chatJid, sock);
  const mentionedJids =
    message?.[contentType as 'extendedTextMessage']?.contextInfo?.mentionedJid || [];
  const resolvedMentions = await Promise.all(
    mentionedJids.map((jid: string) => getJid(jid, chatJid, sock))
  );
  const pushName = msg.pushName;
  const isCommand = messageText.trimStart().startsWith(config.PREFIXE);
  const args = isCommand
    ? messageText
        .trimStart()
        .slice(config.PREFIXE.length)
        .trimStart()
        .split(/ +/)
        .slice(1)
    : [];
  const commandName = isCommand
    ? messageText.slice(config.PREFIXE.length).trim().split(/ +/)[0].toLowerCase()
    : '';
  const sudoUsers = await getSudoUsers();
  const ownerJid = getOwnerJid(config);
  const sudoJids = getSudoOnlyJids(sudoUsers);
  const privilegedJids = getPrivilegedJids(config, botNumber, sudoUsers);
  const isOwner = !!ownerJid && senderJid === ownerJid;
  const isSudo = sudoJids.includes(senderJid as string);
  const isStaff = isOwner || isSudo;
  const isAdmin = isGroup && (groupAdminJids.includes(senderJid as string) || isStaff);
  const repondre: Reply = (text, targetJid) => {
    const jid = targetJid || chatJid;
    return sock.sendMessage(jid, { text }, { quoted: msg });
  };
  const sourceLabel = isGroup ? '👥 ' + groupName : '💬 Privé';
  const quotedInfo = getQuotedMessageInfo(quotedMessage);
  logIncomingMessage({
    pushName,
    senderJid,
    sourceLabel,
    contentType,
    viewOnce,
    messageText,
    quotedInfo,
    quotedAuthorJid,
  });

  const owerlap: CommandContext = {
    verif_Groupe: isGroup,
    mbre_membre: participants,
    membre_Groupe: senderJid,
    verif_Admin: isAdmin,
    infos_Groupe: groupMeta,
    nom_Groupe: groupName,
    auteur_Message: senderJid,
    nom_Auteur_Message: pushName,
    mtype: contentType as string,
    id_Bot: botJid,
    isOwner,
    isSudo,
    isStaff,
    ownerJid,
    sudoJids,
    privilegedJids,
    id_Bot_N: botNumber,
    verif_Bot_Admin: isBotAdmin,
    prefixe: config.PREFIXE,
    arg: args,
    repondre,
    groupe_Admin: () => groupAdminJids,
    msg_Repondu: quotedMessage,
    auteur_Msg_Repondu: quotedAuthorJid,
    ms: msg,
    ms_org: chatJid,
    texte: messageText,
    getJid,
    quote: quoteContext,
  };

  return {
    contentType,
    messageText,
    chatJid,
    botJid,
    isGroup,
    isOwner,
    isStaff,
    isAdmin,
    senderJid,
    pushName,
    repondre,
    resolvedMentions,
    commandName,
    isCommand,
    owerlap,
  };
}

export { buildMessageUpsertContext };
