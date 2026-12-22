import { child as createChild } from '../../lib/logger.ts';
import { registerCommand } from '../../lib/commands.ts';
import { WA_CONF } from '../../database/wa_conf.ts';

type PrivacyOptions = {
  type: string;
  bot: BotSocket;
  repondre: Reply;
  arg: string[];
  isOwner: boolean;
  updateFunction: (value: any) => Promise<unknown>;
  label: string;
};
import type { BotSocket, Reply } from '../../types/command.ts';

const logger = createChild('privacy/deps');

const privacyValues = {
  lastseen: [{
    key: "all",
    desc: "Tout le monde"
  }, {
    key: "contacts",
    desc: "Seulement vos contacts"
  }, {
    key: "contact_blacklist",
    desc: "Tous sauf certains"
  }, {
    key: "none",
    desc: "Personne"
  }],
  online: [{
    key: "all",
    desc: "Visible pour tout le monde"
  }, {
    key: "match_last_seen",
    desc: "Même que votre visibilité de dernière vue"
  }],
  profile: [{
    key: "all",
    desc: "Tout le monde"
  }, {
    key: "contacts",
    desc: "Seulement vos contacts"
  }, {
    key: "contact_blacklist",
    desc: "Tous sauf certains"
  }, {
    key: "none",
    desc: "Personne"
  }],
  status: [{
    key: "all",
    desc: "Tout le monde"
  }, {
    key: "contacts",
    desc: "Seulement vos contacts"
  }, {
    key: "contact_blacklist",
    desc: "Tous sauf certains"
  }, {
    key: "none",
    desc: "Personne"
  }],
  read: [{
    key: "all",
    desc: "Activé (vous voyez qui a lu, et eux aussi)"
  }, {
    key: "none",
    desc: "Désactivé (vous ne verrez rien, eux non plus)"
  }],
  groupadd: [{
    key: "all",
    desc: "Tout le monde peut vous ajouter"
  }, {
    key: "contacts",
    desc: "Seuls vos contacts peuvent vous ajouter"
  }, {
    key: "contact_blacklist",
    desc: "Tous sauf certains"
  }, {
    key: "none",
    desc: "Personne ne peut vous ajouter"
  }]
};
async function handlePrivacyCommand({
  type,
  bot,
  repondre,
  arg,
  isOwner,
  updateFunction,
  label
}: PrivacyOptions) {
  if (!isOwner) {
    return repondre("Vous n'avez pas le droit d'exécuter cette commande.");
  }
  const options = (privacyValues as Record<string, any>)[type];
  let choice = arg[0];
  if (!choice || !isNaN(choice as unknown as number) && !options[Number(choice) - 1]) {
    const lines = ["🔐 *Options pour " + label + "* :"];
    options.forEach((opt: any, index: number) => {
      lines.push("*" + (index + 1) + ".* " + opt.key + " - _" + opt.desc + "_");
    });
    lines.push("\n*Exemple :* " + type + " 1");
    return repondre(lines.join("\n"));
  }
  let selectedKey;
  if (!isNaN(choice as unknown as number)) {
    const index = Number(choice) - 1;
    selectedKey = options[index]?.key;
  } else {
    selectedKey = options.find((opt: any) => opt.key === choice)?.key;
  }
  if (!selectedKey) {
    return repondre("Option invalide. Veuillez choisir un numéro ou une valeur valide.");
  }
  try {
    await updateFunction(selectedKey);
    return repondre("✅ Confidentialité *" + label + "* mise à jour en *" + selectedKey + "*");
  } catch (err) {
    logger.error({ err }, 'Traitement en échec');
    return repondre("Erreur lors de la mise à jour de *" + label + "*");
  }
}

export {
  registerCommand,
  WA_CONF,
  privacyValues,
  handlePrivacyCommand,
};
