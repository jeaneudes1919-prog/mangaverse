const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const authMiddleware = require('../middleware/authMiddleware');

// Route pour l'affichage (GET) - C'est celle qui te manquait !
router.get('/market', authMiddleware, itemController.getMarketItems);

// Routes d'actions (POST)
router.post('/craft', authMiddleware, itemController.craftItem);
router.post('/list', authMiddleware, itemController.listItemOnMarket);
router.post('/buy', authMiddleware, itemController.buyItem);

module.exports = router;