import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type AntilinkRow = Model & {
  id: string;
  mode: string;
  type: 'supp' | 'warn' | 'kick';
};

export type AntilinkWarningsRow = Model & {
  id: number;
  groupId: string;
  userId: string;
  count: number;
};

const Antilink = sequelize.define<AntilinkRow>("Antilink", {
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
  tableName: "antilink",
  timestamps: false
});
const Antilink_warnings = sequelize.define<AntilinkWarningsRow>("Antilink_warnings", {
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
  tableName: "antilink_warnings",
  timestamps: false
});
export {
  Antilink,
  Antilink_warnings,
};