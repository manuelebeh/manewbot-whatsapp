import type { Command, CommandHandler, CommandMeta } from '../types/command.ts';


const cmd: Command[] = [];

function registerCommand(meta: CommandMeta, handler: CommandHandler): Command {
  const entry = { ...meta } as Command;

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
