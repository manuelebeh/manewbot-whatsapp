import { child as createChild } from '../lib/logger.ts';
import { GroupSettings, Events2 } from '../database/events.ts';
import { Sudo } from '../database/sudo.ts';
import { getGroupMetadata, isRateLimitError } from '../lib/groupe_cache.ts';
import { envoyerWelcomeGoodbye } from './group_participants/welcome-goodbye-send.ts';
import { handlePromoteDemote } from './group_participants/promote-demote.ts';
import type { BotSocket } from '../types/command.ts';
import type { BaileysEventMap } from '@whiskeysockets/baileys';

type ParticipantsUpdate = BaileysEventMap['group-participants.update'];

const logger = createChild('group_participants_update');

async function getSudoUserIds() {
  try {
    const records = await Sudo.findAll({ attributes: ['id'] });
    return records.map((record) => record.id.replace(/@s\.whatsapp\.net$/, ''));
  } catch {
    return [];
  }
}

async function group_participants_update(participantUpdate: ParticipantsUpdate, sock: BotSocket) {
  try {
    const groupMeta = await getGroupMetadata(sock, participantUpdate.id);
    if (!groupMeta) return;
    const groupSettings = await GroupSettings.findOne({
      where: { id: participantUpdate.id },
    });
    const eventSettings = await Events2.findOne({
      where: { id: participantUpdate.id },
    });
    if (!groupSettings) return;

    const {
      welcome,
      goodbye,
      antipromote,
      antidemote,
    } = groupSettings;
    const promoteAlert = eventSettings?.promoteAlert || 'non';
    const demoteAlert = eventSettings?.demoteAlert || 'non';

    for (const participant of participantUpdate.participants) {
      // Sans numéro, `participant` reste un objet et `split` échoue : comportement d'origine.
      const memberJid = (participant.phoneNumber || participant) as string;
      const authorJid = participantUpdate.author;
      const authorMention = authorJid ? '@' + authorJid.split('@')[0] : 'quelqu’un';
      const memberMention = '@' + memberJid.split('@')[0];
      const mentionJids = authorJid ? [memberJid, authorJid] : [memberJid];
      const contextInfo = { mentionedJid: mentionJids };

      if (participantUpdate.action === 'add' && welcome === 'oui' && eventSettings) {
        await envoyerWelcomeGoodbye(
          participantUpdate.id,
          memberJid,
          'welcome',
          eventSettings,
          sock,
          groupMeta
        );
      }
      if (participantUpdate.action === 'remove' && goodbye === 'oui' && eventSettings) {
        await envoyerWelcomeGoodbye(
          participantUpdate.id,
          memberJid,
          'goodbye',
          eventSettings,
          sock,
          groupMeta
        );
      }
      if (
        participantUpdate.action === 'promote' ||
        participantUpdate.action === 'demote'
      ) {
        await handlePromoteDemote({
          sock,
          participantUpdate,
          groupMeta,
          memberJid,
          authorJid,
          authorMention,
          memberMention,
          mentionJids,
          contextInfo,
          antipromote,
          antidemote,
          promoteAlert,
          demoteAlert,
          getSudoUserIds,
        });
      }
    }
  } catch (err) {
    if (isRateLimitError(err)) {
      logger.warn({ groupe: participantUpdate.id }, 'Événement ignoré (rate-overlimit)');
      return;
    }
    logger.error({ err }, 'Erreur group_participants_update');
  }
}

export { group_participants_update };