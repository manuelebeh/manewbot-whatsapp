import { child as createChild } from '../../lib/logger.ts';
import {
  WA_CONF,
} from '../../database/wa_conf.ts';
import type { BotSocket } from '../../types/command.ts';
import type { WAMessage } from '@whiskeysockets/baileys';

const logger = createChild('dl_status');
async function dl_status(sock: BotSocket, chatJid: string, msg: WAMessage, botJid: string) {
  const config = await WA_CONF.findOne({
    where: {
      id: "1"
    }
  });
  if (config) {
    if (msg.key.remoteJid === "status@broadcast" && config.dl_status === "oui") {
      try {
        if (msg.message!.extendedTextMessage) {
          await sock.sendMessage(botJid, {
            text: msg.message!.extendedTextMessage.text!
          }, {
            quoted: msg
          });
        } else if (msg.message!.imageMessage) {
          let mediaPath = await sock.dl_save_media_ms!(msg.message!.imageMessage);
          await sock.sendMessage(botJid, {
            image: {
              url: mediaPath
            },
            caption: msg.message!.imageMessage!.caption ?? undefined
          }, {
            quoted: msg
          });
        } else if (msg.message!.videoMessage) {
          let mediaPath = await sock.dl_save_media_ms!(msg.message!.videoMessage);
          await sock.sendMessage(botJid, {
            video: {
              url: mediaPath
            },
            caption: msg.message!.videoMessage!.caption ?? undefined
          }, {
            quoted: msg
          });
        }
      } catch (err) {
        logger.error({ err }, "Erreur lors du traitement du message status");
      }
    }
  }
}
export { dl_status };