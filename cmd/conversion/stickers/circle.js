import { child as createChild } from '../../../lib/logger.js';
import { registerCommand } from '../register.js';
import { sendStickerFromReply, StickerTypes } from '../sticker-helpers.js';

const logger = createChild('conversion/stickers/circle');

registerCommand({
  nom_cmd: 'circle',
  classe: 'Conversion',
  react: '🔵',
  desc: "Crée un sticker circulaire à partir d'une image ou vidéo",
}, async (chatJid, sock, ctx) => {
  const { msg_Repondu, ms } = ctx;
  const sourceMessage2 = msg_Repondu || ms.message;
  if (!sourceMessage2) {
    return sock.sendMessage(chatJid, { text: 'Répondez à une image ou vidéo.' }, { quoted: ms });
  }
  try {
    await sendStickerFromReply(sock, chatJid, ms, sourceMessage2, StickerTypes.CIRCLE);
  } catch (err) {
    logger.error({ err }, 'Erreur lors de la création du sticker');
    await sock.sendMessage(
      chatJid,
      { text: 'Erreur lors de la création du sticker : ' + err.message },
      { quoted: ms }
    );
  }
});
