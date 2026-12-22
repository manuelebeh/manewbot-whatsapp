import { child as createChild } from '../../../lib/logger.js';
import { registerCommand } from '../register.js';
import { sendStickerFromReply, StickerTypes } from '../sticker-helpers.js';

const logger = createChild('conversion/stickers/sticker');

registerCommand({
  nom_cmd: 'sticker',
  classe: 'Conversion',
  react: '✍️',
  desc: "Crée un sticker à partir d'une image, vidéo ou GIF",
  alias: ['s', 'stick'],
}, async (chatJid, sock, ctx) => {
  const { msg_Repondu, ms } = ctx;
  const sourceMessage2 = msg_Repondu || ms.message;
  if (!sourceMessage2) {
    return sock.sendMessage(
      chatJid,
      { text: 'Répondez à une image, vidéo ou GIF pour créer un sticker.' },
      { quoted: ms }
    );
  }
  try {
    await sendStickerFromReply(sock, chatJid, ms, sourceMessage2, StickerTypes.FULL);
  } catch (err) {
    logger.error({ err }, 'Erreur lors de la création du sticker');
    await sock.sendMessage(
      chatJid,
      { text: 'Erreur lors de la création du sticker : ' + err.message },
      { quoted: ms }
    );
  }
});
