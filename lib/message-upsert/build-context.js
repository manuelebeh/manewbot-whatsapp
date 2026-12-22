// @ts-check
'use strict';

const { getGroupMetadata } = require('../groupe_cache');
const { decodeJid } = require('../jid');
const { getJid } = require('../../events/message_upsert_events/cache_jid');
const config = require('../../set');
const {
  getOwnerJid,
  getSudoOnlyJids,
  getPrivilegedJids,
} = require('../parse-env-lists');
const { logIncomingMessage } = require('../bot-log');
const {
  resolveMessageContent,
  getQuotedMessageInfo,
  getSudoUsers,
} = require('./helpers');

/**
 * Parse one incoming notify message into command context (owerlap) and metadata.
 *
 * @param {import('@whiskeysockets/baileys').WAMessage} msg
 * @param {import('../../types/command').BotSocket} sock
 */
async function buildMessageUpsertContext(msg, sock) {
  const resolvedMessage = resolveMessageContent(msg.message);
  const contentType = resolvedMessage.contentType;
  const viewOnce = resolvedMessage.viewOnce;
  msg.message = resolvedMessage.message;
  const message = /** @type {import('@whiskeysockets/baileys').proto.IMessage} */ (msg.message);
  const me = /** @type {NonNullable<typeof sock.user>} */ (sock.user);

  const messageText =
    /** @type {Record<string, string | null | undefined>} */ ({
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
        /** @type {{ text?: string }} */ (msg).text,
    })[/** @type {string} */ (contentType)] || '';

  const botJid = decodeJid(me.id);
  const botNumber = botJid.split('@')[0];
  const chatJid = /** @type {string} */ (
    (msg.key.remoteJidAlt || msg.key.remoteJid) === decodeJid(me.lid)
      ? botJid
      : msg.key.remoteJidAlt || msg.key.remoteJid
  );
  const isGroup = chatJid.endsWith('@g.us');
  const groupMeta = isGroup ? await getGroupMetadata(sock, chatJid) : {};
  groupMeta.participants &&= groupMeta.participants.map((/** @type {import('@whiskeysockets/baileys').GroupParticipant} */ participant) => ({
    ...participant,
    jid: participant.phoneNumber,
  }));
  const groupName = groupMeta.subject || '';
  /** @type {import('../../types/command').Participant[]} */
  const participants = isGroup ? groupMeta.participants : [];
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
            /** @type {{ senderPn?: string }} */ (msg.key).senderPn ||
            msg.key.remoteJid
        );
  const quotedMessage = message?.[/** @type {'extendedTextMessage'} */ (contentType)]?.contextInfo?.quotedMessage;
  const quoteContext = message?.[/** @type {'extendedTextMessage'} */ (contentType)]?.contextInfo;
  const quotedParticipant = message?.[/** @type {'extendedTextMessage'} */ (contentType)]?.contextInfo?.participant;
  const quotedAuthorJid =
    quotedParticipant == decodeJid(me.lid)
      ? botJid
      : await getJid(decodeJid(quotedParticipant), chatJid, sock);
  const mentionedJids =
    message?.[/** @type {'extendedTextMessage'} */ (contentType)]?.contextInfo?.mentionedJid || [];
  const resolvedMentions = await Promise.all(
    mentionedJids.map((/** @type {string} */ jid) => getJid(jid, chatJid, sock))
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
  const isSudo = sudoJids.includes(/** @type {string} */ (senderJid));
  const isStaff = isOwner || isSudo;
  const isAdmin = isGroup && (groupAdminJids.includes(/** @type {string} */ (senderJid)) || isStaff);
  /** @type {import('../../types/command').Reply} */
  const repondre = (text, targetJid) => {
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

  /** @type {import('../../types/command').CommandContext} */
  const owerlap = {
    verif_Groupe: isGroup,
    mbre_membre: participants,
    membre_Groupe: senderJid,
    verif_Admin: isAdmin,
    infos_Groupe: groupMeta,
    nom_Groupe: groupName,
    auteur_Message: senderJid,
    nom_Auteur_Message: pushName,
    mtype: /** @type {string} */ (contentType),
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

module.exports = { buildMessageUpsertContext };
