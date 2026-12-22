import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type AntitagRow = Model & {
  id: string;
  mode: string;
  type: 'supp' | 'warn' | 'kick';
};

export type AntitagWarningsRow = Model & {
  id: number;
  groupId: string;
  userId: string;
  count: number;
};

const Antitag = sequelize.define<AntitagRow>("Antitag", {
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
  tableName: "antitag",
  timestamps: false
});
const Antitag_warnings = sequelize.define<AntitagWarningsRow>("Antitag_warnings", {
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
  tableName: "antitag_warnings",
  timestamps: false
});
export {
  Antitag,
  Antitag_warnings,
};