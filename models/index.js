const sequelize = require('../config/database');
const User = require('./User');
const Tontine = require('./Tontine');
const Membership = require('./Membership');
const Contribution = require('./Contribution');

// Relations User <-> Tontine via Membership
User.belongsToMany(Tontine, { through: Membership, foreignKey: 'userId' });
Tontine.belongsToMany(User, { through: Membership, foreignKey: 'tontineId' });

User.hasMany(Membership, { foreignKey: 'userId' });
Membership.belongsTo(User, { foreignKey: 'userId' });

Tontine.hasMany(Membership, { foreignKey: 'tontineId' });
Membership.belongsTo(Tontine, { foreignKey: 'tontineId' });

// Relations Contribution
Tontine.hasMany(Contribution, { foreignKey: 'tontineId' });
Contribution.belongsTo(Tontine, { foreignKey: 'tontineId' });

User.hasMany(Contribution, { foreignKey: 'userId' });
Contribution.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
  sequelize,
  User,
  Tontine,
  Membership,
  Contribution,
};