// @ts-check
'use strict';

const DEFAULT_MSG = "❌ Vous n'avez pas la permission d'exécuter cette commande.";

/**
 * @param {{ isOwner: boolean }} ctx
 * @param {(message: string) => unknown} [onDenied] called when ctx.isOwner is false
 * @param {string} [message]
 * @returns {boolean}
 */
function requireOwner(ctx, onDenied, message = DEFAULT_MSG) {
  if (!ctx.isOwner) {
    if (typeof onDenied === 'function') {
      onDenied(message);
    }
    return false;
  }
  return true;
}

/**
 * @param {import('../types/command').BotSocket} sock
 * @param {string} chatJid
 * @param {import('@whiskeysockets/baileys').WAMessage | undefined} ms
 * @param {string} text
 * @param {object} [payload]
 */
function ownerReply(sock, chatJid, ms, text, payload = {}) {
  return sock.sendMessage(chatJid, { text, ...payload }, ms ? { quoted: ms } : undefined);
}

module.exports = { requireOwner, ownerReply, DEFAULT_MSG };
