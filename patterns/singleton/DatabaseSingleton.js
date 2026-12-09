// patterns/singleton/DatabaseSingleton.js
const { Sequelize } = require('sequelize');
require('dotenv').config();

class DatabaseSingleton {
  constructor() {
    if (!DatabaseSingleton.instance) {
      this.sequelize = new Sequelize(
        process.env.DB_NAME,
        process.env.DB_USER,
        process.env.DB_PASSWORD,
        {
          host: process.env.DB_HOST || 'localhost',
          dialect: 'mysql',
          logging: false,
          dialectOptions: {
            allowPublicKeyRetrieval: true,
          },
        }
      );
      DatabaseSingleton.instance = this;
    }
    return DatabaseSingleton.instance;
  }

  getConnection() {
    return this.sequelize;
  }
}

const instance = new DatabaseSingleton();
Object.freeze(instance);

module.exports = instance;