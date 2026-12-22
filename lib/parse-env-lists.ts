import type { Config } from '../types/command.ts';

function parseCommaList(value: string|null|undefined) {
  if (value == null || value === '') return [];
  return String(value)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function toWhatsAppJid(entry: string) {
  const trimmed = String(entry).trim();
  if (trimmed.includes('@')) return trimmed;
  const digits = trimmed.replace(/\D/g, '');
  return digits ? `${digits}@s.whatsapp.net` : '';
}

function entriesToJids(value: string|null|undefined) {
  return parseCommaList(value).map(toWhatsAppJid).filter(Boolean);
}

function getOwnerJid(config: Pick<Config,'NUMERO_OWNER'>) {
  return config.NUMERO_OWNER ? toWhatsAppJid(config.NUMERO_OWNER) : '';
}

/** Sudo utilisateurs enregistrés via setsudo (sans owner ni bot). */
function getSudoOnlyJids(sudoUsers: string[] = []) {
  return sudoUsers.map(toWhatsAppJid).filter(Boolean);
}

/** Owner + bot + sudo — immunités modération vis-à-vis des membres normaux. */
function getPrivilegedJids(config: Pick<Config,'NUMERO_OWNER'>, botNumber: string, sudoUsers: string[] = []) {
  return [botNumber, config.NUMERO_OWNER, ...sudoUsers]
    .filter(Boolean)
    .map(toWhatsAppJid)
    .filter(Boolean);
}

/** Kick / ban / warn / demote : seul l'owner peut cibler un sudo ; personne ne cible l'owner. */
function canModerateTarget(actorIsOwner: boolean, targetJid: string, ownerJid: string, sudoOnlyJids: string[]) {
  if (ownerJid && targetJid === ownerJid) return false;
  if (sudoOnlyJids.includes(targetJid)) return actorIsOwner;
  return true;
}

function getRestrictedGroups(config: Pick<Config,'RESTRICTED_GROUPS'>) {
  return parseCommaList(config.RESTRICTED_GROUPS);
}

function getRestrictedGroupAllowJids(config: Pick<Config,'RESTRICTED_GROUP_ALLOWLIST'>) {
  return entriesToJids(config.RESTRICTED_GROUP_ALLOWLIST);
}

function getBlockedAutoreactGroups(config: Pick<Config,'BLOCKED_AUTOREACT_GROUPS'>) {
  return parseCommaList(config.BLOCKED_AUTOREACT_GROUPS);
}

function isRestrictedGroup(chatJid: string, config: Pick<Config,'RESTRICTED_GROUPS'>) {
  return getRestrictedGroups(config).includes(chatJid);
}

function canUseRestrictedGroup(senderJid: string|null|undefined, isPrivileged: boolean, config: Pick<Config,'RESTRICTED_GROUP_ALLOWLIST'>) {
  if (isPrivileged) return true;
  return getRestrictedGroupAllowJids(config).includes(senderJid as string);
}

function shouldRunHandlersInRestrictedGroup(chatJid: string, senderJid: string|null|undefined, isPrivileged: boolean, config: Pick<Config,'RESTRICTED_GROUPS'|'RESTRICTED_GROUP_ALLOWLIST'>) {
  if (!isRestrictedGroup(chatJid, config)) return true;
  return canUseRestrictedGroup(senderJid, isPrivileged, config);
}

export {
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
