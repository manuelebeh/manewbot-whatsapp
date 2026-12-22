import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type WarnRow = Model & {
  userId: string;
  count: number;
};

export type WarnConfigRow = Model & {
  id: number;
  limit: number;
};

const Warn = sequelize.define<WarnRow>("Warn", {
  userId: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  count: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false
  }
}, {
  tableName: "warn",
  timestamps: false
});
const WarnConfig = sequelize.define<WarnConfigRow>("WarnConfig", {
  limit: {
    type: DataTypes.INTEGER,
    defaultValue: 3,
    allowNull: false
  }
}, {
  tableName: "warn_config",
  timestamps: false
});
async function delWarn(userId: string) {
  return await Warn.destroy({
    where: {
      userId: userId
    }
  });
}
async function getLimit() {
  const configRow = await WarnConfig.findOne();
  if (configRow) {
    return configRow.limit;
  } else {
    return 3;
  }
}
async function setLimit(limit: number) {
  const configRow = await WarnConfig.findOne();
  if (configRow) {
    configRow.limit = limit;
    await configRow.save();
  } else {
    await WarnConfig.create({
      limit: limit
    });
  }
}
async function setWarn(userId: string) {
  const [warnRow, created] = await Warn.findOrCreate({
    where: {
      userId: userId
    },
    defaults: {
      count: 1
    }
  });
  if (!created) {
    warnRow.count += 1;
    await warnRow.save();
  }
  return warnRow;
}
export {
  Warn,
  WarnConfig,
  delWarn,
  setWarn,
  getLimit,
  setLimit,
};
