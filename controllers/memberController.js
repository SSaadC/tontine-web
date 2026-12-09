const { Membership, User } = require('../models');

exports.getTontineMembers = async (req, res) => {
  try {
    const { tontineId } = req.params;
    const members = await Membership.findAll({
      where: { tontineId },
      include: [{ model: User, attributes: ['id', 'name', 'email'] }],
      order: [['turnOrder', 'ASC']],
    });
    return res.json({ members });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};