import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import config from '../set.ts';
import { buildForwardContextInfo } from '../lib/forward-context.ts';

/** La configuration est lue à chaque appel : on la modifie puis on la restaure. */
function withNewsletter(jid: string, name: string, run: () => void) {
  const saved = { ...config };
  config.WHATSAPP_NEWSLETTER_JID = jid;
  config.WHATSAPP_NEWSLETTER_NAME = name;
  try {
    run();
  } finally {
    Object.assign(config, saved);
  }
}

describe('forward-context', () => {
  it('returns empty context when JID is empty', () => {
    withNewsletter('', '', () => {
      const ctx = buildForwardContextInfo();
      assert.deepEqual(ctx, {});
      assert.equal(ctx.isForwarded, undefined);
    });
  });

  it('merges extra fields when JID is empty', () => {
    withNewsletter('', '', () => {
      const ctx = buildForwardContextInfo({ mentionedJid: ['a@s.whatsapp.net'] });
      assert.deepEqual(ctx, { mentionedJid: ['a@s.whatsapp.net'] });
    });
  });

  it('includes newsletter when JID is set', () => {
    withNewsletter('120363@test@newsletter', 'Test', () => {
      const ctx = buildForwardContextInfo();
      assert.equal(ctx.isForwarded, true);
      assert.equal(ctx.forwardedNewsletterMessageInfo!.newsletterJid, '120363@test@newsletter');
      assert.equal(ctx.forwardedNewsletterMessageInfo!.newsletterName, 'Test');
    });
  });
});
