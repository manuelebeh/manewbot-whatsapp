import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type GroupSettingsRow = Model & {
  id: string;
  welcome: string;
  goodbye: string;
  antipromote: string;
  antidemote: string;
};

export type Events2Row = Model & {
  id: string;
  welcome_msg: string | null;
  goodbye_msg: string | null;
  promoteAlert: string;
  demoteAlert: string;
};

const GroupSettings = sequelize.define<GroupSettingsRow>("GroupSettings", {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  welcome: {
    type: DataTypes.STRING,
    defaultValue: "non"
  },
  goodbye: {
    type: DataTypes.STRING,
    defaultValue: "non"
  },
  antipromote: {
    type: DataTypes.STRING,
    defaultValue: "non"
  },
  antidemote: {
    type: DataTypes.STRING,
    defaultValue: "non"
  }
}, {
  tableName: "group_settings",
  timestamps: false
});
const Events2 = sequelize.define<Events2Row>("Events2", {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  welcome_msg: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  goodbye_msg: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  promoteAlert: {
    type: DataTypes.TEXT,
    defaultValue: "non"
  },
  demoteAlert: {
    type: DataTypes.TEXT,
    defaultValue: "non"
  }
}, {
  tableName: "events2",
  timestamps: false
});
export {
  GroupSettings,
  Events2,
};