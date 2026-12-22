import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type SudoRow = Model & {
  id: string;
};

const Sudo = sequelize.define<SudoRow>("Sudo", {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  }
}, {
  tableName: "sudo",
  timestamps: false
});
export {
  Sudo,
};