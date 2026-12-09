// server.js
const http = require('http');
require('dotenv').config();

const app = require('./app');
const { sequelize } = require('./models');
const { initWebSocket } = require('./websocket/wsServer');

const PORT = process.env.PORT || 3000;
const server = http.createServer(app);

// Initialisation du serveur WebSocket sur le même serveur HTTP
initWebSocket(server);

sequelize
  .sync({ alter: true })
  .then(() => {
    console.log('✅ Base de données MySQL synchronisée avec Sequelize.');
    server.listen(PORT, () => {
      console.log(`🚀 Serveur TontineWeb lancé sur http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Erreur de connexion MySQL :', err);
  });