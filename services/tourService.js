// services/tourService.js
const { Tontine, Membership, Contribution, User } = require('../models');
const eventBus = require('../patterns/observer/EventBus');

class TourService {
  // Lancer la tontine et attribuer les ordres de passage
  async startTontine(tontineId, userId) {
    const tontine = await Tontine.findByPk(tontineId, {
      include: [{ model: Membership, include: [User] }],
    });

    if (!tontine) throw new Error('Tontine introuvable.');
    if (tontine.status !== 'PENDING') throw new Error('La tontine a déjà démarré.');

    const adminMember = tontine.Memberships.find(
      (m) => m.userId === userId && m.role === 'ADMIN'
    );
    if (!adminMember) throw new Error('Seul l’administrateur peut lancer les tours.');
    if (tontine.Memberships.length < 2) {
      throw new Error('Il faut au moins 2 membres pour démarrer.');
    }

    // Mélange aléatoire des membres pour attribuer les tours
    const shuffled = [...tontine.Memberships].sort(() => Math.random() - 0.5);

    for (let i = 0; i < shuffled.length; i++) {
      shuffled[i].turnOrder = i + 1;
      await shuffled[i].save();
    }

    tontine.status = 'ACTIVE';
    tontine.currentRound = 1;
    await tontine.save();

    const firstBeneficiary = shuffled[0].User ? shuffled[0].User.name : 'Membre #1';

    eventBus.notify('TONTINE_STARTED', {
      tontineId: tontine.id,
      currentRound: 1,
      message: `La tontine a démarré ! Tour 1 — Bénéficiaire : ${firstBeneficiary}.`,
    });

    return tontine;
  }

  // Vérifier si le tour actuel est complet et avancer au tour suivant
  async checkAndAdvanceRound(tontineId) {
    const tontine = await Tontine.findByPk(tontineId, {
      include: [{ model: Membership, include: [User] }],
    });

    if (!tontine || tontine.status !== 'ACTIVE') return tontine;

    const totalMembers = tontine.Memberships.length;
    const paidCount = await Contribution.count({
      where: {
        tontineId: tontine.id,
        roundNumber: tontine.currentRound,
        status: 'PAID',
      },
    });

    // Si tout le monde a payé pour ce tour
    if (paidCount >= totalMembers) {
      if (tontine.currentRound >= totalMembers) {
        tontine.status = 'COMPLETED';
        await tontine.save();

        eventBus.notify('TONTINE_COMPLETED', {
          tontineId: tontine.id,
          message: `Tous les tours sont terminés ! La tontine "${tontine.name}" est clôturée.`,
        });
      } else {
        tontine.currentRound += 1;
        await tontine.save();

        const nextMember = tontine.Memberships.find(
          (m) => m.turnOrder === tontine.currentRound
        );
        const beneficiaryName =
          nextMember && nextMember.User ? nextMember.User.name : `Tour ${tontine.currentRound}`;

        eventBus.notify('ROUND_ADVANCED', {
          tontineId: tontine.id,
          currentRound: tontine.currentRound,
          message: `Tour ${tontine.currentRound} ouvert ! Nouveau bénéficiaire : ${beneficiaryName}.`,
        });
      }
    }

    return tontine;
  }
}

module.exports = new TourService();