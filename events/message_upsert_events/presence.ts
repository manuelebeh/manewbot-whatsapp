import {
  WA_CONF,
} from '../../database/wa_conf.ts';
import type { BotSocket } from '../../types/command.ts';
async function presence(sock: BotSocket, chatJid: string) {
  const config = await WA_CONF.findOne({
    where: {
      id: "1"
    }
  });
  if (config) {
    if (config.presence === "enligne") {
      await sock.sendPresenceUpdate("available", chatJid);
    } else if (config.presence === "ecrit") {
      await sock.sendPresenceUpdate("composing", chatJid);
    } else if (config.presence === "enregistre") {
      await sock.sendPresenceUpdate("recording", chatJid);
    }
  }
}
export { presence };