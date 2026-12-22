import { child as createChild } from '../lib/logger.js';
import { groupCache, getGroupMetadata } from '../lib/groupe_cache.js';

const logger = createChild('group_update');

async function group_update(updates, sock) {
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
