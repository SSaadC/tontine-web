class EventBus {
  constructor() {
    this.subscribers = [];
  }

  subscribe(observer) {
    this.subscribers.push(observer);
  }

  unsubscribe(observer) {
    this.subscribers = this.subscribers.filter((sub) => sub !== observer);
  }

  notify(event, data) {
    this.subscribers.forEach((observer) => observer.update(event, data));
  }
}

module.exports = new EventBus();