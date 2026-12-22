import {
  DataTypes,
} from 'sequelize';
import sequelize from './sequelize.js';
const Sudo = sequelize.define("Sudo", {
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