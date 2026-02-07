const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const authMiddleware = require('../middleware/authMiddleware');

// --- LECTURE ---
router.get('/feed', authMiddleware, postController.getGlobalFeed);
router.get('/group/:id', authMiddleware, postController.getPostsByGroup);
router.get('/user/:userId', authMiddleware, postController.getUserPosts);

// --- ACTIONS ---

// Correction : Le frontend appelle "/" en POST pour créer
router.post('/', authMiddleware, postController.createPost); 

// Correction : Le frontend appelle "/reaction" pour le like (Flamme)
router.post('/reaction', authMiddleware, postController.reactToPost);

// Correction : Le frontend appelle "/comment" pour ajouter un message
router.post('/comment', authMiddleware, postController.addComment);

// Suppression : /:postId (Déjà correct)
router.delete('/:postId', authMiddleware, postController.deletePost);

module.exports = router;