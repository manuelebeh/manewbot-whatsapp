import { Antilink } from '../../database/antilink.ts';
import { Antitag } from '../../database/antitag.ts';
import { Antispam } from '../../database/antispam.ts';
import { Antibot } from '../../database/antibot.ts';
import { Antimention } from '../../database/antimention.ts';
import { registerAntimoduleConfig } from '../../lib/antimodule-config.ts';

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
