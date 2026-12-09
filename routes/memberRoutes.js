const express = require('express');
const router = express.Router();
const memberController = require('../controllers/memberController');
const { isAuthenticated } = require('../middlewares/authMiddleware');

router.get('/:tontineId', isAuthenticated, memberController.getTontineMembers);

module.exports = router;