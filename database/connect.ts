import { child as createChild } from '../lib/logger.ts';
import { DataTypes } from 'sequelize';
import sequelize from './sequelize.ts';
import { localAuthExists } from './session.ts';
import type { Model } from 'sequelize';

export type ConnectRow = Model & {
  numero: string;
  session_id: string | null;
};


const logger = createChild('connect');

const Connect = sequelize.define<ConnectRow>(
  'Connect',
  {
    numero: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    session_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: 'connects',
    timestamps: false,
  }
);


async function saveSecondSession(numero: string) {
  if (!localAuthExists(numero)) {
    logger.error('Aucune session locale dans auth/' +
        numero +
        '/. Appairez d\'abord ce compte.');
    return false;
  }

  try {
    await Connect.findOrCreate({
      where: { numero },
      defaults: { numero, session_id: null },
    });
    logger.info('Session secondaire enregistrée : ' + numero);
    return true;
  } catch (error) {
    logger.error({ err: error }, 'Erreur enregistrement session');
    return false;
  }
}

async function getSecondSession(numero: string) {
  const row = await Connect.findByPk(numero);
  if (!row) return null;
  if (!localAuthExists(numero)) return null;
  return { numero: row.numero };
}

async function getSecondAllSessions() {
  const rows = await Connect.findAll({ attributes: ['numero'] });
  return rows.map((row) => ({ numero: row.numero }));
}

async function deleteSecondSession(numero: string) {
  return await Connect.destroy({ where: { numero } });
}

export {
  Connect,
  saveSecondSession,
  getSecondSession,
  getSecondAllSessions,
  deleteSecondSession,
};
