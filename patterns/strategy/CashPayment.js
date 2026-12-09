const { PaymentStrategy } = require('./PaymentStrategy');

class CashPayment extends PaymentStrategy {
  pay(amount, user) {
    return {
      method: 'CASH',
      reference: `CASH-${Date.now()}`,
      message: `${user.name} a réglé ${amount} MAD en espèces.`,
    };
  }
}

module.exports = CashPayment;