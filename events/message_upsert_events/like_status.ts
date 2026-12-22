import { child as createChild } from '../../lib/logger.ts';
import {
  WA_CONF,
} from '../../database/wa_conf.ts';
import type { BotSocket } from '../../types/command.ts';
import type { WAMessage } from '@whiskeysockets/baileys';

const logger = createChild('like_status');
async function like_status(sock: BotSocket, msg: WAMessage, chatJid: string, botJid: string, senderJid: string) {
  try {
    const config = await WA_CONF.findOne({
      where: {
        id: "1"
      }
    });
    if (!config) {
      return;
    }
    const likeEmoji = config.like_status;
    const likeEnabled = likeEmoji && likeEmoji !== "non";
    if (msg.key.remoteJid === "status@broadcast" && likeEnabled) {
      await sock.sendMessage(msg.key.remoteJid, {
        react: {
          key: msg.key,
          text: likeEmoji
        }
      }, {
        statusJidList: [senderJid, botJid],
        broadcast: true
      });
    }
  } catch (err) {
    logger.error({ err }, "Erreur dans like_status");
  }
}
export { like_status };