import {
  WA_CONF,
} from '../../database/wa_conf.ts';
import type { BotSocket } from '../../types/command.ts';
import type { WAMessage } from '@whiskeysockets/baileys';
async function lecture_status(sock: BotSocket, msg: WAMessage, chatJid: string) {
  const config = await WA_CONF.findOne({
    where: {
      id: "1"
    }
  });
  if (config) {
    if (msg.key.remoteJid === "status@broadcast" && config.lecture_status === "oui") {
      await sock.readMessages([msg.key]);
    }
  }
}
export { lecture_status };