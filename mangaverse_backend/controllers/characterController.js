const db = require('../config/db');

exports.createCharacter = async (req, res) => {
    const { name, lineage } = req.body;
    const userId = req.user.userId;

    // 1. Validation immédiate (Avant de toucher à la DB)
    const validLineages = ['Soldat', 'Mage', 'Ombre', 'Artisan'];
    if (!name || name.length < 3) {
        return res.status(400).json({ message: "Le nom de l'Éveillé est trop court." });
    }
    if (!validLineages.includes(lineage)) {
        return res.status(400).json({ message: "Lignée inconnue. L'irradiation a échoué." });
    }

    try {
        // 2. Vérifier si l'utilisateur a déjà un personnage
        const existingChar = await db.query('SELECT id FROM characters WHERE user_id = $1', [userId]);
        if (existingChar.rows.length > 0) {
            return res.status(400).json({ message: "Un Éveillé ne peut avoir qu'une seule forme physique." });
        }

        // 3. Début de la transaction
        await db.query('BEGIN');

        // 4. Insertion du personnage
        const charResult = await db.query(
            'INSERT INTO characters (user_id, name, lineage) VALUES ($1, $2, $3) RETURNING *',
            [userId, name, lineage]
        );

        const characterId = charResult.rows[0].id;

        // 5. Calcul des stats initiales
        let stats = { str: 10, vit: 10, int: 10, agi: 10, dex: 10 };
        if (lineage === 'Soldat') { stats.str += 5; stats.vit += 5; }
        else if (lineage === 'Mage') { stats.int += 10; }
        else if (lineage === 'Ombre') { stats.agi += 7; stats.dex += 3; }
        else if (lineage === 'Artisan') { stats.dex += 10; }

        await db.query(
            'INSERT INTO character_stats (character_id, strength, vitality, intelligence, agility, dexterity) VALUES ($1, $2, $3, $4, $5, $6)',
            [characterId, stats.str, stats.vit, stats.int, stats.agi, stats.dex]
        );

        // 6. Tout est bon, on valide
        await db.query('COMMIT');

        res.status(201).json({
            message: `Mutation terminée. Bienvenue, ${name}, parmi les ${lineage}s.`,
            character: charResult.rows[0]
        });

    } catch (err) {
        // En cas d'erreur (nom déjà pris, etc.), on annule tout
        await db.query('ROLLBACK');
        console.error("[Character Error]:", err.message);
        
        // Gestion spécifique si le nom existe déjà (Contrainte UNIQUE en SQL)
        if (err.code === '23505') {
            return res.status(400).json({ message: "Ce nom est déjà gravé dans les archives de l'Archégyre." });
        }
        
        res.status(500).send("Erreur lors de la création du personnage.");
    }
};

// La fonction getMyIdentityCard est parfaite, rien à changer !
exports.getMyIdentityCard = async (req, res) => {
    try {
        const card = await db.query('SELECT * FROM identity_card_view WHERE user_id = $1', [req.user.userId]);
        if (card.rows.length === 0) {
            return res.status(404).json({ message: "Aucune carte d'identité trouvée. Créez un personnage." });
        }
        res.json(card.rows[0]);
    } catch (err) {
        res.status(500).send("Erreur lors de la récupération de la carte.");
    }
};