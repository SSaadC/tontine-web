const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { isAuthenticated } = require('../middlewares/authMiddleware');

router.get('/tontines', isAuthenticated, dashboardController.getUserTontines);
router.post('/tontines', isAuthenticated, dashboardController.createTontine);
router.post('/tontines/join', isAuthenticated, dashboardController.joinTontine);
router.get('/tontines/:id', isAuthenticated, dashboardController.getTontineDetails);

module.exports = router;