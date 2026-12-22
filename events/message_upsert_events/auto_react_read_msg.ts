import {
  WA_CONF2,
} from '../../database/wa_conf.ts';
import appConfig from '../../set.ts';
import {
  getBlockedAutoreactGroups,
} from '../../lib/parse-env-lists.ts';
import type { BotSocket } from '../../types/command.ts';
import type { WAMessage } from '@whiskeysockets/baileys';
import type { WAMessageKey } from '@whiskeysockets/baileys';
const emojis = ["🎐", "👍", "❤️", "😂", "😮", "😢", "😡", "🎉", "🔥", "🙏", "💯", "✨", "🎈", "🤖", "👀", "🌟", "😎", "🤩", "💥", "🎶", "😄", "😆", "😉", "😊", "😋", "😜", "😝", "😛", "🤑", "🤗", "🤔", "😳", "😱", "😨", "😰", "😥", "😭", "😓", "😪", "😴", "🙄", "🤐", "😷", "🤒", "🤕", "😵", "🤠", "😇", "🤡", "👹", "👺", "💀", "👻", "👽", "🤖", "💩", "😺", "😸", "😹", "😻", "😼", "😽", "🙀", "😿", "😾", "🙌", "👏", "🤝", "👍", "👎", "👊", "✊", "🤛", "🤜", "🤞", "✌️", "🤟", "🤘", "👌", "👈", "👉", "👆", "👇", "☝️", "✋", "🤚", "🖐", "🖖", "👋", "🤙", "💪", "🦵", "🦶", "👂", "👃", "👣", "👁", "👀", "🧠", "🦷", "🦴", "👅", "👄", "💋", "👓", "🕶", "🥽", "🥼", "🦺", "👔"];
function getRandomEmoji() {
  return emojis[Math.floor(Math.random() * emojis.length)];
}
async function autoread_msg(sock: BotSocket, messageKey: WAMessageKey) {
  const dbConfig = await WA_CONF2.findOne({
    where: {
      id: "1"
    }
  });
  if (!dbConfig || dbConfig.autoread_msg !== "oui") {
    return;
  }
  await sock.readMessages([messageKey]);
}
async function autoreact_msg(sock: BotSocket, msg: WAMessage, chatJid: string) {
  if (chatJid && getBlockedAutoreactGroups(appConfig).includes(chatJid)) {
    return;
  }
  const dbConfig = await WA_CONF2.findOne({
    where: {
      id: "1"
    }
  });
  if (!dbConfig || dbConfig.autoreact_msg !== "oui") {
    return;
  }
  const emoji = getRandomEmoji();
  await sock.sendMessage(msg.key.remoteJid!, {
    react: {
      text: emoji,
      key: msg.key
    }
  });
}
export {
  autoread_msg,
  autoreact_msg,
};
