// config/database.js
const dbSingleton = require('../patterns/singleton/DatabaseSingleton');
module.exports = dbSingleton.getConnection();