import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type AntispamRow = Model & {
  id: string;
  mode: string;
  type: 'supp' | 'warn' | 'kick';
};

export type AntispamWarningsRow = Model & {
  id: number;
  groupId: string;
  userId: string;
  count: number;
};

const Antispam = sequelize.define<AntispamRow>("Antispam", {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  mode: {
    type: DataTypes.STRING,
    defaultValue: "non"
  },
  type: {
    type: DataTypes.ENUM("supp", "warn", "kick"),
    defaultValue: "supp"
  }
}, {
  tableName: "antispam",
  timestamps: false
});
const AntispamWarnings = sequelize.define<AntispamWarningsRow>("AntispamWarnings", {
  groupId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  count: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  }
}, {
  tableName: "antispam_warnings",
  timestamps: false
});
export {
  Antispam,
  AntispamWarnings,
};