import fs from 'fs';
import path from 'path';
import express from 'express';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import {
  default as makeWASocket,
  makeCacheableSignalKeyStore,
  Browsers,
  delay,
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';

import { getMessage } from './lib/store.ts';
import { groupCache } from './lib/groupe_cache.ts';
import { localAuthExists, ensureAuthDir } from './database/session.ts';
import config from './set.ts';
import { child, captureConsole } from './lib/logger.ts';
import {
  message_upsert,
  group_participants_update,
  group_update,
  connection_update,
  call,
  dl_save_media_ms,
  recup_msg,
} from './events/index.ts';
import { getSecondAllSessions } from './database/connect.ts';
import type { BotSocket } from './types/command.ts';
import type { Request, Response } from 'express';
import type { CacheStore } from '@whiskeysockets/baileys';
import type { Boom } from '@hapi/boom';
import type { RecupOptions } from './events/autres_fonctions.ts';

type SessionRef = { numero: string; isPrincipale?: boolean };

const MAX_SESSIONS = 30;
const STARTUP_DELAY_MS = Number(process.env.STARTUP_DELAY_MS) || 45000;
const SECONDARY_POLL_MS = 10000;
const BAILEYS_LOG_LEVEL = 'silent';
const logger = child('bot');
const PRINCIPAL_FOLDER = 'principale';

const sessionsActives = new Set<string>();
const instancesSessions = new Map<string, BotSocket>();
const sessionsSupprimees = new Set<string>();
const reconnectingSessions = new Set<string>();
const lastReconnectAt = new Map<string, number>();
const sessionGeneration = new Map<string, number>();
const INSTANCE_LOCK_FILE = path.join(import.meta.dirname, '.bot.pid');

const RECONNECTABLE_CODES = new Set([
  DisconnectReason.connectionClosed,
  DisconnectReason.connectionLost,
  DisconnectReason.timedOut,
  DisconnectReason.restartRequired,
  DisconnectReason.unavailableService,
]);

function acquireInstanceLock() {
  if (fs.existsSync(INSTANCE_LOCK_FILE)) {
    const oldPid = Number.parseInt(fs.readFileSync(INSTANCE_LOCK_FILE, 'utf8'), 10);
    if (oldPid && oldPid !== process.pid) {
      try {
        process.kill(oldPid, 0);
        logger.fatal({ pid: oldPid }, 'Une instance du bot tourne déjà : arrêtez-la avant de relancer');
        process.exit(1);
      } catch (_) {
        /* lock orphelin */
      }
    }
  }

  fs.writeFileSync(INSTANCE_LOCK_FILE, String(process.pid));
  const releaseLock = () => {
    try {
      if (
        fs.existsSync(INSTANCE_LOCK_FILE) &&
        fs.readFileSync(INSTANCE_LOCK_FILE, 'utf8') === String(process.pid)
      ) {
        fs.unlinkSync(INSTANCE_LOCK_FILE);
      }
    } catch (_) {
      /* ignore */
    }
  };
  process.on('exit', releaseLock);
  process.on('SIGINT', () => {
    releaseLock();
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    releaseLock();
    process.exit(0);
  });
}

function shouldReconnectAfter(code: number | undefined) {
  if (code === DisconnectReason.connectionReplaced) return false;
  if (code === DisconnectReason.loggedOut) return false;
  if (code === DisconnectReason.forbidden) return false;
  if (code === DisconnectReason.badSession) return false;
  if (code === DisconnectReason.multideviceMismatch) return false;
  if (code == null) return true;
  return RECONNECTABLE_CODES.has(code);
}

function isCurrentSocket(numero: string, sock: BotSocket, generation: number) {
  return (
    sessionGeneration.get(numero) === generation &&
    instancesSessions.get(numero) === sock
  );
}

function disconnectLabel(code: number | undefined) {
  if (code == null) return 'inconnu';
  return DisconnectReason[code] || String(code);
}

async function teardownSessionSocket(numero: string) {
  const sock = instancesSessions.get(numero);
  if (!sock) return;

  instancesSessions.delete(numero);
  sessionsActives.delete(numero);

  try {
    (sock.ev.removeAllListeners as () => void)();
  } catch (_) {
    /* ignore */
  }

  try {
    await sock.end(undefined);
  } catch (_) {
    /* ignore */
  }
}

async function reconnectSession({ numero, isPrincipale }: SessionRef) {
  if (sessionsSupprimees.has(numero) || reconnectingSessions.has(numero)) {
    return null;
  }

  const now = Date.now();
  const last = lastReconnectAt.get(numero) || 0;
  if (now - last < 5000) return null;

  reconnectingSessions.add(numero);
  lastReconnectAt.set(numero, now);

  try {
    await teardownSessionSocket(numero);
    await delay(3000);
    return startGenericSession({ numero, isPrincipale });
  } finally {
    reconnectingSessions.delete(numero);
  }
}

captureConsole();

function createRetryCounterCache(): CacheStore {
  const store = new Map<string, unknown>();
  return {
    get: <T,>(key: string) => Promise.resolve(store.get(key) as T),
    set: async (key: string, value: unknown) => {
      store.set(key, value);
    },
    flushAll: async () => store.clear(),
    del: async (key: string) => {
      store.delete(key);
    },
  };
}

function authFolderFor({ numero, isPrincipale }: SessionRef) {
  return isPrincipale ? PRINCIPAL_FOLDER : numero;
}

async function startGenericSession({ numero, isPrincipale = false }: SessionRef) {
  if (sessionsSupprimees.has(numero)) {
    logger.info({ session: numero }, 'Session supprimée, ignorée');
    return null;
  }

  if (instancesSessions.has(numero) && !reconnectingSessions.has(numero)) {
    logger.debug({ session: numero }, 'Session déjà active, démarrage ignoré');
    return instancesSessions.get(numero);
  }

  const generation = (sessionGeneration.get(numero) || 0) + 1;
  sessionGeneration.set(numero, generation);

  const authFolder = authFolderFor({ numero, isPrincipale });
  const isFirstRun = isPrincipale && !localAuthExists(authFolder);

  if (isFirstRun) {
    ensureAuthDir(authFolder);
    // Écrit directement sur le terminal : c'est une consigne à l'utilisateur, pas un log.
    process.stdout.write('\nPremier lancement : scannez le QR code avec WhatsApp > Appareils connectés.\n');
  }

  try {
    const { state, saveCreds } = await useMultiFileAuthState(
      path.join('./auth', authFolder)
    );
    const { version } = await fetchLatestBaileysVersion();

    const baileysLogger = pino({ level: BAILEYS_LOG_LEVEL });
    const sock = makeWASocket({
      version,
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, baileysLogger),
      },
      logger: baileysLogger,
      browser: Browsers.macOS('Desktop'),
      keepAliveIntervalMs: 10000,
      markOnlineOnConnect: false,
      generateHighQualityLinkPreview: true,
      shouldSyncHistoryMessage: () => false,
      syncFullHistory: false,
      msgRetryCounterCache: createRetryCounterCache(),
      cachedGroupMetadata: async (jid) => groupCache.get(jid) ?? undefined,
      getMessage: async (key) => {
        const stored = getMessage(key.id!);
        return stored?.message || undefined;
      },
    }) as BotSocket;

    if (isFirstRun) {
      sock.ev.on('connection.update', ({ qr }) => {
        if (!qr) return;
        qrcode.generate(qr, { small: true }, (code) => process.stdout.write('\n' + code + '\n'));
      });
    }

    sock.ev.on('messages.upsert', (event) => message_upsert(event, sock));
    sock.ev.on('group-participants.update', (event) =>
      group_participants_update(event, sock)
    );
    sock.ev.on('groups.update', (event) => group_update(event, sock));
    sock.ev.on('connection.update', (event) => {
      if (!isCurrentSocket(numero, sock, generation)) return;

      let disconnectCode: number | undefined;
      if (event.connection === 'close') {
        disconnectCode = (event.lastDisconnect?.error as Boom | undefined)?.output?.statusCode;
        logger.warn(
          { session: numero, motif: disconnectLabel(disconnectCode) },
          'Déconnexion' +
            (disconnectCode === DisconnectReason.loggedOut
              ? ' : scannez à nouveau le QR code si besoin'
              : disconnectCode === DisconnectReason.connectionReplaced
                ? ' : une autre connexion utilise cette session'
                : '')
        );

        if (disconnectCode === DisconnectReason.connectionReplaced) {
          if (isCurrentSocket(numero, sock, generation)) {
            teardownSessionSocket(numero).catch(() => {});
          }
          return;
        }
      }

      return connection_update(
        event,
        sock,
        () => {
          if (!isCurrentSocket(numero, sock, generation)) return null;
          if (!shouldReconnectAfter(disconnectCode)) return null;
          return reconnectSession({ numero, isPrincipale });
        },
        isPrincipale ? async () => startSecondarySessions() : undefined
      );
    });
    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('call', (event) => call(sock, event));

    sock.dl_save_media_ms = (message: unknown) => dl_save_media_ms(sock, message);

    sock.recup_msg = (payload: RecupOptions) => recup_msg({ bot: sock, ...payload });

    instancesSessions.set(numero, sock);
    sessionsActives.add(numero);
    logger.info({ session: numero }, 'Session démarrée');

    return sock;
  } catch (error) {
    logger.error({ err: error, session: numero }, 'Démarrage de session impossible');
    return null;
  }
}

