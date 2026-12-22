import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type WACONFRow = Model & {
  id: string;
  presence: string;
  lecture_status: string;
  like_status: string;
  dl_status: string;
  antivv: string;
  antidelete: string;
  mention: string;
};

export type WACONF2Row = Model & {
  id: string;
  autoreact_msg: string;
  anticall: string;
  autoread_msg: string;
};

const WA_CONF = sequelize.define<WACONFRow>("WA_CONF", {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  presence: {
    type: DataTypes.STRING,
    defaultValue: "rien"
  },
  lecture_status: {
    type: DataTypes.STRING,
    defaultValue: "non"
  },
  like_status: {
    type: DataTypes.STRING,
    defaultValue: "non"
  },
  dl_status: {
    type: DataTypes.STRING,
    defaultValue: "non"
  },
  antivv: {
    type: DataTypes.STRING,
    defaultValue: "non"
  },
  antidelete: {
    type: DataTypes.STRING,
    defaultValue: "non"
  },
  mention: {
    type: DataTypes.STRING,
    defaultValue: "1"
  }
}, {
  tableName: "wa_conf",
  timestamps: false
});
const WA_CONF2 = sequelize.define<WACONF2Row>("WA_CONF2", {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  autoreact_msg: {
    type: DataTypes.STRING,
    defaultValue: "non"
  },
  anticall: {
    type: DataTypes.STRING,
    defaultValue: "non"
  },
  autoread_msg: {
    type: DataTypes.STRING,
    defaultValue: "non"
  }
}, {
  tableName: "wa_conf2",
  timestamps: false
});
export {
  WA_CONF,
  WA_CONF2,
};
