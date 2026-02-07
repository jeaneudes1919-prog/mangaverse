const db = require('../config/db');

// --- CONFIGURATION DES MONDES DE DÉPART (LE GRAND SCRIPT) ---
const STARTING_WORLDS = {
    'Soldat': 1,  // Plaines d'Émeraude
    'Ombre': 3,   // Vallée des Murmures
    'Artisan': 4, // Abysses de Fer
    'Mage': 7     // Forêt de Mana
};

exports.createCharacter = async (req, res) => {
    const { name, lineage } = req.body;
    const userId = req.user.userId;

    // 1. Validation
    const validLineages = ['Soldat', 'Mage', 'Ombre', 'Artisan'];
    if (!name || name.length < 3) return res.status(400).json({ message: "Nom trop court." });
    if (!validLineages.includes(lineage)) return res.status(400).json({ message: "Lignée inconnue." });

    try {
        // 2. Vérif doublon
        const existing = await db.query('SELECT id FROM characters WHERE user_id = $1', [userId]);
        if (existing.rows.length > 0) return res.status(400).json({ message: "Vous êtes déjà Éveillé." });

        // 3. Détermination du Monde de Départ
        const startWorldId = STARTING_WORLDS[lineage] || 1;

        await db.query('BEGIN');

        // 4. Insertion du Personnage (AVEC le monde de départ)
        const charResult = await db.query(
            `INSERT INTO characters (user_id, name, lineage, level, current_world_id) 
             VALUES ($1, $2, $3, 1, $4) RETURNING *`,
            [userId, name, lineage, startWorldId]
        );
        const newChar = charResult.rows[0];

        // 5. Insertion des Stats
        let stats = { str: 10, vit: 10, int: 10, agi: 10, dex: 10 };
        if (lineage === 'Soldat') { stats.str += 5; stats.vit += 5; }
        else if (lineage === 'Mage') { stats.int += 10; }
        else if (lineage === 'Ombre') { stats.agi += 7; stats.dex += 3; }
        else if (lineage === 'Artisan') { stats.dex += 10; }

        await db.query(
            `INSERT INTO character_stats (character_id, strength, vitality, intelligence, agility, dexterity) 
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [newChar.id, stats.str, stats.vit, stats.int, stats.agi, stats.dex]
        );

        await db.query('COMMIT');

        // IMPORTANT : On renvoie l'objet exact que la Navbar attend
        res.status(201).json({
            message: "Éveil confirmé.",
            character: newChar 
        });

    } catch (err) {
        await db.query('ROLLBACK');
        console.error(err);
        if (err.code === '23505') return res.status(400).json({ message: "Ce nom est déjà pris." });
        res.status(500).send("Erreur lors de la mutation.");
    }
};

// --- LA CORRECTION MAJEURE EST ICI ---
exports.getMyCharacter = async (req, res) => {
    try {
        // ON NE PASSE PLUS PAR LA VUE POUR L'INSTANT
        // On tape directement dans la table 'characters' pour être SÛR d'avoir l'ID, le nom et la lignée.
        const result = await db.query(
            'SELECT id, user_id, name, lineage, level, current_world_id FROM characters WHERE user_id = $1', 
            [req.user.userId]
        );

        if (result.rows.length === 0) {
            // Pas de personnage = Pas d'erreur, juste "vide"
            return res.status(200).json(null);
        }

        // On renvoie l'objet brut. La Navbar va adorer ça.
        res.json(result.rows[0]);

    } catch (err) {
        console.error("Erreur récupération perso:", err);
        res.status(500).send("Erreur serveur.");
    }
};