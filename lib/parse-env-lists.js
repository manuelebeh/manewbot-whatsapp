// @ts-check
'use strict';

/** @param {string | null | undefined} value */
function parseCommaList(value) {
  if (value == null || value === '') return [];
  return String(value)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** @param {string} entry */
function toWhatsAppJid(entry) {
  const trimmed = String(entry).trim();
  if (trimmed.includes('@')) return trimmed;
  const digits = trimmed.replace(/\D/g, '');
  return digits ? `${digits}@s.whatsapp.net` : '';
}

/** @param {string | null | undefined} value */
function entriesToJids(value) {
  return parseCommaList(value).map(toWhatsAppJid).filter(Boolean);
}

/** @param {Pick<import('../types/command').Config, 'NUMERO_OWNER'>} config */
function getOwnerJid(config) {
  return config.NUMERO_OWNER ? toWhatsAppJid(config.NUMERO_OWNER) : '';
}

/** Sudo utilisateurs enregistrés via setsudo (sans owner ni bot). */
/** @param {string[]} [sudoUsers] */
function getSudoOnlyJids(sudoUsers = []) {
  return sudoUsers.map(toWhatsAppJid).filter(Boolean);
}

/** Owner + bot + sudo — immunités modération vis-à-vis des membres normaux. */
/**
 * @param {Pick<import('../types/command').Config, 'NUMERO_OWNER'>} config
 * @param {string} botNumber
 * @param {string[]} [sudoUsers]
 */
function getPrivilegedJids(config, botNumber, sudoUsers = []) {
  return [botNumber, config.NUMERO_OWNER, ...sudoUsers]
    .filter(Boolean)
    .map(toWhatsAppJid)
    .filter(Boolean);
}

/** Kick / ban / warn / demote : seul l'owner peut cibler un sudo ; personne ne cible l'owner. */
/**
 * @param {boolean} actorIsOwner
 * @param {string} targetJid
 * @param {string} ownerJid
 * @param {string[]} sudoOnlyJids
 */
function canModerateTarget(actorIsOwner, targetJid, ownerJid, sudoOnlyJids) {
  if (ownerJid && targetJid === ownerJid) return false;
  if (sudoOnlyJids.includes(targetJid)) return actorIsOwner;
  return true;
}

/** @param {Pick<import('../types/command').Config, 'RESTRICTED_GROUPS'>} config */
function getRestrictedGroups(config) {
  return parseCommaList(config.RESTRICTED_GROUPS);
}

/** @param {Pick<import('../types/command').Config, 'RESTRICTED_GROUP_ALLOWLIST'>} config */
function getRestrictedGroupAllowJids(config) {
  return entriesToJids(config.RESTRICTED_GROUP_ALLOWLIST);
}

/** @param {Pick<import('../types/command').Config, 'BLOCKED_AUTOREACT_GROUPS'>} config */
function getBlockedAutoreactGroups(config) {
  return parseCommaList(config.BLOCKED_AUTOREACT_GROUPS);
}

/**
 * @param {string} chatJid
 * @param {Pick<import('../types/command').Config, 'RESTRICTED_GROUPS'>} config
 */
function isRestrictedGroup(chatJid, config) {
  return getRestrictedGroups(config).includes(chatJid);
}

/**
 * @param {string | null | undefined} senderJid
 * @param {boolean} isPrivileged
 * @param {Pick<import('../types/command').Config, 'RESTRICTED_GROUP_ALLOWLIST'>} config
 */
function canUseRestrictedGroup(senderJid, isPrivileged, config) {
  if (isPrivileged) return true;
  return getRestrictedGroupAllowJids(config).includes(/** @type {string} */ (senderJid));
}

/**
 * @param {string} chatJid
 * @param {string | null | undefined} senderJid
 * @param {boolean} isPrivileged
 * @param {Pick<import('../types/command').Config, 'RESTRICTED_GROUPS' | 'RESTRICTED_GROUP_ALLOWLIST'>} config
 */
function shouldRunHandlersInRestrictedGroup(chatJid, senderJid, isPrivileged, config) {
  if (!isRestrictedGroup(chatJid, config)) return true;
  return canUseRestrictedGroup(senderJid, isPrivileged, config);
}

module.exports = {
  parseCommaList,
  entriesToJids,
  getOwnerJid,
  getSudoOnlyJids,
  getPrivilegedJids,
  canModerateTarget,
  getRestrictedGroups,
  getRestrictedGroupAllowJids,
  getBlockedAutoreactGroups,
  isRestrictedGroup,
  canUseRestrictedGroup,
  shouldRunHandlersInRestrictedGroup,
};
