import { child as createChild } from '../../lib/logger.ts';
import fs from 'fs';
import { getGroupMetadata } from '../../lib/groupe_cache.ts';
import path from 'path';
import type { BotSocket } from '../../types/command.ts';

const logger = createChild('cache_jid');
const filePath = path.join(import.meta.dirname, "../../lib/cache_jid.json");
if (!fs.existsSync(filePath)) {
  fs.writeFileSync(filePath, JSON.stringify({}, null, 2));
}
function readCache() {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}
function writeCache(cache: Record<string, string>) {
  fs.writeFileSync(filePath, JSON.stringify(cache, null, 2));
}
async function getJid(participantId: string|null|undefined, groupJid: string|null|undefined, sock: BotSocket, retryCount: number = 0): Promise<string|null> {
  try {
    if (!participantId || typeof participantId !== "string") {
      return null;
    }
    if (participantId.endsWith("@s.whatsapp.net")) {
      return participantId;
    }
    const cache = readCache();
    if (cache[participantId]) {
      return cache[participantId];
    }
    if (!groupJid || !groupJid.endsWith("@g.us")) {
      return null;
    }
    const groupMeta = await getGroupMetadata(sock, groupJid);
    if (!groupMeta || !Array.isArray(groupMeta.participants)) {
      return null;
    }
    const participant = groupMeta.participants.find((p: any) => p.id == participantId);
    if (!participant) {
      return null;
    }
    const resolvedJid = participant.jid || participant.phoneNumber;
    cache[participantId] = resolvedJid;
    writeCache(cache);
    return resolvedJid;
  } catch (err) {
    if (retryCount < 2) {
      return getJid(participantId, groupJid, sock, retryCount + 1);
    }
    logger.error({ err }, "Erreur dans getJid après 3 tentatives");
    return null;
  }
}
export { getJid };
