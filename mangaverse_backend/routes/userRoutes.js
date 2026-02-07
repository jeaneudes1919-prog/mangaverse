const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

// --- RECHERCHE D'UTILISATEURS ---
// GET /api/users/search?q=Pseudo

// routes/userRoutes.js

// GET /api/users/search?q=...
router.get('/search', authMiddleware, async (req, res) => {
    const { q } = req.query;
    const currentUserId = req.user.userId;

    try {
        let query;
        let params;

        // CAS 1 : Recherche spécifique (Pseudo)
        if (q && q.trim().length > 0) {
            query = `
                SELECT id, username, avatar_url, origin, status_text 
                FROM users 
                WHERE username ILIKE $1 
                AND id != $2 
                LIMIT 20
            `;
            params = [`%${q}%`, currentUserId];
        } 
        // CAS 2 : Pas de recherche (Liste par défaut)
        else {
            query = `
                SELECT id, username, avatar_url, origin, status_text 
                FROM users 
                WHERE id != $1 
                ORDER BY created_at DESC -- Les plus récents en premier
                LIMIT 50
            `;
            params = [currentUserId];
        }

        const results = await db.query(query, params);

        // Formatage des avatars
        const formattedResults = results.rows.map(user => ({
            ...user,
            avatar_url: user.avatar_url 
        }));

        res.json(formattedResults);

    } catch (err) {
        console.error("Erreur recherche:", err);
        res.status(500).json({ message: "Erreur serveur." });
    }
});

// --- INFO D'UN UTILISATEUR PUBLIC (Pour voir le profil d'un autre) ---
// GET /api/users/:id
router.get('/:id', authMiddleware, async (req, res) => {
    const { id } = req.params;
    
    try {
        // On récupère les infos publiques
        const user = await db.query(
            'SELECT id, username, avatar_url, bio, origin, status_text FROM users WHERE id = $1',
            [id]
        );

        if (user.rows.length === 0) {
            return res.status(404).json({ message: "Utilisateur introuvable" });
        }

        res.json(user.rows[0]);
    } catch (err) {
        console.error(err);
        // Si l'ID n'est pas un UUID valide, ça peut planter ici, d'où l'erreur 500
        res.status(500).json({ message: "Erreur serveur" });
    }
});

// --- SUPPRESSION TOTALE DU COMPTE (Version Optimisée) ---
router.delete('/me', authMiddleware, async (req, res) => {
    const currentUserId = req.user.userId;

    try {
        await db.query('BEGIN');

        // 1. On gère UNIQUEMENT la table 'groups' car elle n'a pas de CASCADE
        // On supprime les groupes créés par l'utilisateur
        await db.query('DELETE FROM groups WHERE creator_id = $1', [currentUserId]);

        // 2. On supprime l'utilisateur
        // PostgreSQL va AUTOMATIQUEMENT supprimer les lignes liées dans :
        // characters, messages, friends, posts, comments, etc.
        const result = await db.query('DELETE FROM users WHERE id = $1', [currentUserId]);

        if (result.rowCount === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ message: "Node introuvable dans la matrice." });
        }

        await db.query('COMMIT');
        
        console.log(`[SYSTEM] Wipe_Identity_Success: Node ${currentUserId} déconnecté.`);

        res.json({ 
            status: "TERMINATED", 
            message: "Protocole achevé. Ton existence a été effacée du réseau." 
        });

    } catch (err) {
        await db.query('ROLLBACK');
        console.error("Erreur protocole suppression:", err);
        res.status(500).json({ message: "Erreur système lors du détachement." });
    }
});




module.exports = router;