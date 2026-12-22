import { child as createChild } from '../lib/logger.js';
import { DataTypes } from 'sequelize';
import sequelize from './sequelize.js';

import { Bans, OnlyAdmins } from './ban.js';
import { Antilink, Antilink_warnings } from './antilink.js';
import { Antitag, Antitag_warnings } from './antitag.js';
import { Antispam, AntispamWarnings } from './antispam.js';
import { Antibot, AntibotWarnings } from './antibot.js';
import { Antimention, Antimention_warnings } from './antimention.js';
import { GroupSettings, Events2 } from './events.js';
import { Warn, WarnConfig } from './warn.js';
import { Ranks, Levelup } from './rank.js';
import { Sudo } from './sudo.js';
import { Connect } from './connect.js';
import { BotCmd } from './public_private_cmd.js';
import { StickCmds } from './stick_cmd.js';
import { WA_CONF, WA_CONF2 } from './wa_conf.js';
import { Mention } from './mention.js';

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
