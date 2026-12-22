// @ts-check
'use strict';

/** @typedef {import('../types/command').Command} Command */

/** @type {Command[]} */
const cmd = [];

/**
 * @param {import('../types/command').CommandMeta} meta
 * @param {import('../types/command').CommandHandler} handler
 * @returns {Command}
 */
function registerCommand(meta, handler) {
  const entry = /** @type {Command} */ ({ ...meta });

  if (!entry.classe) entry.classe = 'Autres';
  if (!entry.react) entry.react = '🎐';
  if (!entry.desc) entry.desc = 'Aucune description';
  if (!entry.alias) entry.alias = [];

  entry.fonction = handler;
  cmd.push(entry);

  return entry;
}

module.exports = {
  registerCommand,
  cmd,
};
