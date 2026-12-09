// services/contributionService.js
const { Tontine, Membership, Contribution, User } = require('../models');
const { PaymentContext } = require('../patterns/strategy/PaymentStrategy');
const CashPayment = require('../patterns/strategy/CashPayment');
const CardPayment = require('../patterns/strategy/CardPayment');
const BitcoinPayment = require('../patterns/strategy/BitcoinPayment');
const eventBus = require('../patterns/observer/EventBus');
const tourService = require('./tourService');

class ContributionService {
  getStrategyInstance(method) {
    switch (method) {
      case 'CARD':
        return new CardPayment();
      case 'BITCOIN':
        return new BitcoinPayment();
      case 'CASH':
      default:
        return new CashPayment();
    }
  }

  async payContribution({ tontineId, userId, paymentMethod }) {
    const tontine = await Tontine.findByPk(tontineId);
    if (!tontine) throw new Error('Tontine introuvable.');
    if (tontine.status !== 'ACTIVE') {
      throw new Error('Les cotisations ne sont ouvertes que lorsque la tontine est ACTIVE.');
    }

    const membership = await Membership.findOne({ where: { tontineId, userId } });
    if (!membership) throw new Error('Vous n’êtes pas membre de cette tontine.');

    const existing = await Contribution.findOne({
      where: {
        tontineId,
        userId,
        roundNumber: tontine.currentRound,
      },
    });
    if (existing) {
      throw new Error('Vous avez déjà payé votre cotisation pour ce tour.');
    }

    const user = await User.findByPk(userId);

    // Exécution du Pattern Strategy
    const strategy = this.getStrategyInstance(paymentMethod);
    const paymentContext = new PaymentContext(strategy);
    const paymentResult = paymentContext.executePayment(tontine.amount, user);

    // Enregistrement en base
    const contribution = await Contribution.create({
      tontineId,
      userId,
      roundNumber: tontine.currentRound,
      amount: tontine.amount,
      paymentMethod: paymentResult.method,
      transactionRef: paymentResult.reference,
      status: 'PAID',
    });

    // Notification via le Pattern Observer (Audit + WebSocket temps réel)
    eventBus.notify('CONTRIBUTION_PAID', {
      tontineId: tontine.id,
      userId: user.id,
      userName: user.name,
      roundNumber: tontine.currentRound,
      amount: tontine.amount,
      paymentMethod: paymentResult.method,
      reference: paymentResult.reference,
      message: paymentResult.message,
    });

    // Vérifier si tout le monde a payé pour passer au tour suivant
    await tourService.checkAndAdvanceRound(tontine.id);

    return { contribution, paymentResult };
  }
}

module.exports = new ContributionService();