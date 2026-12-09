const tourService = require('../services/tourService');

exports.startTontine = async (req, res) => {
  try {
    const { tontineId } = req.params;
    const userId = req.session.user.id;
    const tontine = await tourService.startTontine(tontineId, userId);
    return res.json({ message: 'Tontine lancée avec succès', tontine });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};