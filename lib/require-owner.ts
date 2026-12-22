import type { BotSocket } from '../types/command.ts';
import type { WAMessage } from '@whiskeysockets/baileys';

const DEFAULT_MSG = "❌ Vous n'avez pas la permission d'exécuter cette commande.";

function requireOwner(ctx: { isOwner: boolean; }, onDenied: (message: string) => unknown, message: string = DEFAULT_MSG): boolean {
  if (!ctx.isOwner) {
    if (typeof onDenied === 'function') {
      onDenied(message);
    }
    return false;
  }
  return true;
}

function ownerReply(sock: BotSocket, chatJid: string, ms: WAMessage|undefined, text: string, payload: object = {}) {
  return sock.sendMessage(chatJid, { text, ...payload }, ms ? { quoted: ms } : undefined);
}

export { requireOwner, ownerReply, DEFAULT_MSG };
