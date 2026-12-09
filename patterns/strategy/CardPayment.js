const { PaymentStrategy } = require('./PaymentStrategy');

class CardPayment extends PaymentStrategy {
  pay(amount, user) {
    return {
      method: 'CARD',
      reference: `CARD-${Math.floor(100000 + Math.random() * 900000)}`,
      message: `Paiement par carte de ${amount} MAD validé pour ${user.name}.`,
    };
  }
}

module.exports = CardPayment;