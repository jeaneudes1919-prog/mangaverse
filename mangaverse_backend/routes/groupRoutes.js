const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// ==========================================
// 🌍 ROUTES PUBLIQUES / MEMBRES STANDARDS
// ==========================================

// Voir tous les secteurs (groupes)
router.get('/', authMiddleware, groupController.getAllGroups);

// Fonder un nouveau groupe
router.post('/create', authMiddleware, upload.single('image'), groupController.createGroup);

// Accéder aux détails d'un secteur spécifique
router.get('/:id', authMiddleware, groupController.getGroupById);

// Scanner la liste des membres d'un groupe
router.get('/:id/members', authMiddleware, groupController.getGroupMembers);

// Demande d'adhésion au secteur
router.post('/:id/join', authMiddleware, groupController.joinGroup);


// ==========================================
// 🛡️ ROUTES DE GOUVERNANCE (Admin & Modos)
// ==========================================

// --- Gestion de la hiérarchie ---

// Promouvoir ou rétrograder un membre (Admin seulement)
// Correspond au frontend: handlePromote / handleDemote
router.put('/:id/members/:userId', authMiddleware, groupController.updateMemberRole);

// Expulser un utilisateur ou quitter le groupe
// Correspond au frontend: handleKick
router.delete('/:id/members/:userId', authMiddleware, groupController.removeMember);


// --- Modération du flux ---

// Approuver une transmission interceptée (Mode Sécurisé)
// Correspond au frontend: handleApprovePost
router.put('/:id/posts/:postId/approve', authMiddleware, groupController.approvePost);

// Note: Le rejet (Suppression) est géré par la route DELETE /posts/:id générique


// ==========================================
// ⚙️ ROUTES D'ADMINISTRATION GÉNÉRALE
// ==========================================

// Modifier la configuration (Nom, image, Mode Sécurisé/Approbation)
// Correspond au frontend: toggleModeration
router.put('/:id', authMiddleware, upload.single('image'), groupController.updateGroup);

// Suppression définitive du secteur
router.delete('/:id', authMiddleware, groupController.deleteGroup);


module.exports = router;