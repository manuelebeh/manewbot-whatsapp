import { child as createChild } from '../../../lib/logger.ts';
import { registerCommand } from '../../../lib/commands.ts';
import { Bans, OnlyAdmins } from '../../../database/ban.ts';
import { requireOwner, ownerReply } from '../../../lib/require-owner.ts';
import { resolveTarget } from './resolve-target.ts';

const logger = createChild('owner/ban/deban');

const OWNER_DENIED = "Vous n'avez pas le droit d'exécuter cette commande.";

registerCommand(
  {
    nom_cmd: 'deban',
    classe: 'Owner',
    react: '🚫',
    desc: 'Débannir un utilisateur des commandes du bot',
  },
  async (chatJid, sock, ctx) => {
    const { repondre, ms, getJid } = ctx;
    try {
      if (!requireOwner(ctx, () => ownerReply(sock, chatJid, ms, OWNER_DENIED))) return;

      const targetJid = await resolveTarget(ctx, sock, chatJid);
      if (!targetJid) {
        return repondre('Mentionnez un utilisateur valide à débannir.');
      }

      const deletedCount = await Bans.destroy({ where: { id: targetJid, type: 'user' } });
      if (deletedCount === 0) {
        return repondre("Cet utilisateur n'est pas banni.");
      }

      return ownerReply(
        sock,
        chatJid,
        ms,
        'Utilisateur @' + targetJid.split('@')[0] + ' débanni avec succès.',
        { mentions: [targetJid] }
      );
    } catch (err) {
      logger.error({ err }, "Erreur lors de l'exécution de la commande debannir");
      return repondre("Une erreur s'est produite.");
    }
  }
);
