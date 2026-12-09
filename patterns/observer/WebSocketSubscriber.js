const { broadcastToTontine } = require('../../websocket/wsServer');

class WebSocketSubscriber {
  update(event, data) {
    if (data && data.tontineId) {
      broadcastToTontine(data.tontineId, {
        event,
        ...data,
        timestamp: new Date().toLocaleTimeString(),
      });
    }
  }
}

module.exports = WebSocketSubscriber;