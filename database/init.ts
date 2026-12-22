import { child as createChild } from '../lib/logger.ts';
import { DataTypes } from 'sequelize';
import sequelize from './sequelize.ts';

import { Bans, OnlyAdmins } from './ban.ts';
import { Antilink, Antilink_warnings } from './antilink.ts';
import { Antitag, Antitag_warnings } from './antitag.ts';
import { Antispam, AntispamWarnings } from './antispam.ts';
import { Antibot, AntibotWarnings } from './antibot.ts';
import { Antimention, Antimention_warnings } from './antimention.ts';
import { GroupSettings, Events2 } from './events.ts';
import { Warn, WarnConfig } from './warn.ts';
import { Ranks, Levelup } from './rank.ts';
import { Sudo } from './sudo.ts';
import { Connect } from './connect.ts';
import { BotCmd } from './public_private_cmd.ts';
import { StickCmds } from './stick_cmd.ts';
import { WA_CONF, WA_CONF2 } from './wa_conf.ts';
import { Mention } from './mention.ts';

const logger = createChild('init');

const MODELS = [
  Bans,
  OnlyAdmins,
  Antilink,
  Antilink_warnings,
  Antitag,
  Antitag_warnings,
  Antispam,
  AntispamWarnings,
  Antibot,
  AntibotWarnings,
  Antimention,
  Antimention_warnings,
  GroupSettings,
  Events2,
  Warn,
  WarnConfig,
  Ranks,
  Levelup,
  Sudo,
  Connect,
  BotCmd,
  StickCmds,
  Mention,
  WA_CONF,
  WA_CONF2,
];

async function runMigrations() {
  const queryInterface = sequelize.getQueryInterface();

  try {
    const mentionTable = await queryInterface.describeTable('mention');
    if (!mentionTable.type) {
      await queryInterface.addColumn('mention', 'type', {
        type: DataTypes.STRING,
        defaultValue: 'texte',
      });
    }
  } catch {
    // Table may not exist yet on first run.
  }
}

async function initDatabase() {
  for (const model of MODELS) {
    await model.sync();
  }
  await runMigrations();
}

const ready = initDatabase().catch((err) => {
  logger.error({ err: err }, 'Erreur initialisation base de données');
});

export { initDatabase, ready };
