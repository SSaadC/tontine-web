const WebSocket = require('ws');

let wss = null;

function initWebSocket(server) {
  wss = new WebSocket.Server({ server });

  wss.on('connection', (ws) => {
    ws.on('message', (message) => {
      try {
        const parsed = JSON.parse(message);
        if (parsed.type === 'JOIN_TONTINE') {
          ws.tontineId = String(parsed.tontineId);
        }
      } catch (err) {
        console.error('Message WS invalide:', err.message);
      }
    });
  });

  return wss;
}

function broadcastToTontine(tontineId, payload) {
  if (!wss) return;
  wss.clients.forEach((client) => {
    if (
      client.readyState === WebSocket.OPEN &&
      client.tontineId === String(tontineId)
    ) {
      client.send(JSON.stringify(payload));
    }
  });
}

module.exports = { initWebSocket, broadcastToTontine };