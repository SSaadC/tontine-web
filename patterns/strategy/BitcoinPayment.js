const { PaymentStrategy } = require('./PaymentStrategy');

class BitcoinPayment extends PaymentStrategy {
  pay(amount, user) {
    return {
      method: 'BITCOIN',
      reference: `BTC-${Date.now().toString(16).toUpperCase()}`,
      message: `Transaction Bitcoin équivalente à ${amount} MAD confirmée pour ${user.name}.`,
    };
  }
}

module.exports = BitcoinPayment;