async function stopSession(numero: string) {
  if (!instancesSessions.has(numero)) return;

  sessionsSupprimees.add(numero);
  const sock = instancesSessions.get(numero);

  try {
    await sock!.logout();
    const authPath = path.join(import.meta.dirname, './auth', numero);
    if (fs.existsSync(authPath)) {
      await fs.promises.rm(authPath, { recursive: true, force: true });
    }
    logger.info({ session: numero }, 'Session arrêtée et dossier auth supprimé');
  } catch (error) {
    logger.error({ err: error, session: numero }, 'Arrêt de session impossible');
  }

  instancesSessions.delete(numero);
  sessionsActives.delete(numero);
}

async function startSecondarySessions() {
  const registered = await getSecondAllSessions();
  const registeredNumbers = new Set(registered.map((row) => row.numero));

  for (const active of sessionsActives) {
    if (active === PRINCIPAL_FOLDER) continue;
    if (!registeredNumbers.has(active)) {
      logger.info({ session: active }, 'Arrêt d\'une session secondaire orpheline');
      await stopSession(active);
    }
  }

  for (const { numero } of registered) {
    if (sessionsActives.size >= MAX_SESSIONS) break;

    if (sessionsSupprimees.has(numero)) {
      sessionsSupprimees.delete(numero);
    }

    if (!sessionsActives.has(numero)) {
      if (!localAuthExists(numero)) {
        continue;
      }
      try {
        await startGenericSession({ numero, isPrincipale: false });
      } catch (error) {
        logger.error({ err: error, session: numero }, 'Session secondaire en échec');
      }
    }
  }
}

