const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

// 1. RÉCUPÉRER LE NOMBRE DE MESSAGES NON LUS
// GET /api/messages/unread/count
router.get('/unread/count', authMiddleware, async (req, res) => {
    try {
        const result = await db.query(
            `SELECT COUNT(*) FROM messages WHERE receiver_id = $1 AND is_read = false`,
            [req.user.userId]
        );
        res.json({ count: parseInt(result.rows[0].count) });
    } catch (err) {
        console.error("Erreur compteur messages:", err);
        res.status(500).json({ message: "Erreur serveur" });
    }
});

// 2. RÉCUPÉRER L'HISTORIQUE ET MARQUER COMME LU
// GET /api/messages/:receiverId
router.get('/:receiverId', authMiddleware, async (req, res) => {
    const myId = req.user.userId;
    const friendId = req.params.receiverId;

    try {
        // On marque les messages comme lus dès qu'on ouvre la conversation
        await db.query(
            `UPDATE messages SET is_read = true 
             WHERE receiver_id = $1 AND sender_id = $2 AND is_read = false`,
            [myId, friendId]
        );

        const result = await db.query(
            `SELECT * FROM messages 
             WHERE (sender_id = $1 AND receiver_id = $2) 
                OR (sender_id = $2 AND receiver_id = $1)
             ORDER BY created_at ASC`,
            [myId, friendId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error("Erreur lecture messages:", err);
        res.status(500).json({ message: "Erreur serveur" });
    }
});

// 3. ENVOYER UN MESSAGE
// POST /api/messages
router.post('/', authMiddleware, async (req, res) => {
    const { receiverId, content } = req.body;
    const senderId = req.user.userId;

    if (!content) return res.status(400).json({ message: "Contenu vide" });

    try {
        const result = await db.query(
            `INSERT INTO messages (sender_id, receiver_id, content) 
             VALUES ($1, $2, $3) RETURNING *`,
            [senderId, receiverId, content]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error("Erreur envoi message:", err);
        res.status(500).json({ message: "Erreur envoi" });
    }
});

// Récupérer la liste des conversations (Inbox)
router.get('/inbox/all', authMiddleware, async (req, res) => {
    const userId = req.user.userId;
    try {
        const result = await db.query(
            `SELECT DISTINCT ON (u.id)
                u.id, u.username, u.avatar_url,
                m.content as last_message,
                m.created_at as last_message_time,
                m.is_read
             FROM users u
             JOIN messages m ON (m.sender_id = u.id OR m.receiver_id = u.id)
             WHERE (m.sender_id = $1 OR m.receiver_id = $1) AND u.id != $1
             ORDER BY u.id, m.created_at DESC`,
            [userId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur Inbox" });
    }
});

module.exports = router;