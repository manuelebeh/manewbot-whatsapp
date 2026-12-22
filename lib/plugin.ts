import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

import * as evt from './commands.ts';
import { child as createChild } from './logger.ts';

const logger = createChild('plugins');

/** Category entrypoints: cmd/<category>/index.js only. */
function listCommandBootstrapFiles(cmdDir: string) {
  const entries = fs.readdirSync(cmdDir, { withFileTypes: true });
  const files = [];

  for (const ent of entries) {
    if (!ent.isDirectory()) continue;
    const indexPath = path.join(cmdDir, ent.name, 'index.ts');
    if (fs.existsSync(indexPath)) {
      files.push(indexPath);
    }
  }

  return files.sort();
}

let loading = null;

async function importCategories() {
  const cmdDir = path.join(import.meta.dirname, '../cmd');
  if (!fs.existsSync(cmdDir)) return;

  const files = listCommandBootstrapFiles(cmdDir);

  for (const filePath of files) {
    const label = path.relative(cmdDir, filePath);
    try {
      await import(pathToFileURL(filePath).href);
      logger.debug({ fichier: label }, 'Catégorie chargée');
    } catch (err) {
      logger.error({ err, fichier: label }, 'Catégorie non chargée');
    }
  }
  logger.info({ commandes: evt.cmd.length, categories: files.length }, 'Commandes chargées');
}

/**
 * Charge les commandes une seule fois. ESM met les modules en cache : après une
 * modification dans cmd/, il faut redémarrer le processus.
 */
function loadCommands() {
  loading ??= importCategories();
  return loading;
}

export { loadCommands, listCommandBootstrapFiles };
