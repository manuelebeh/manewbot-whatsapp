import { child as createChild } from '../../../lib/logger.js';
import { registerCommand } from '../../../lib/commands.js';
import { Bans, OnlyAdmins } from '../../../database/ban.js';
import { requireOwner, ownerReply } from '../../../lib/require-owner.js';
import { resolveTarget } from './resolve-target.js';

const logger = createChild('owner/ban/bangroup');

const OWNER_DENIED = "Vous n'avez pas le droit d'exécuter cette commande.";

registerCommand(
  {
    nom_cmd: 'bangroup',
    classe: 'Owner',
    react: '🚫',
    desc: 'Bannir un groupe des commandes du bot',
  },
  async (chatJid, sock, ctx) => {
    const { repondre, verif_Groupe, ms } = ctx;
    try {
      if (!requireOwner(ctx, () => ownerReply(sock, chatJid, ms, OWNER_DENIED))) return;
      if (!verif_Groupe) {
        return repondre('Cette commande fonctionne uniquement dans les groupes.');
      }

      const [row] = await Bans.findOrCreate({
        where: { id: chatJid },
        defaults: { id: chatJid, type: 'group' },
      });
      if (!row._options.isNewRecord) {
        return repondre('Ce groupe est déjà banni !');
      }
      return repondre('Groupe banni avec succès.');
    } catch (err) {
      logger.error({ err }, "Erreur lors de l'exécution de la commande bangroup");
      return repondre("Une erreur s'est produite.");
    }
  }
);
