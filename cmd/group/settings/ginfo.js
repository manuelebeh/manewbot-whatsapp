import { registerCommand } from '../../../lib/commands.js';

import { getGroupMetadata } from '../../../lib/groupe_cache.js';

registerCommand({
  nom_cmd: "ginfo",
  classe: "Groupe",
  react: "🔎",
  desc: "Affiche les informations du groupe"
}, async (chatJid, sock, ctx) => {
  const groupMeta = await getGroupMetadata(sock, chatJid);
  await sock.sendMessage(chatJid, {
    text: "ID: " + groupMeta.id + "\nNom: " + groupMeta.subject + "\nDescription: " + groupMeta.desc
  }, {
    quoted: ctx.ms
  });
});
