const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

// 1. ENVOYER UNE DEMANDE D'AMI
router.post('/request/:id', authMiddleware, async (req, res) => {
    const fromId = req.user.userId;
    const toId = req.params.id;

    // ⚠️ CORRECTION UUID : On compare les chaînes de caractères, pas les entiers
    if (fromId === toId) {
        return res.status(400).json({ message: "Vous ne pouvez pas vous ajouter vous-même." });
    }

    try {
        const check = await db.query(
            `SELECT * FROM friend_requests WHERE (from_id = $1 AND to_id = $2) OR (from_id = $2 AND to_id = $1)`,
            [fromId, toId]
        );

        if (check.rows.length > 0) {
            return res.status(400).json({ message: "Une demande est déjà en cours ou traitée." });
        }

        await db.query(
            `INSERT INTO friend_requests (from_id, to_id) VALUES ($1, $2)`,
            [fromId, toId]
        );

        res.json({ message: "Demande de connexion envoyée !" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur lors de l'envoi de la demande." });
    }
});

// 2. ACCEPTER UNE DEMANDE
router.put('/accept/:requestId', authMiddleware, async (req, res) => {
    const { requestId } = req.params; // L'ID de la demande reste un entier (SERIAL), c'est ok
    const userId = req.user.userId;

    try {
        const request = await db.query(
            `SELECT * FROM friend_requests WHERE id = $1 AND to_id = $2 AND status = 'pending'`,
            [requestId, userId]
        );

        if (request.rows.length === 0) {
            return res.status(404).json({ message: "Demande introuvable." });
        }

        const friendId = request.rows[0].from_id;

        await db.query(`UPDATE friend_requests SET status = 'accepted' WHERE id = $1`, [requestId]);

        // ⚠️ CORRECTION UUID : Le tri alphabétique fonctionne aussi sur les UUID (chaînes)
        // Cela permet de toujours stocker l'ID "le plus petit" en premier pour éviter les doublons A-B et B-A
        const id1 = userId < friendId ? userId : friendId;
        const id2 = userId < friendId ? friendId : userId;

        await db.query(
            `INSERT INTO friends (user_id_1, user_id_2) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [id1, id2]
        );

        res.json({ message: "Connexion établie ! Vous êtes maintenant amis." });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur serveur." });
    }
});

// ... Le reste (GET pending, GET friends) ne change pas car SQL gère les types ...
// Je te remets la suite pour être sûr que tu as le fichier complet propre :

router.get('/pending', authMiddleware, async (req, res) => {
    try {
        const result = await db.query(
            `SELECT fr.id, u.username, u.avatar_url, fr.created_at 
             FROM friend_requests fr
             JOIN users u ON fr.from_id = u.id
             WHERE fr.to_id = $1 AND fr.status = 'pending'`,
            [req.user.userId]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: "Erreur récupération demandes." });
    }
});

router.get('/', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const query = `
            SELECT u.id, u.username, u.avatar_url, u.status_text
            FROM friends f
            JOIN users u ON (CASE WHEN f.user_id_1 = $1 THEN f.user_id_2 ELSE f.user_id_1 END) = u.id
            WHERE f.user_id_1 = $1 OR f.user_id_2 = $1
        `;
        
        const result = await db.query(query, [userId]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: "Erreur récupération amis." });
    }
});

// 5. VÉRIFIER LE STATUT D'AMITIÉ (Pour le bouton du profil)
// GET /api/friends/check/:id
router.get('/check/:id', authMiddleware, async (req, res) => {
    const myId = req.user.userId;
    const targetId = req.params.id;

    try {
        // 1. Sont-ils déjà amis ?
        const friendCheck = await db.query(
            `SELECT * FROM friends 
             WHERE (user_id_1 = $1 AND user_id_2 = $2) 
                OR (user_id_1 = $2 AND user_id_2 = $1)`,
            [myId, targetId]
        );

        if (friendCheck.rows.length > 0) {
            return res.json({ status: 'friend' });
        }

        // 2. Y a-t-il une demande en attente ?
        const requestCheck = await db.query(
            `SELECT * FROM friend_requests 
             WHERE (from_id = $1 AND to_id = $2) 
                OR (from_id = $2 AND to_id = $1)`,
            [myId, targetId]
        );

        if (requestCheck.rows.length > 0) {
            const reqData = requestCheck.rows[0];
            // Si c'est MOI qui ai envoyé
            if (reqData.from_id === myId) return res.json({ status: 'pending' }); // "Invitation envoyée"
            // Si c'est LUI qui m'a envoyé
            if (reqData.to_id === myId) return res.json({ status: 'received' }); // "Accepter demande"
        }

        // 3. Rien du tout
        res.json({ status: 'none' });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur vérification statut" });
    }
});


// 6. VOIR LES INVITATIONS QUE J'AI ENVOYÉES
// GET /api/friends/sent
router.get('/sent', authMiddleware, async (req, res) => {
    try {
        const result = await db.query(
            `SELECT to_id FROM friend_requests WHERE from_id = $1 AND status = 'pending'`,
            [req.user.userId]
        );
        // On renvoie juste un tableau d'IDs : ['uuid-1', 'uuid-2']
        const ids = result.rows.map(row => row.to_id);
        res.json(ids);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur serveur" });
    }
});

module.exports = router;