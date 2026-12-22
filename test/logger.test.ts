import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createLogger, resolveLevel, resolveFormat, scrub, captureConsole } from '../lib/logger.ts';

function capture(options = {}) {
  const out: string[] = [];
  const err: string[] = [];
  const logger = createLogger({
    level: 'info',
    format: 'pretty',
    stdout: { write: (line: string) => { out.push(line); return true; } } as any,
    stderr: { write: (line: string) => { err.push(line); return true; } } as any,
    ...options,
  });
  return { logger, out, err };
}

function axiosError() {
  const error = new Error('Request failed with status code 401');
  error.name = 'AxiosError';
  (error as any).code = 'ERR_BAD_REQUEST';
  (error as any).response = { status: 401, data: 'corps-confidentiel' };
  (error as any).config = { url: 'https://x.test/?key=cle-confidentielle' };
  return error;
}

describe('logger', () => {
  const saved = { ...process.env };
  const consoleSaved = { ...console };

  afterEach(() => {
    process.env = { ...saved };
    Object.assign(console, consoleSaved);
  });

  it('sépare stdout et stderr selon le niveau', () => {
    const { logger, out, err } = capture();
    logger.debug('invisible');
    logger.info('info');
    logger.warn('alerte');
    assert.equal(out.length, 1);
    assert.equal(err.length, 1);
  });

  it('résume une erreur en une ligne sans recopier la requête', () => {
    const { logger, err } = capture();
    logger.error({ err: axiosError() }, 'Recherche en échec');
    assert.equal(err[0].trimEnd().split('\n').length, 1);
    assert.match(err[0], /Recherche en échec — AxiosError: .*\[HTTP 401, ERR_BAD_REQUEST\]/);
    assert.doesNotMatch(err[0], /confidentiel/);
  });

  it('ajoute la pile en debug seulement', () => {
    const { logger, err } = capture({ level: 'debug', format: 'json' });
    logger.error({ err: axiosError() }, 'x');
    const record = JSON.parse(err[0]);
    assert.match(record.err.stack, /AxiosError|Error/);
    assert.equal(record.err.config, undefined);
  });

  it('masque les secrets connus et les motifs de clés', () => {
    process.env.OMDB_API_KEY = 'abcd1234efgh';
    const text = scrub(
      'https://a.test/?apikey=zzz&q=1 bot123456789:AAEabcdefghijklmnopqrstu postgres://u:motdepasse@h/db abcd1234efgh'
    );
    for (const secret of ['zzz', 'AAEabc', 'motdepasse', 'abcd1234efgh']) {
      assert.ok(!text.includes(secret), secret);
    }
    assert.match(text, /q=1/);
  });

  it('valeurs par défaut', () => {
    assert.equal(resolveLevel(''), 'info');
    assert.equal(resolveLevel('DEBUG'), 'debug');
    assert.equal(resolveFormat({}), 'pretty');
    assert.equal(resolveFormat({ NODE_ENV: 'production' }), 'json');
  });

  it('captureConsole jette les clés de session et masque les objets', () => {
    const { logger, out, err } = capture({ level: 'debug' });
    captureConsole(logger);
    console.info('Closing session:', { privKey: 'cle-privee' });
    console.warn('Attention', { privKey: 'cle-privee' });
    console.error('Session error: Bad MAC');
    assert.equal(err.length, 1);
    assert.equal(out.length, 1);
    assert.doesNotMatch(out.join('') + err.join(''), /cle-privee/);
  });
});
