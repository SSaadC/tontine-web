const crypto = require('crypto');
const { Tontine, Membership, User, Contribution } = require('../models');

exports.getUserTontines = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const memberships = await Membership.findAll({
      where: { userId },
      include: [{ model: Tontine }],
    });

    const tontines = memberships.map((m) => ({
      ...m.Tontine.toJSON(),
      role: m.role,
      turnOrder: m.turnOrder,
    }));

    return res.json({ tontines });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.createTontine = async (req, res) => {
  try {
    const { name, amount, maxMembers } = req.body;
    const userId = req.session.user.id;

    if (!name || !amount) {
      return res.status(400).json({ error: 'Nom et montant requis.' });
    }

    const inviteCode = crypto.randomBytes(3).toString('hex').toUpperCase();

    const tontine = await Tontine.create({
      name,
      amount: parseFloat(amount),
      maxMembers: parseInt(maxMembers, 10) || 4,
      inviteCode,
    });

    await Membership.create({
      userId,
      tontineId: tontine.id,
      role: 'ADMIN',
    });

    return res.status(201).json({ message: 'Tontine créée', tontine });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.joinTontine = async (req, res) => {
  try {
    const { inviteCode } = req.body;
    const userId = req.session.user.id;

    const tontine = await Tontine.findOne({
      where: { inviteCode: inviteCode.trim().toUpperCase() },
      include: [Membership],
    });

    if (!tontine) {
      return res.status(404).json({ error: 'Code d’invitation invalide.' });
    }
    if (tontine.status !== 'PENDING') {
      return res.status(400).json({ error: 'Cette tontine a déjà démarré.' });
    }
    if (tontine.Memberships.length >= tontine.maxMembers) {
      return res.status(400).json({ error: 'La tontine est complète.' });
    }

    const alreadyMember = tontine.Memberships.some((m) => m.userId === userId);
    if (alreadyMember) {
      return res.status(400).json({ error: 'Vous êtes déjà membre de cette tontine.' });
    }

    await Membership.create({
      userId,
      tontineId: tontine.id,
      role: 'MEMBER',
    });

    return res.json({ message: 'Vous avez rejoint la tontine', tontine });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getTontineDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.session.user.id;

    const tontine = await Tontine.findByPk(id, {
      include: [
        {
          model: Membership,
          include: [{ model: User, attributes: ['id', 'name', 'email'] }],
        },
        {
          model: Contribution,
        },
      ],
    });

    if (!tontine) {
      return res.status(404).json({ error: 'Tontine introuvable.' });
    }

    const currentMember = tontine.Memberships.find((m) => m.userId === userId);
    if (!currentMember) {
      return res.status(403).json({ error: 'Accès refusé à cette tontine.' });
    }

    const members = tontine.Memberships
      .map((m) => {
        const hasPaidCurrentRound = tontine.Contributions.some(
          (c) => c.userId === m.userId && c.roundNumber === tontine.currentRound
        );
        return {
          userId: m.userId,
          name: m.User.name,
          role: m.role,
          turnOrder: m.turnOrder,
          hasPaid: hasPaidCurrentRound,
        };
      })
      .sort((a, b) => (a.turnOrder || 999) - (b.turnOrder || 999));

    return res.json({
      tontine: {
        id: tontine.id,
        name: tontine.name,
        amount: tontine.amount,
        maxMembers: tontine.maxMembers,
        inviteCode: tontine.inviteCode,
        currentRound: tontine.currentRound,
        status: tontine.status,
      },
      isAdmin: currentMember.role === 'ADMIN',
      members,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};