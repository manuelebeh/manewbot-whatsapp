import { Antilink } from '../../database/antilink.js';
import { Antitag } from '../../database/antitag.js';
import { Antispam } from '../../database/antispam.js';
import { Antibot } from '../../database/antibot.js';
import { Antimention } from '../../database/antimention.js';
import { registerAntimoduleConfig } from '../../lib/antimodule-config.js';

[
  { nom_cmd: 'antilink', label: "L'Antilink", Model: Antilink },
  { nom_cmd: 'antitag', label: "L'Antitag", Model: Antitag },
  { nom_cmd: 'antispam', label: "L'Antispam", Model: Antispam },
  { nom_cmd: 'antibot', label: "L'Antibot", Model: Antibot },
  {
    nom_cmd: 'antimentiongc',
    label: "L'antimention",
    react: '📢',
    Model: Antimention,
  },
].forEach((spec) => registerAntimoduleConfig(spec));
