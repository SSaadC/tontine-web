const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Membership = sequelize.define('Membership', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  turnOrder: { type: DataTypes.INTEGER, allowNull: true }, // Attribué au lancement (1, 2, 3...)
  role: {
    type: DataTypes.ENUM('ADMIN', 'MEMBER'),
    defaultValue: 'MEMBER',
  },
});

module.exports = Membership;