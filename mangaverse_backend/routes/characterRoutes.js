const express = require('express');
const router = express.Router();
const characterController = require('../controllers/characterController');
const authMiddleware = require('../middleware/authMiddleware');

// Route protégée pour créer son perso
router.post('/create', authMiddleware, characterController.createCharacter);

// --- CORRECTION ICI ---
router.get('/me', authMiddleware, characterController.getMyCharacter);

module.exports = router;