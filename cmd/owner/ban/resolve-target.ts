import type { BotSocket, CommandContext } from '../../../types/command.ts';

async function resolveTarget(ctx: CommandContext, sock: BotSocket, chatJid: string) {
  const { getJid, auteur_Msg_Repondu, arg } = ctx;
  const raw =
    auteur_Msg_Repondu || (arg[0]?.includes('@') && arg[0].replace('@', '') + '@lid');
  return getJid(raw as string | undefined, chatJid, sock);
}

export { resolveTarget };
