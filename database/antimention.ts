import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type AntimentionRow = Model & {
  id: string;
  mode: string;
  type: 'supp' | 'warn' | 'kick';
};

export type AntimentionWarningsRow = Model & {
  id: number;
  groupId: string;
  userId: string;
  count: number;
};

const Antimention = sequelize.define<AntimentionRow>("Antimention", {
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
  tableName: "antimention",
  timestamps: false
});
const Antimention_warnings = sequelize.define<AntimentionWarningsRow>("Antimention_warnings", {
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
  tableName: "antimention_warnings",
  timestamps: false
});
export {
  Antimention,
  Antimention_warnings,
};