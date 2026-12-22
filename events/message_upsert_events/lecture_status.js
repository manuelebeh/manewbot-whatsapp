import {
  WA_CONF,
} from '../../database/wa_conf.js';
async function lecture_status(sock, msg, chatJid) {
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