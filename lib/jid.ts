import { jidDecode } from '@whiskeysockets/baileys';

/**
 * Normalise un JID Baileys (décode les formes device:id@…).
 */
function decodeJid<T>(jid: T): T|string {
  if (!jid) return jid;
  if (/:\d+@/gi.test(jid as string)) {
    const decoded = jidDecode(jid as string) || { user: '', server: '' };
    return (
      (decoded.user && decoded.server && `${decoded.user}@${decoded.server}`) ||
      jid
    );
  }
  return jid;
}

export { decodeJid };
