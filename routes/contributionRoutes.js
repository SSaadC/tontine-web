const express = require('express');
const router = express.Router();
const contributionController = require('../controllers/contributionController');
const { isAuthenticated } = require('../middlewares/authMiddleware');

router.post('/:tontineId/pay', isAuthenticated, contributionController.pay);

module.exports = router;