import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'path';
import { pathToFileURL } from 'url';
import { cmd } from '../lib/commands.js';
import { listCommandBootstrapFiles } from '../lib/plugin.js';

const ROOT = path.join(import.meta.dirname, '..');
const CMD_DIR = path.join(ROOT, 'cmd');

describe('load-commands', () => {
  it('loads every category index without error', async () => {
    const before = cmd.length;
    const files = listCommandBootstrapFiles(CMD_DIR);

    assert.ok(files.length >= 15, 'expected category index files');

    const failures = [];
    for (const filePath of files) {
      try {
        await import(pathToFileURL(filePath).href);
      } catch (err) {
        failures.push(`${path.relative(CMD_DIR, filePath)}: ${err.message}`);
      }
    }

    assert.equal(failures.length, 0, failures.join('\n'));
    assert.ok(cmd.length > before, 'expected commands to be registered');
    assert.ok(cmd.length >= 50, `only ${cmd.length} commands registered`);
  });
});
