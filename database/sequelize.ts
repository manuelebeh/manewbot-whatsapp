import { child as createChild } from '../lib/logger.ts';
import fs from 'fs';
import { Sequelize } from 'sequelize';
import config from '../set.ts';

const logger = createChild('sequelize');

const db = config.DATABASE;

function buildPostgresSslOptions() {
  const ssl: { require: boolean; ca?: string; rejectUnauthorized?: boolean } = { require: true };

  if (process.env.DATABASE_SSL_CA) {
    try {
      ssl.ca = fs.readFileSync(process.env.DATABASE_SSL_CA, 'utf8');
      ssl.rejectUnauthorized = true;
    } catch (err) {
      logger.warn({ err: err }, 'DATABASE_SSL_CA illisible');
      ssl.rejectUnauthorized = process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false';
    }
  } else {
    ssl.rejectUnauthorized = process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false';
  }

  return ssl;
}

const sequelize = db
  ? new Sequelize(db, {
      dialect: 'postgres',
      ssl: true,
      protocol: 'postgres',
      dialectOptions: {
        native: true,
        ssl: buildPostgresSslOptions(),
      },
      logging: false,
    })
  : new Sequelize({
      dialect: 'sqlite',
      // Docker pointe vers un dossier monté : un volume ne peut pas cibler un fichier.
      storage: process.env.SQLITE_PATH || './database.db',
      logging: false,
    });

export default sequelize;
