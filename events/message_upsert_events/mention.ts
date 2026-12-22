import { child as createChild } from '../../lib/logger.ts';
import {
  getMention,
} from '../../database/mention.ts';
import { getJid } from './cache_jid.ts';
import type { BotSocket } from '../../types/command.ts';
import type { WAMessage } from '@whiskeysockets/baileys';
import type { Reply } from '../../types/command.ts';

const logger = createChild('mention');
async function mention(sock: BotSocket, chatJid: string, msg: WAMessage, contentType: string, isGroup: boolean, botJid: string, repondre: Reply, resolvedMentions: (string | null)[]) {
  try {
    if (resolvedMentions && resolvedMentions.includes(botJid)) {
      if (isGroup) {
        const mentionConfig = await getMention();
        if (mentionConfig && mentionConfig.mode === "oui") {
          const {
            url: mediaUrl,
            text: captionText,
            type: mediaType
          } = mentionConfig;
          if ((!mediaUrl || mediaUrl === "") && (!captionText || captionText === "")) {
            repondre("Mention activée mais aucun contenu défini.");
            return;
          }
          switch (mediaType) {
            case "audio":
              if (!mediaUrl) {
                return repondre(captionText || "Aucun contenu audio défini.");
              }
              sock.sendMessage(chatJid, {
                audio: {
                  url: mediaUrl
                },
                mimetype: "audio/mpeg"
              }, {
                quoted: msg
              });
              break;
            case "image":
              if (!mediaUrl) {
                return repondre(captionText || "Aucun contenu image défini.");
              }
              sock.sendMessage(chatJid, {
                image: {
                  url: mediaUrl
                },
                caption: captionText || undefined
              }, {
                quoted: msg
              });
              break;
            case "video":
              if (!mediaUrl) {
                return repondre(captionText || "Aucun contenu vidéo défini.");
              }
              sock.sendMessage(chatJid, {
                video: {
                  url: mediaUrl
                },
                caption: captionText || undefined
              }, {
                quoted: msg
              });
              break;
            case "texte":
              return repondre(captionText || "Aucun message texte défini.");
            default:
              repondre("Le type de média est inconnu ou non pris en charge.");
          }
        }
      }
    }
  } catch (err) {
    logger.error({ err }, "Erreur dans mention");
  }
}
export { mention };