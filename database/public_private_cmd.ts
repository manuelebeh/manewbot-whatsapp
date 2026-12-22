import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type BotCmdRow = Model & {
  nom_cmd: string;
  type: string;
};

const BotCmd = sequelize.define<BotCmdRow>("BotCmd", {
  nom_cmd: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  type: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: "public_private_cmds",
  timestamps: false
});
async function set_cmd(cmdName: string, cmdType: 'private' | 'public' | string = "public") {
  if (!cmdName || !cmdType) {
    throw new Error("Données manquantes");
  }
  await BotCmd.upsert({
    nom_cmd: cmdName,
    type: cmdType
  });
}
async function del_cmd(cmdName: string, cmdType: 'private' | 'public' | string) {
  return await BotCmd.destroy({
    where: {
      nom_cmd: cmdName,
      type: cmdType
    }
  });
}
async function list_cmd(cmdType: 'private' | 'public') {
  return await BotCmd.findAll({
    where: {
      type: cmdType
    }
  });
}
async function get_cmd(cmdName: string, cmdType: 'private' | 'public' | string) {
  return await BotCmd.findOne({
    where: {
      nom_cmd: cmdName,
      type: cmdType
    }
  });
}
export {
  BotCmd,
  set_cmd,
  del_cmd,
  list_cmd,
  get_cmd,
};
