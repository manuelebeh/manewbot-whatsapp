import { child as createChild } from '../../../lib/logger.ts';
import { registerCommand } from '../../../lib/commands.ts';
import { Bans, OnlyAdmins } from '../../../database/ban.ts';
import { requireOwner, ownerReply } from '../../../lib/require-owner.ts';
import { resolveTarget } from './resolve-target.ts';

const logger = createChild('owner/ban/debangroup');

const OWNER_DENIED = "Vous n'avez pas le droit d'exécuter cette commande.";

registerCommand(
  {
    nom_cmd: 'debangroup',
    classe: 'Owner',
    react: '🚫',
    desc: 'Débannir un groupe des commandes du bot',
  },
  async (chatJid, sock, ctx) => {
    const { repondre, verif_Groupe, ms } = ctx;
    try {
      if (!requireOwner(ctx, () => ownerReply(sock, chatJid, ms, OWNER_DENIED))) return;
      if (!verif_Groupe) {
        return repondre('Cette commande fonctionne uniquement dans les groupes.');
      }

      const deletedCount = await Bans.destroy({ where: { id: chatJid, type: 'group' } });
      if (deletedCount === 0) {
        return repondre("Ce groupe n'est pas banni.");
      }
      return repondre('Groupe débanni avec succès.');
    } catch (err) {
      logger.error({ err }, "Erreur lors de l'exécution de la commande debangroup");
      return repondre("Une erreur s'est produite.");
    }
  }
);
