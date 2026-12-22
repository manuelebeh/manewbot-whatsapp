import { child as createChild } from '../../lib/logger.ts';
import {
  levels,
  calculateLevel,
} from '../../database/levels.ts';
import {
  Ranks,
  Levelup,
} from '../../database/rank.ts';
import type { BotSocket } from '../../types/command.ts';

const logger = createChild('rank_levelup');
async function rankAndLevelUp(sock: BotSocket, chatJid: string, messageText: string, senderJid: string, pushName: string | null | undefined) {
  if (!messageText || !senderJid) {
    return;
  }
  try {
    const userId = senderJid;
    let rankRecord = await Ranks.findOne({
      where: {
        id: userId
      }
    });
    if (!rankRecord) {
      rankRecord = await Ranks.create({
        id: userId,
        name: pushName || "utilisateur",
        level: 0,
        exp: 10,
        messages: 1
      });
    } else {
      rankRecord.name = pushName || "utilisateur";
      rankRecord.messages += 1;
      rankRecord.exp += 10;
    }
    const newLevel = calculateLevel(rankRecord.exp);
    const levelupConfig = await Levelup.findOne({
      where: {
        id: 1
      }
    });
    const levelupEnabled = levelupConfig && levelupConfig.levelup === "oui";
    if (newLevel > rankRecord.level && levelupEnabled) {
      await sock.sendMessage(chatJid, {
        text: "Félicitations @" + (userId || "").split("@")[0] + "! Vous avez atteint le niveau " + newLevel + "! 🎉",
        mentions: [userId]
      });
    }
    rankRecord.level = newLevel;
    await rankRecord.save();
  } catch (err) {
    logger.error({ err }, "Erreur dans rankAndLevelUp");
  }
}
export { rankAndLevelUp };