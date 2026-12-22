import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type AntibotRow = Model & {
  id: string;
  mode: string;
  type: 'supp' | 'warn' | 'kick';
};

export type AntibotWarningsRow = Model & {
  id: number;
  groupId: string;
  userId: string;
  count: number;
};

const Antibot = sequelize.define<AntibotRow>("Antibot", {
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
  tableName: "antibot",
  timestamps: false
});
const AntibotWarnings = sequelize.define<AntibotWarningsRow>("AntibotWarnings", {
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
  tableName: "antibot_warnings",
  timestamps: false
});
export {
  Antibot,
  AntibotWarnings,
};