const contributionService = require('../services/contributionService');

exports.pay = async (req, res) => {
  try {
    const { tontineId } = req.params;
    const { paymentMethod } = req.body;
    const userId = req.session.user.id;

    const result = await contributionService.payContribution({
      tontineId,
      userId,
      paymentMethod,
    });

    return res.status(201).json({
      message: result.paymentResult.message,
      contribution: result.contribution,
      paymentResult: result.paymentResult,
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};