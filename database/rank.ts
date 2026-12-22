import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type RanksRow = Model & {
  id: string;
  name: string;
  level: number;
  exp: number;
  messages: number;
};

export type LevelupRow = Model & {
  id: number;
  levelup: string;
};

const Ranks = sequelize.define<RanksRow>("Ranks", {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  exp: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  messages: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: "ranks",
  timestamps: false
});
const Levelup = sequelize.define<LevelupRow>("Levelup", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  levelup: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: "non"
  }
}, {
  tableName: "levelup",
  timestamps: false
});
export {
  Ranks,
  Levelup,
};