function surveillerNouvellesSessions() {
  setInterval(async () => {
    try {
      await startSecondarySessions();
    } catch (error) {
      logger.error({ err: error }, 'Surveillance des sessions en échec');
    }
  }, SECONDARY_POLL_MS);
}

async function startPrincipalSession() {
  await delay(STARTUP_DELAY_MS);

  await startGenericSession({
    numero: PRINCIPAL_FOLDER,
    isPrincipale: true,
  });

  surveillerNouvellesSessions();
}

function startHealthCheck() {
  if (process.env.ENABLE_HEALTH_CHECK === 'false') return;

  const port = Number(process.env.HEALTH_PORT || process.env.PORT || 3000);
  const host =
    process.env.HEALTH_BIND_HOST ||
    (process.env.HEALTH_BIND_ALL === 'true' ? '0.0.0.0' : '127.0.0.1');

  const app = express();
  app.get('/', (_req: Request, res: Response) => {
    res.send('OK');
  });

  app.listen(port, host, () => {
    logger.info({ host, port }, 'Health check HTTP actif');
    if (host === '0.0.0.0') {
      logger.warn('Port exposé sur toutes les interfaces : préférez 127.0.0.1 ou un pare-feu strict');
    }
  });
}

acquireInstanceLock();
startHealthCheck();

process.on('uncaughtException', (error) => {
  logger.fatal({ err: error }, 'uncaughtException');
});

process.on('unhandledRejection', (error) => {
  logger.error({ err: error }, 'unhandledRejection');
});

(async () => {
  await startPrincipalSession();
})();
