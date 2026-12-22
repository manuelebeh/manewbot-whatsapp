'use strict';

const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { resolveMessageLogMode, logIncomingMessage } = require('../lib/bot-log');

describe('bot-log', () => {
  const envBackup = { ...process.env };

  afterEach(() => {
    process.env = { ...envBackup };
  });

  it('resolveMessageLogMode honors explicit values', () => {
    process.env.LOG_MESSAGES = 'minimal';
    delete process.env.NODE_ENV;
    assert.equal(resolveMessageLogMode(), 'minimal');

    process.env.LOG_MESSAGES = 'off';
    assert.equal(resolveMessageLogMode(), 'off');

    process.env.LOG_MESSAGES = '';
    assert.equal(resolveMessageLogMode(), 'off');
  });

  const message = {
    pushName: 'Test',
    senderJid: '221@test.s.whatsapp.net',
    sourceLabel: 'privé',
    contentType: 'text',
    viewOnce: false,
    messageText: 'secret',
  };

  function record(mode) {
    const calls = [];
    process.env.LOG_MESSAGES = mode;
    logIncomingMessage(message, { info: (fields) => calls.push(JSON.stringify(fields)) });
    return calls;
  }

  it('logIncomingMessage respects off mode', () => {
    assert.equal(record('off').length, 0);
  });

  it('logIncomingMessage omits text in minimal mode', () => {
    const calls = record('minimal');
    assert.equal(calls.length, 1);
    assert.match(calls[0], /Test/);
    assert.doesNotMatch(calls[0], /secret/);
  });

  it('logIncomingMessage includes text in full mode', () => {
    assert.match(record('full')[0], /secret/);
  });
});
