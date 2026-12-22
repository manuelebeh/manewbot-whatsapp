import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.ts';
import type { Model } from 'sequelize';

export type MentionRow = Model & {
  id: number;
  mode: string;
  url: string;
  text: string;
  type: string;
};

const Mention = sequelize.define<MentionRow>("Mention", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    defaultValue: 1
  },
  mode: {
    type: DataTypes.STRING,
    defaultValue: "non"
  },
  url: {
    type: DataTypes.TEXT,
    defaultValue: "url"
  },
  text: {
    type: DataTypes.TEXT,
    defaultValue: "text"
  },
  type: {
    type: DataTypes.STRING,
    defaultValue: "texte"
  }
}, {
  tableName: "mention",
  timestamps: false
});
async function setMention({
  url = "url",
  text = "text",
  mode = "non",
  type = "texte"
}) {
  await Mention.upsert({
    id: 1,
    url: url,
    text: text,
    mode: mode,
    type: type
  });
}
async function delMention() {
  const row = await Mention.findOne({
    where: {
      id: 1
    }
  });
  if (row) {
    row.mode = "non";
    await row.save();
  }
}
async function getMention() {
  return await Mention.findOne({
    where: {
      id: 1
    }
  });
}
export {
  Mention,
  setMention,
  delMention,
  getMention,
};
