import { child as createChild } from '../../lib/logger.ts';
import {
  Antitag,
  Antitag_warnings,
} from '../../database/antitag.ts';
import type { BotSocket } from '../../types/command.ts';
import type { WAMessage } from '@whiskeysockets/baileys';

const logger = createChild('antitag');
async function antitag(sock: BotSocket, msg: WAMessage, chatJid: string, contentType: string, isGroup: boolean, isBotAdmin: boolean, isAdmin: boolean, senderJid: string) {
  if ((msg.message?.[contentType as 'extendedTextMessage']?.contextInfo?.mentionedJid?.length ?? 0) > 30) {
    try {
      const antitagConfig = await Antitag.findOne({
        where: {
          id: chatJid
        }
      });
      if (isGroup && antitagConfig && antitagConfig.mode === "oui") {
        if (!isAdmin && isBotAdmin) {
          const senderNumber = senderJid.split("@")[0];
          const deleteKey = {
            remoteJid: chatJid,
            fromMe: false,
            id: msg.key.id,
            participant: senderJid
          };
          switch (antitagConfig.type) {
            case "supp":
              await sock.sendMessage(chatJid, {
                text: "@" + senderNumber + ", l'envoi de tags multiples est interdit dans ce groupe.",
                mentions: [senderJid]
              }, {
                quoted: msg
              });
              await sock.sendMessage(chatJid, {
                delete: deleteKey
              });
              break;
            case "kick":
              await sock.sendMessage(chatJid, {
                text: "@" + senderNumber + " a été retiré du groupe pour avoir mentionné plus de 30 membres.",
                mentions: [senderJid]
              }, {
                quoted: msg
              });
              await sock.sendMessage(chatJid, {
                delete: deleteKey
              });
              await sock.groupParticipantsUpdate(chatJid, [senderJid], "remove");
              break;
            case "warn":
              let warningRecord = await Antitag_warnings.findOne({
                where: {
                  groupId: chatJid,
                  userId: senderJid
                }
              });
              if (!warningRecord) {
                await Antitag_warnings.create({
                  groupId: chatJid,
                  userId: senderJid
                });
                await sock.sendMessage(chatJid, {
                  text: "@" + senderNumber + ", vous avez reçu un avertissement (1/3) pour avoir mentionné plus de 30 membres.",
                  mentions: [senderJid]
                }, {
                  quoted: msg
                });
                await sock.sendMessage(chatJid, {
                  delete: deleteKey
                });
              } else {
                warningRecord.count += 1;
                await warningRecord.save();
                if (warningRecord.count >= 3) {
                  await sock.sendMessage(chatJid, {
                    text: "@" + senderNumber + " a été retiré du groupe après 3 avertissements.",
                    mentions: [senderJid]
                  }, {
                    quoted: msg
                  });
                  await sock.sendMessage(chatJid, {
                    delete: deleteKey
                  });
                  await sock.groupParticipantsUpdate(chatJid, [senderJid], "remove");
                  await warningRecord.destroy();
                } else {
                  await sock.sendMessage(chatJid, {
                    text: "@" + senderNumber + ", avertissement " + warningRecord.count + "/3 pour avoir mentionné plus de 30 membres.",
                    mentions: [senderJid]
                  }, {
                    quoted: msg
                  });
                  await sock.sendMessage(chatJid, {
                    delete: deleteKey
                  });
                }
              }
              break;
            default:
              logger.error("Action inconnue : " + antitagConfig.type);
          }
        }
      }
    } catch (err) {
      logger.error({ err }, "Erreur dans le système Antitag");
    }
  }
}
export { antitag };