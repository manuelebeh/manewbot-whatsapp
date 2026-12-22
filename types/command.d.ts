/** Types partagés entre le routeur de messages, les droits d'accès et les commandes. */
import type { GroupMetadata, GroupParticipant, WAMessage, WASocket, proto } from '@whiskeysockets/baileys';

export type Config = typeof import('../set.js').default;

/** Socket Baileys, avec les helpers ajoutés dans bot.js. */
export type BotSocket = WASocket & {
  dl_save_media_ms?: (...args: any[]) => Promise<any>;
  recup_msg?: (...args: any[]) => Promise<any>;
};

/** Participant de groupe, avec `jid` recopié depuis `phoneNumber`. */
export type Participant = GroupParticipant & { jid?: string };

export type Reply = (text: string, targetJid?: string) => Promise<unknown>;

/** Troisième argument de chaque commande (`owerlap`). */
export interface CommandContext {
  verif_Groupe: boolean;
  mbre_membre: Participant[];
  /** Absent si le participant n'a pas pu être résolu. */
  membre_Groupe: string | null | undefined;
  /** Admin du groupe, owner ou sudo. */
  verif_Admin: boolean;
  infos_Groupe: Partial<GroupMetadata>;
  nom_Groupe: string;
  auteur_Message: string | null | undefined;
  nom_Auteur_Message: string | null | undefined;
  mtype: string;
  id_Bot: string;
  isOwner: boolean;
  isSudo: boolean;
  isStaff: boolean;
  ownerJid: string;
  sudoJids: string[];
  privilegedJids: string[];
  id_Bot_N: string;
  verif_Bot_Admin: boolean;
  prefixe: string;
  arg: string[];
  repondre: Reply;
  groupe_Admin: () => (string | undefined)[];
  msg_Repondu: proto.IMessage | null | undefined;
  auteur_Msg_Repondu: string | null | undefined;
  ms: WAMessage;
  ms_org: string;
  texte: string;
  getJid: typeof import('../events/message_upsert_events/cache_jid.js').getJid;
  quote: proto.IContextInfo | null | undefined;
}

export type CommandHandler = (
  chatJid: string,
  sock: BotSocket,
  context: CommandContext
) => unknown;

export interface CommandMeta {
  nom_cmd: string;
  classe?: string;
  react?: string;
  desc?: string;
  alias?: string[];
}

export type Command = Required<CommandMeta> & { fonction: CommandHandler };
