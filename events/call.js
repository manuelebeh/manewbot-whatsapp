import { child as createChild } from '../lib/logger.js';
import {
  WA_CONF2,
} from '../database/wa_conf.js';

const logger = createChild('call');
async function call(sock, callEvents) {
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