import { child as createChild } from '../lib/logger.ts';
import {
  rankAndLevelUp,
  lecture_status,
  like_status,
  presence,
  dl_status,
  antidelete,
  antitag,
  antilink,
  antibot,
  autoread_msg,
  mention,
  antimention,
  antispam,
  autoreact_msg,
} from './message_upsert_events/index.ts';
import { OnlyAdmins } from '../database/ban.ts';
import { getMessage, addMessage } from '../lib/store.ts';
import * as evt from '../lib/commands.ts';
import config from '../set.ts';
import { shouldRunHandlersInRestrictedGroup } from '../lib/parse-env-lists.ts';
import { resolveCommandReactEnabled } from '../lib/env-toggle.ts';
import { runCommand as executeCommand } from '../lib/run-command.ts';
import { get_stick_cmd } from '../database/stick_cmd.ts';
import { list_cmd } from '../database/public_private_cmd.ts';
import { isBanned } from '../lib/message-upsert/helpers.ts';
import { buildMessageUpsertContext } from '../lib/message-upsert/build-context.ts';
import type { WAMessage } from '@whiskeysockets/baileys';
import type { Command, BotSocket } from '../types/command.ts';

const logger = createChild('message_upsert');

async function message_upsert(upsert: { type: string; messages: WAMessage[]; }, sock: BotSocket) {
  try {
    if (upsert.type !== 'notify') return;
    const msg = upsert.messages?.[0];
    if (!msg?.message) return;

    addMessage(msg.key.id!, msg);

    const ctx = await buildMessageUpsertContext(msg, sock);
    const {
      contentType,
      chatJid,
      botJid,
      isGroup,
      isOwner,
      isStaff,
      isAdmin,
      senderJid: resolvedSender,
      repondre,
      resolvedMentions,
      commandName,
      isCommand,
      owerlap,
    } = ctx;
    // Peut être `null` si le participant du groupe n'a pas été résolu (voir getJid).
    const senderJid = resolvedSender as string;

    const runCommand = (
      cmd: Command,
      skipReact = false
    ) =>
      executeCommand({
        cmd,
        skipReact,
        config,
        chatJid,
        senderJid,
        isGroup,
        isOwner,
        isStaff,
        isAdmin,
        sock,
        msg,
        owerlap,
        listCmd: list_cmd,
        isBanned,
        onlyAdminsFindOne: (groupJid) =>
          OnlyAdmins.findOne({ where: { id: groupJid } }),
        resolveCommandReactEnabled,
      });

    if (isCommand) {
      const matchedCmd = evt.cmd.find(
        (entry) =>
          entry.nom_cmd === commandName || entry.alias?.includes(commandName)
      );
      if (matchedCmd) await runCommand(matchedCmd);
    }

    if (msg?.message?.stickerMessage) {
      try {
        const stickCmds = await get_stick_cmd();
        const stickMatch = stickCmds.find(
          (entry) =>
            entry.stick_hash ===
            (
              msg.message?.stickerMessage?.fileSha256 as Buffer | null | undefined
            )?.toString('base64')
        );
        if (stickMatch) {
          const stickCmd = evt.cmd.find(
            (entry) =>
              entry.nom_cmd === stickMatch.no_cmd ||
              entry.alias?.includes(stickMatch.no_cmd)
          );
          if (stickCmd) await runCommand(stickCmd, true);
        }
      } catch (err) {
        logger.error({ err }, 'Erreur sticker command');
      }
    }

    if (!shouldRunHandlersInRestrictedGroup(chatJid, senderJid, isStaff, config)) {
      return;
    }

    rankAndLevelUp(sock, chatJid, ctx.messageText, senderJid, msg.pushName);
    presence(sock, chatJid);
    lecture_status(sock, msg, chatJid);
    like_status(sock, msg, chatJid, botJid, senderJid);
    dl_status(sock, chatJid, msg, botJid);
    antidelete(sock, msg, senderJid, contentType as string, getMessage, chatJid, botJid);
    antimention(sock, chatJid, msg, isGroup, isAdmin, ctx.owerlap.verif_Bot_Admin, senderJid);
    antitag(sock, msg, chatJid, contentType as string, isGroup, ctx.owerlap.verif_Bot_Admin, isAdmin, senderJid);
    mention(sock, chatJid, msg, contentType as string, isGroup, botJid, repondre, resolvedMentions);
    antilink(sock, chatJid, msg, ctx.messageText, isGroup, isAdmin, ctx.owerlap.verif_Bot_Admin, senderJid);
    antibot(sock, chatJid, msg, isGroup, isAdmin, ctx.owerlap.verif_Bot_Admin, senderJid);
    antispam(sock, chatJid, msg, senderJid, isGroup, isAdmin, ctx.owerlap.verif_Bot_Admin);
    autoread_msg(sock, msg.key);
    autoreact_msg(sock, msg, chatJid);
  } catch (err) {
    logger.error({ err }, 'Erreur(message.upsert)');
  }
}

export { message_upsert };