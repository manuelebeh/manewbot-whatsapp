/**
 * Journalisation unique du bot (pino).
 *
 * - LOG_LEVEL  : fatal | error | warn | info (défaut) | debug | silent
 * - LOG_FORMAT : pretty | json (défaut : json si NODE_ENV=production, sinon pretty)
 *
 * warn et plus graves vont sur stderr, le reste sur stdout.
 * Les secrets sont masqués sur chaque ligne, juste avant écriture.
 */
import '../set.ts'; // charge .env avant de lire LOG_LEVEL / LOG_FORMAT
import util from 'util';
import pino from 'pino';

type LevelName = 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace';

const LEVELS = ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'];
const MASK = '[masqué]';

/** Bruit de chiffrement : ces messages peuvent embarquer des clés de session. */
const SESSION_NOISE = ['Closing session', 'Closing open session', 'SessionEntry', 'closed session'];
const DECRYPT_NOISE = ['Bad MAC', 'Failed to decrypt', 'No matching sessions'];

const SECRET_PATTERNS = [
  [/([?&](?:key|api_?key|appid|token|access_token|access_key|access_secret)=)[^&\s"'\\]+/gi, `$1${MASK}`],
  [/bot\d{6,}:[\w-]{20,}/g, `bot${MASK}`],
  [/(postgres(?:ql)?:\/\/[^:/\s"']+:)[^@\s"']+@/gi, `$1${MASK}@`],
];
const SECRET_ENV_NAME = /(_KEY|_TOKEN|_SECRET|^DATABASE)$/;

function scrub(text: string) {
  let out = text;
  for (const [pattern, replacement] of SECRET_PATTERNS) {
    out = out.replace(pattern as RegExp, replacement as string);
  }
  for (const [name, value] of Object.entries(process.env)) {
    if (SECRET_ENV_NAME.test(name) && value && value.length >= 8) {
      out = out.split(value).join(MASK);
    }
  }
  return out;
}

function resolveLevel(raw = process.env.LOG_LEVEL) {
  const level = String(raw || '').trim().toLowerCase();
  return LEVELS.includes(level) ? level : 'info';
}

function resolveFormat(env = process.env) {
  const format = String(env.LOG_FORMAT || '').trim().toLowerCase();
  if (format === 'json' || format === 'pretty') return format;
  return env.NODE_ENV === 'production' ? 'json' : 'pretty';
}

/**
 * Ne garde que l'utile d'une erreur. Les objets Axios portent l'URL, les
 * en-têtes et le corps de la requête : ils ne doivent jamais être recopiés.
 */
function serializeError(err: any, withStack: boolean) {
  if (!(err instanceof Object)) return { message: String(err) };
  const out: Record<string, any> = {
    type: err.name || err.constructor?.name,
    message: err.message,
    code: err.code,
    status: err.response?.status ?? err.output?.statusCode,
  };
  if (withStack) out.stack = err.stack;
  return out;
}

function formatPretty(record: Record<string, any>) {
  const { level, time, mod, msg, err, ...extra } = record;
  const clock = new Date(time).toTimeString().slice(0, 8);
  const label = String(level).toUpperCase().padEnd(5);
  let line = `${clock} ${label} ${mod ? `[${mod}] ` : ''}${msg || ''}`;

  const details = Object.entries(extra).map(
    ([key, value]) => `${key}=${typeof value === 'string' ? value : JSON.stringify(value)}`
  );
  if (details.length) line += ` (${details.join(', ')})`;

  if (err) {
    const tags = [err.status && `HTTP ${err.status}`, err.code].filter(Boolean);
    line += ` — ${err.type ? `${err.type}: ` : ''}${err.message}`;
    if (tags.length) line += ` [${tags.join(', ')}]`;
    if (err.stack) line += `\n${err.stack}`;
  }
  return line + '\n';
}

function createLogger({
  level = resolveLevel(),
  format = resolveFormat(),
  stdout = process.stdout,
  stderr = process.stderr,
} = {}) {
  const withStack = level === 'debug' || level === 'trace';
  const destination = {
    write(json: string) {
      const record = JSON.parse(json);
      const isProblem = ['warn', 'error', 'fatal'].includes(record.level);
      const line = format === 'json' ? json : formatPretty(record);
      (isProblem ? stderr : stdout).write(scrub(line));
    },
  };

  return pino(
    {
      level,
      base: null,
      timestamp: pino.stdTimeFunctions.isoTime,
      formatters: { level: (label) => ({ level: label }) },
      serializers: { err: (err: any) => serializeError(err, withStack) },
    },
    destination
  );
}

const root = createLogger();

/**
 * Redirige les `console.*` des dépendances (libsignal, Baileys…) vers le logger.
 * Les objets ne sont pas recopiés : libsignal y place ses clés de session.
 */
function captureConsole(target = root.child({ mod: 'deps' })) {
  const forward = (level: LevelName) => (...args: unknown[]) => {
    const err = args.find((arg) => arg instanceof Error);
    const text = util.format(
      ...args.filter((arg) => arg !== err).map((arg) => (arg instanceof Object ? '[objet]' : arg))
    );
    const full = err ? `${text} ${err.message}` : text;
    if (SESSION_NOISE.some((noise) => full.includes(noise))) return;
    const effective = DECRYPT_NOISE.some((noise) => full.includes(noise)) ? 'debug' : level;
    if (err) target[effective]({ err }, text);
    else target[effective](text);
  };

  /* eslint-disable no-console */
  console.log = forward('debug');
  console.info = forward('debug');
  console.debug = forward('debug');
  console.warn = forward('warn');
  console.error = forward('error');
  /* eslint-enable no-console */
}

export const child = (mod: string) => root.child({ mod });
export {
  root as logger,
  createLogger,
  captureConsole,
  resolveLevel,
  resolveFormat,
  scrub,
};
