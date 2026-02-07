const db = require('../config/db');
const crypto = require('crypto');

// --- RÉCUPÉRER OU GÉNÉRER MA CLÉ DE STREAM ---
exports.getStreamSettings = async (req, res) => {
    const userId = req.user.userId;

    try {
        const charRes = await db.query('SELECT id FROM characters WHERE user_id = $1', [userId]);
        if (charRes.rows.length === 0) return res.status(404).json({ message: "Personnage introuvable." });

        const characterId = charRes.rows[0].id;

        // On cherche si une entrée de stream existe déjà
        let stream = await db.query('SELECT stream_key, is_live FROM streams WHERE character_id = $1', [characterId]);

        // Si non, on l'initialise
        if (stream.rows.length === 0) {
            stream = await db.query(
                'INSERT INTO streams (character_id) VALUES ($1) RETURNING stream_key, is_live',
                [characterId]
            );
        }

        res.json(stream.rows[0]);
    } catch (err) {
        res.status(500).send("Erreur lors de la récupération des paramètres de stream.");
    }
};

// --- PASSER EN LIVE / ARRÊTER LE LIVE ---
exports.toggleLiveStatus = async (req, res) => {
    const { isLive } = req.body;
    const userId = req.user.userId;

    try {
        const charRes = await db.query('SELECT id FROM characters WHERE user_id = $1', [userId]);
        const characterId = charRes.rows[0].id;

        await db.query(
            'UPDATE streams SET is_live = $1, started_at = $2 WHERE character_id = $3',
            [isLive, isLive ? new Date() : null, characterId]
        );

        res.json({ message: isLive ? "Vous êtes maintenant en direct !" : "Stream terminé." });
    } catch (err) {
        res.status(500).send("Erreur lors de la mise à jour du statut live.");
    }
};

// --- RÉCUPÉRER TOUS LES LIVES ACTUELS (Pour le Feed Social) ---
exports.getActiveStreams = async (req, res) => {
    try {
        const activeLives = await db.query(`
            SELECT s.*, c.name as character_name, c.lineage, p.avatar_url
            FROM streams s
            JOIN characters c ON s.character_id = c.id
            JOIN profiles p ON c.user_id = p.user_id
            WHERE s.is_live = true
            ORDER BY s.viewer_count DESC
        `);
        res.json(activeLives.rows);
    } catch (err) {
        res.status(500).send("Erreur lors de la récupération des directs.");
    }
};