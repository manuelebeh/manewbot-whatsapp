import { child as createChild } from '../../lib/logger.ts';
import { WA_CONF } from '../../database/wa_conf.ts';
import { getGroupMetadata } from '../../lib/groupe_cache.ts';
import type { BotSocket } from '../../types/command.ts';
import type { WAMessage } from '@whiskeysockets/baileys';

const logger = createChild('antidelete');
async function antidelete(sock: BotSocket, msg: WAMessage, senderJid: string, contentType: string, getMessage: (id: string) => WAMessage | null, chatJid: string, botJid: string) {
  const config = await WA_CONF.findOne({
    where: {
      id: "1"
    }
  });
  if (!config) {
    return;
  }
  try {
    const antideleteMode = config.antidelete;
    const validModes = ["pm", "gc", "status", "all", "pm/gc", "pm/status", "gc/status"];
    const isValidMode = validModes.some((mode: string) => antideleteMode.startsWith(mode));
    if (!isValidMode) {
      return;
    }
    if (contentType === "protocolMessage") {
      const protocolMessage = msg.message!.protocolMessage;
      if (!protocolMessage?.key?.id) {
        return;
      }
      const deletedMessage = getMessage(protocolMessage.key.id);
      if (!deletedMessage) {
        return;
      }
      const remoteJid = deletedMessage.key.remoteJid!;
      const remoteJidAlt = deletedMessage.key.remoteJidAlt || "";
      const chatId: string = remoteJidAlt || remoteJid;
      const isStatus = remoteJid === "status@broadcast";
      const isGroup = remoteJid.endsWith("@g.us");
      const isPrivate = !isStatus && remoteJidAlt.endsWith("@s.whatsapp.net");
      const isGroupChat = isGroup;
      const authorJid = (isGroupChat ? deletedMessage.key.participant || deletedMessage.participant : chatId) as string;
      const deleteTime = new Date().toISOString().substr(11, 8);
      if (!deletedMessage.key.fromMe) {
        function modeIncludes(mode: string) {
          return antideleteMode.includes(mode);
        }
        const shouldNotify = modeIncludes("gc") && isGroup || modeIncludes("pm") && isPrivate || modeIncludes("status") && isStatus || modeIncludes("all") || modeIncludes("pm/gc") && (isGroup || isPrivate) || modeIncludes("pm/status") && (isStatus || isPrivate) || modeIncludes("gc/status") && (isGroup || isStatus);
        if (!shouldNotify) {
          return;
        }
        const sourceLabel = isGroupChat
          ? '👥 Groupe : ' + (await getGroupMetadata(sock, remoteJid)).subject
          : isStatus
            ? '📢 Status WhatsApp'
            : '📩 Chat : @' + chatId.split('@')[0];
        const alertText = ("\n✨ Manewbot ANTI-DELETE MSG ✨\n👤 Envoyé par : @" + authorJid.split("@")[0] + "\n❌ Supprimé par : @" + senderJid.split("@")[0] + "\n⏰ Heure de suppression : " + deleteTime + "\n" + sourceLabel + "\n        ").trim();
        // "org" renvoie dans le chat d'origine, sinon (pv par défaut) dans l'inbox du bot.
        // Un statut supprimé ne doit jamais être republié sur status@broadcast.
        const sendToOrigin = antideleteMode.includes("-org") && !isStatus && chatJid !== "status@broadcast";
        if (sendToOrigin) {
          await sock.sendMessage(chatJid, {
            text: alertText,
            mentions: [authorJid, senderJid]
          }, {
            quoted: deletedMessage
          });
          await sock.sendMessage(chatJid, {
            forward: deletedMessage
          }, {
            quoted: deletedMessage
          });
        } else {
          if (!botJid) {
            return;
          }
          await sock.sendMessage(botJid, {
            text: alertText,
            mentions: [authorJid, senderJid]
          }, {
            quoted: deletedMessage
          });
          const messageContent = deletedMessage.message;
          const messageType = Object.keys(messageContent || {})[0];
          if (messageType === "conversation" || messageType === "extendedTextMessage") {
            const textContent = messageContent?.conversation || messageContent?.extendedTextMessage?.text || "📝 Message supprimé (vide)";
            await sock.sendMessage(botJid, {
              text: textContent
            }, {
              quoted: deletedMessage
            });
          } else {
            await sock.sendMessage(botJid, {
              forward: deletedMessage
            }, {
              quoted: deletedMessage
            });
          }
        }
      }
    }
  } catch (err) {
    logger.error({ err }, "Une erreur est survenue dans antidelete");
  }
}
export { antidelete };