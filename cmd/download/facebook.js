import { child as createChild } from '../../lib/logger.js';
import { registerCommand } from './register.js';
import { fbdl, axios, resolveArgsWithLink } from './deps.js';

const logger = createChild('download/facebook');

registerCommand({
  nom_cmd: "fbdl",
  classe: "Telechargement",
  react: "📥",
  alias: ["facebook", "facebockdl"],
  desc: "Télécharger ou envoyer directement une vidéo depuis Facebook"
}, async (chatJid, sock, ctx) => {
  const {
    arg,
    ms,
    msg_Repondu
  } = ctx;
  const commandArgs = resolveArgsWithLink(arg, msg_Repondu);
  const facebookUrl = commandArgs.join(" ");
  if (!facebookUrl) {
    return sock.sendMessage(chatJid, {
      text: "Veuillez fournir un lien vidéo, par exemple : fbdl https://www.facebook.com/video-link"
    }, {
      quoted: ms
    });
  }
  try {
    const downloadUrl = await fbdl(facebookUrl);
    const videoResponse = await axios.get(downloadUrl, {
      responseType: "arraybuffer",
      headers: {
        Accept: "application/octet-stream",
        "Content-Type": "application/octet-stream",
        "User-Agent": "GoogleBot"
      }
    });
    const videoBuffer = Buffer.from(videoResponse.data);
    return sock.sendMessage(chatJid, {
      video: videoBuffer,
      caption: "```Powered by Manewbot```"
    }, {
      quoted: ms
    });
  } catch (err) {
    sock.sendMessage(chatJid, {
      text: "Erreur: " + err.message
    }, {
      quoted: ms
    });
    logger.error({ err }, 'Traitement en échec');
    return sock.sendMessage(chatJid, {
      text: "Erreur: " + err.message
    }, {
      quoted: ms
    });
  }
});
