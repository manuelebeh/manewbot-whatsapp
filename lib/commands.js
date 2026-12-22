// @ts-check
/** @typedef {import('../types/command.js').Command} Command */

/** @type {Command[]} */
const cmd = [];

/**
 * @param {import('../types/command.js').CommandMeta} meta
 * @param {import('../types/command.js').CommandHandler} handler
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

export {
  registerCommand,
  cmd,
};
