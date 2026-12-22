import { delay, DisconnectReason } from '@whiskeysockets/baileys';
import { decodeJid } from '../lib/jid.ts';
import pkg from '../package.json' with { type: 'json' };
import config from '../set.ts';
import { manage_env } from '../lib/manage_env.ts';
import { loadCommands } from '../lib/plugin.ts';
import { installMissingDependencies } from '../lib/install-missing-deps.ts';
import * as evt from '../lib/commands.ts';

import { buildForwardContextInfo } from '../lib/forward-context.ts';

import { child as createChild } from '../lib/logger.ts';
import type { BotSocket } from '../types/command.ts';
import type { Boom } from '@hapi/boom';
import type { ConnectionState } from '@whiskeysockets/baileys';

const logger = createChild('connexion');

let restartCount = 0;
let wasOpen = false;

function buildStatusBanner() {
  const nomBot = config.NOM_BOT || 'Manewbot';
  const nomOwner = config.NOM_OWNER || 'Manewbie';
  const cmdCount = Array.isArray(evt.cmd) ? evt.cmd.length : 0;

  return (
    '╭───〔 🤖 ' +
    nomBot +
    ' 〕───⬣\n' +
    '│ ߷ *Etat*       ➜ Connecté ✅\n' +
    '│ ߷ *Préfixe*    ➜ ' +
    config.PREFIXE +
    '\n' +
    '│ ߷ *Mode*       ➜ ' +
    config.MODE +
    '\n' +
    '│ ߷ *Commandes*  ➜ ' +
    cmdCount +
    '\n' +
    '│ ߷ *Version*    ➜ ' +
    pkg.version +
    '\n' +
    '│ ߷ *Développeur*➜ ' +
    nomOwner +
    '\n' +
    '╰──────────────⬣'
  );
}

async function connection_update(
  update: Partial<ConnectionState>,
  sock: BotSocket,
  onReconnect: () => unknown,
  onSecondaryReady?: () => Promise<unknown>
) {
  const { connection, lastDisconnect } = update;

  switch (connection) {
    case 'connecting':
      logger.info('Connexion en cours');
      break;

    case 'open':
      await manage_env();
      logger.debug('Variables d\'environnement synchronisées');
      await installMissingDependencies();
      await loadCommands();
      await delay(1000);

      if (!wasOpen) {
        const banner = buildStatusBanner();
        logger.info(
          { commandes: evt.cmd.length, mode: config.MODE, prefixe: config.PREFIXE, version: pkg.version },
          'Connecté'
        );
        const nomBot = config.NOM_BOT || 'Manewbot';
        await sock.sendMessage(decodeJid(sock.user!.id), {
          text: banner,
          contextInfo: buildForwardContextInfo(),
        });
      }

      wasOpen = true;
      restartCount = 0;
      await delay(10000);
      if (onSecondaryReady) await onSecondaryReady();
      break;

    case 'close': {
      const code = (lastDisconnect?.error as Boom | undefined)?.output?.statusCode;

      if (code === DisconnectReason.loggedOut) {
        logger.error('Session déconnectée : scannez à nouveau le QR code');
        return;
      }

      logger.warn('Connexion perdue, reconnexion');
      if (restartCount >= 3) return;

      restartCount++;
      await delay(5000);
      if (onReconnect) await onReconnect();
      break;
    }

    default:
      break;
  }
}

export { connection_update };