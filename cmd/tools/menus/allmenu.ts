import { child as createChild } from '../../../lib/logger.ts';
import { registerCommand, cmd } from '../register.ts';
import { fs, config, pkg, stylize, WA_CONF } from '../deps.ts';
import {
  groupCommandsByClass,
  buildStatusHeader,
  sendThemedCaption,
} from '../../../lib/menu-helpers.ts';

const logger = createChild('tools/menus/allmenu');

registerCommand({
  nom_cmd: "allmenu",
  classe: "Outils",
  react: "📜",
  desc: "Affiche toutes les commandes du bot"
}, async (chatJid, sock, ctx) => {
  const { ms } = ctx;
  try {
    const { options, keys } = groupCommandsByClass(cmd);
    let body = buildStatusHeader(config, pkg, cmd.length);

    for (const key of keys) {
      body += `╭──⟪ ${key.toUpperCase()} ⟫──╮\n`;
      options[key].forEach((entry) => {
        body += `├ ߷ ${entry.nom_cmd}\n`;
      });
      body += '╰──────────────────╯\n\n';
    }
    body += '> ©2025 Manewbot by *Manewbie*';

    await sendThemedCaption(sock, chatJid, ms, body, stylize, WA_CONF);
  } catch (err) {
    logger.error({ err }, 'Erreur allmenu');
    await sock.sendMessage(
      chatJid,
      { text: 'Une erreur est survenue lors de l\'affichage du menu complet.' },
      { quoted: ms }
    );
  }
});
