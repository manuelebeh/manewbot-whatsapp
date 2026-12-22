import { child as createChild } from '../../lib/logger.js';
import { registerCommand } from './register.js';
import { config, WA_CONF, stylize } from './deps.js';
import { sendThemedCaption } from '../../lib/menu-helpers.js';

const logger = createChild('tools/test');

registerCommand({
  nom_cmd: 'test',
  classe: 'Outils',
  react: '🌟',
  desc: 'Tester la connectivité du bot',
}, async (chatJid, sock, ctx) => {
  const { ms } = ctx;
  const caption =
    '🌐 Bienvenue sur *Manewbot*, votre bot WhatsApp multi-device.\n' +
    '🔍 Tapez *' +
    config.PREFIXE +
    'allmenu* pour voir toutes les commandes disponibles.\n' +
    '> ©2025 Manewbot by *Manewbie*';

  try {
    await sendThemedCaption(sock, chatJid, ms, caption, stylize, WA_CONF);
  } catch (err) {
    logger.error({ err }, 'Erreur dans test');
    const fallback =
      '🌐 Bienvenue sur *Manewbot*, votre bot WhatsApp multi-device.\n' +
      '🔍 Tapez *' +
      config.PREFIXE +
      'menu* pour voir toutes les commandes disponibles.\n' +
      '> ©2025 Manewbot by *Manewbie*';
    await sock.sendMessage(chatJid, { text: stylize(fallback) }, { quoted: ms });
  }
});
