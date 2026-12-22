import { fs, config, Sticker, StickerTypes } from './media.ts';
import type { BotSocket } from '../../types/command.ts';
import type { WAMessage } from '@whiskeysockets/baileys';

async function sendStickerFromReply(sock: BotSocket, chatJid: string, ms: WAMessage, sourceMessage2: any, stickerType: any) {
  const media = sourceMessage2?.imageMessage || sourceMessage2?.videoMessage;
  if (!media) {
    throw new Error('Veuillez répondre à une image, vidéo ou GIF valide.');
  }
  const mediaPath = await sock.dl_save_media_ms(media);
  if (!mediaPath) {
    throw new Error('Impossible de télécharger le fichier.');
  }
  const sticker = new Sticker(fs.readFileSync(mediaPath), {
    pack: config.STICKER_PACK_NAME,
    author: config.STICKER_AUTHOR_NAME,
    type: stickerType,
    quality: sourceMessage2.imageMessage ? 100 : 30,
  });
  const outPath = Math.floor(Math.random() * 10000) + '.webp';
  await sticker.toFile(outPath);
  await sock.sendMessage(chatJid, { sticker: fs.readFileSync(outPath) }, { quoted: ms });
  fs.unlinkSync(mediaPath);
  fs.unlinkSync(outPath);
}

export { sendStickerFromReply, StickerTypes };
