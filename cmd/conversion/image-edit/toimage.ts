import { registerCommand } from '../register.ts';
import { fs, axios, config, Sticker, StickerTypes, sharp, uploadToCatbox, remini } from '../media.ts';
import { validateRemoteMediaUrl } from '../../../lib/url-safety.ts';
import {
  getServiceUrls,
  serviceNotConfiguredMessage,
} from '../../../lib/service-urls.ts';

registerCommand({
  nom_cmd: "toimage",
  classe: "Conversion",
  react: "✍️",
  desc: "Convertit un sticker en image",
  alias: ["toimg", "photo"]
}, async (chatJid, sock, ctx) => {
  const {
    msg_Repondu,
    ms
  } = ctx;
  if (!msg_Repondu || !msg_Repondu.stickerMessage) {
    return sock.sendMessage(chatJid, {
      text: "Répondez à un sticker."
    }, {
      quoted: ms
    });
  }
  try {
    const mediaPath2 = await sock.dl_save_media_ms(msg_Repondu.stickerMessage);
    const outputBuffer2 = await sharp(mediaPath2).png().toBuffer();
    await sock.sendMessage(chatJid, {
      image: outputBuffer2
    }, {
      quoted: ms
    });
  } catch (err) {
    await sock.sendMessage(chatJid, {
      text: "Erreur lors de la conversion en image : " + err.message
    }, {
      quoted: ms
    });
  }
});
