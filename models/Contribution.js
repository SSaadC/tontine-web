// models/Contribution.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Contribution = sequelize.define('Contribution', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  roundNumber: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  paymentMethod: {
    type: DataTypes.ENUM('CASH', 'CARD', 'BITCOIN'),
    defaultValue: 'CASH',
  },
  transactionRef: { type: DataTypes.STRING(60), allowNull: true },
  status: {
    type: DataTypes.ENUM('PAID'),
    defaultValue: 'PAID',
  },
});

module.exports = Contribution;