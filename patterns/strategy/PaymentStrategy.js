class PaymentStrategy {
  pay(amount, user) {
    throw new Error('La méthode pay() doit être implémentée');
  }
}

class PaymentContext {
  constructor(strategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  executePayment(amount, user) {
    return this.strategy.pay(amount, user);
  }
}

module.exports = { PaymentStrategy, PaymentContext };