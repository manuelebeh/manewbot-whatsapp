'use strict';

const logger = require('../lib/logger').child('group_participants_update');
const { GroupSettings, Events2 } = require('../database/events');
const { Sudo } = require('../database/sudo');
const { getGroupMetadata, isRateLimitError } = require('../lib/groupe_cache');
const { envoyerWelcomeGoodbye } = require('./group_participants/welcome-goodbye-send');
const { handlePromoteDemote } = require('./group_participants/promote-demote');

async function getSudoUserIds() {
  try {
    const records = await Sudo.findAll({ attributes: ['id'] });
    return records.map((record) => record.id.replace(/@s\.whatsapp\.net$/, ''));
  } catch {
    return [];
  }
}

async function group_participants_update(participantUpdate, sock) {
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
      const memberJid = participant.phoneNumber || participant;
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

module.exports = { group_participants_update };