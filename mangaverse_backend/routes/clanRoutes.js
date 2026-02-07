const express = require('express');
const router = express.Router();
const clanController = require('../controllers/clanController');
const authMiddleware = require('../middleware/authMiddleware');

// Route pour créer un clan
router.post('/create', authMiddleware, clanController.createClan);
router.get('/:clanId', authMiddleware, clanController.getClanDetails);
module.exports = router;