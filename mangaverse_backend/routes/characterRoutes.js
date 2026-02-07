const express = require('express');
const router = express.Router();
const characterController = require('../controllers/characterController');
const authMiddleware = require('../middleware/authMiddleware');

// Route protégée pour créer son perso
router.post('/create', authMiddleware, characterController.createCharacter);

// Route pour récupérer sa carte d'identité
router.get('/me', authMiddleware, characterController.getMyIdentityCard);

module.exports = router;