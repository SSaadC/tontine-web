const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Tontine = sequelize.define('Tontine', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  maxMembers: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 4 },
  inviteCode: { type: DataTypes.STRING(10), allowNull: false, unique: true },
  currentRound: { type: DataTypes.INTEGER, defaultValue: 0 }, // 0 = pas encore démarrée
  status: {
    type: DataTypes.ENUM('PENDING', 'ACTIVE', 'COMPLETED'),
    defaultValue: 'PENDING',
  },
});

module.exports = Tontine;