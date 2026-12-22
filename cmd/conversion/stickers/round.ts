import { child as createChild } from '../../../lib/logger.ts';
import { registerCommand } from '../register.ts';
import { sendStickerFromReply, StickerTypes } from '../sticker-helpers.ts';

const logger = createChild('conversion/stickers/round');

registerCommand({
  nom_cmd: 'round',
  classe: 'Conversion',
  react: '🔲',
  desc: "Crée un sticker avec des coins arrondis à partir d'une image ou vidéo",
}, async (chatJid, sock, ctx) => {
  const { msg_Repondu, ms } = ctx;
  const sourceMessage2 = msg_Repondu || ms.message;
  if (!sourceMessage2) {
    return sock.sendMessage(chatJid, { text: 'Répondez à une image ou vidéo.' }, { quoted: ms });
  }
  try {
    await sendStickerFromReply(sock, chatJid, ms, sourceMessage2, StickerTypes.ROUNDED);
  } catch (err) {
    logger.error({ err }, 'Erreur lors de la création du sticker');
    await sock.sendMessage(
      chatJid,
      { text: 'Erreur lors de la création du sticker : ' + err.message },
      { quoted: ms }
    );
  }
});
