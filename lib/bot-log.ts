/**
 * Journal des messages entrants (données personnelles : désactivé par défaut).
 * LOG_MESSAGES :
 * - off (défaut) : rien
 * - minimal : auteur, source, type (pas le texte)
 * - full : ajoute le texte et le message cité
 */
import { child as createChild } from './logger.ts';

interface IncomingLog {
  pushName?: string | null;
  senderJid?: string | null;
  sourceLabel: string;
  contentType?: string;
  viewOnce?: boolean;
  messageText?: string;
  quotedInfo?: { type: string } | null;
  quotedAuthorJid?: string | null;
}

const logger = createChild('message');

function resolveMessageLogMode() {
  const raw = String(process.env.LOG_MESSAGES || '').trim().toLowerCase();
  if (['minimal', 'min'].includes(raw)) return 'minimal';
  if (['full', 'on', 'true', '1', 'yes', 'oui'].includes(raw)) return 'full';
  return 'off';
}

function logIncomingMessage(
  { pushName, senderJid, sourceLabel, contentType, viewOnce, messageText, quotedInfo, quotedAuthorJid }: IncomingLog,
  target = logger
) {
  const mode = resolveMessageLogMode();
  if (mode === 'off') return;

  const fields: Record<string, unknown> = { auteur: `${pushName} (${senderJid})`, source: sourceLabel, type: contentType };
  if (viewOnce) fields.vueUnique = true;

  if (mode === 'full') {
    if (messageText && messageText.trim() !== '') fields.texte = messageText;
    if (quotedInfo) {
      const author = quotedAuthorJid ? `@${quotedAuthorJid.split('@')[0]}` : 'inconnu';
      fields.reponse = `${quotedInfo.type} de ${author}`;
    }
  }

  target.info(fields, 'Message reçu');
}

export {
  resolveMessageLogMode,
  logIncomingMessage,
};
