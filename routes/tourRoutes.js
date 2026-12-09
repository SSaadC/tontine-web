const express = require('express');
const router = express.Router();
const tourController = require('../controllers/tourController');
const { isAuthenticated } = require('../middlewares/authMiddleware');

router.post('/:tontineId/start', isAuthenticated, tourController.startTontine);

module.exports = router;