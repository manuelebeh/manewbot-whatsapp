import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type BansRow = Model & {
  id: string;
  type: 'user' | 'group';
};

export type OnlyAdminsRow = Model & {
  id: string;
};

const Bans = sequelize.define<BansRow>("Bans", {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  type: {
    type: DataTypes.ENUM("user", "group"),
    allowNull: false
  }
}, {
  tableName: "bans",
  timestamps: false
});
const OnlyAdmins = sequelize.define<OnlyAdminsRow>("OnlyAdmins", {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  }
}, {
  tableName: "onlyadmins",
  timestamps: false
});
export {
  Bans,
  OnlyAdmins,
};