import { child as createChild } from '../lib/logger.ts';
import {
  WA_CONF2,
} from '../database/wa_conf.ts';
import type { BotSocket } from '../types/command.ts';
import type { WACallEvent } from '@whiskeysockets/baileys';

const logger = createChild('call');
async function call(sock: BotSocket, callEvents: WACallEvent[]) {
  try {
    const callEvent = callEvents[0];
    const callerJid = callEvent?.from;
    const callId = callEvent?.id;
    if (!callerJid || !callId) {
      return;
    }
    const waConfig = await WA_CONF2.findOne({
      where: {
        id: "1"
      }
    });
    if (!waConfig || waConfig.anticall !== "oui") {
      return;
    }
    await sock.sendMessage(callerJid, {
      text: "❌ Les appels ne sont pas autorisés sur ce numéro !"
    });
    await sock.rejectCall(callId, callerJid);
  } catch (err) {
    logger.error({ err }, "Erreur lors du traitement de l’appel");
  }
}
export { call };