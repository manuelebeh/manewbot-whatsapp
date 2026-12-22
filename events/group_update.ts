import { child as createChild } from '../lib/logger.ts';
import { groupCache, getGroupMetadata } from '../lib/groupe_cache.ts';
import type { BotSocket } from '../types/command.ts';
import type { BaileysEventMap } from '@whiskeysockets/baileys';

const logger = createChild('group_update');

async function group_update(updates: BaileysEventMap['groups.update'], sock: BotSocket) {
  const list = Array.isArray(updates) ? updates : [updates];

  for (const update of list) {
    if (!update?.id) continue;

    try {
      const cached = groupCache.getStale(update.id);
      if (cached) {
        groupCache.set(update.id, { ...cached, ...update });
        continue;
      }
      await getGroupMetadata(sock, update.id);
    } catch (err) {
      logger.error({ err }, 'Erreur lors de la mise à jour du groupe');
    }
  }
}

export { group_update };
