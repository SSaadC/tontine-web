class AuditSubscriber {
  update(event, data) {
    const timestamp = new Date().toISOString();
    console.log(`[AUDIT ${timestamp}] Event: ${event} | Détails:`, JSON.stringify(data));
  }
}

module.exports = AuditSubscriber;