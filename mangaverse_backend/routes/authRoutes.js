const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
// Route d'inscription : POST /api/auth/register
router.post('/register', authController.register);


// Route de connexion : POST /api/auth/login
router.post('/login', authController.login);
router.get('/me', authMiddleware, authController.getMe);
// Route pour l'avatar (Note : 'avatar' est le nom du champ dans FormData)
router.put('/me/avatar', authMiddleware, upload.single('avatar'), authController.updateAvatar);

// Route pour mettre à jour la bio et les infos
router.put('/me/update', authMiddleware, authController.updateProfile);

// Route pour obtenir le profil complet (avec stats)
router.get('/profile/:id', authMiddleware, authController.getFullProfile);

module.exports = router;