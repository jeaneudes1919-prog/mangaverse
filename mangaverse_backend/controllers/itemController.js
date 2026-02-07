const db = require('../config/db');

// --- MARCHÉ : RÉCUPÉRER LES OFFRES (Fix du 404) ---
exports.getMarketItems = async (req, res) => {
    try {
        const market = await db.query(`
            SELECT 
                m.id as market_id,
                m.price,
                it.name as item_name,
                it.description,
                it.image_url,
                it.rarity,
                char.name as seller_character_name, -- Le nom du perso
                u.username as seller_username       -- Le pseudo du compte
            FROM marketplace m
            JOIN item_instances ii ON m.item_instance_id = ii.id
            JOIN item_templates it ON ii.template_id = it.id
            JOIN characters char ON m.seller_id = char.id
            JOIN users u ON char.user_id = u.id     -- <--- LA JOINTURE MANQUANTE
            ORDER BY m.created_at DESC
        `);
        res.json(market.rows);
    } catch (err) {
        console.error("Erreur SQL Marché :", err.message);
        res.status(500).json({ message: "Erreur lors de la lecture du marché." });
    }
};

// --- CRAFTING (Pour les Artisans) ---
exports.craftItem = async (req, res) => {
    const { templateId } = req.body;
    const userId = req.user.userId;

    try {
        const char = await db.query('SELECT id, lineage FROM characters WHERE user_id = $1', [userId]);
        if (char.rows[0].lineage !== 'Artisan') {
            return res.status(403).json({ message: "Seul un Artisan peut manipuler l'Aethel brut." });
        }

        const newItem = await db.query(
            'INSERT INTO item_instances (template_id, owner_id, creator_id) VALUES ($1, $2, $2) RETURNING *',
            [templateId, char.rows[0].id]
        );

        res.status(201).json({ message: "Objet forgé avec succès !", item: newItem.rows[0] });
    } catch (err) {
        res.status(500).send("Erreur lors de la forge.");
    }
};

// --- MARCHÉ : METTRE EN VENTE ---
exports.listItemOnMarket = async (req, res) => {
    const { itemInstanceId, price } = req.body;
    const userId = req.user.userId;

    try {
        const char = await db.query('SELECT id FROM characters WHERE user_id = $1', [userId]);
        const characterId = char.rows[0].id;

        const item = await db.query('SELECT id FROM item_instances WHERE id = $1 AND owner_id = $2', [itemInstanceId, characterId]);
        if (item.rows.length === 0) return res.status(403).json({ message: "Vous ne possédez pas cet objet." });

        await db.query(
            'INSERT INTO marketplace (seller_id, item_instance_id, price) VALUES ($1, $2, $3)',
            [characterId, itemInstanceId, price]
        );

        res.json({ message: "Objet listé sur le marché." });
    } catch (err) {
        res.status(500).send("Erreur mise en vente.");
    }
};

// --- MARCHÉ : ACHETER (LOGIQUE BÉTON) ---
exports.buyItem = async (req, res) => {
    const { marketId } = req.body;
    const buyerUserId = req.user.userId;

    try {
        await db.query('BEGIN'); // Début de la transaction ACID

        // 
        
        const sale = await db.query(`
            SELECT m.*, char.id as seller_id, char.aethel_orbs as seller_balance
            FROM marketplace m
            JOIN characters char ON m.seller_id = char.id
            WHERE m.id = $1 FOR UPDATE
        `, [marketId]);

        if (sale.rows.length === 0) throw new Error("Vente introuvable.");

        const { seller_id, item_instance_id, price } = sale.rows[0];
        const buyer = await db.query('SELECT id, aethel_orbs FROM characters WHERE user_id = $1', [buyerUserId]);

        if (buyer.rows[0].aethel_orbs < price) throw new Error("Orbes insuffisants.");

        const buyerId = buyer.rows[0].id;

        await db.query('UPDATE characters SET aethel_orbs = aethel_orbs - $1 WHERE id = $2', [price, buyerId]);
        await db.query('UPDATE characters SET aethel_orbs = aethel_orbs + $1 WHERE id = $2', [price, seller_id]);
        await db.query('UPDATE item_instances SET owner_id = $1, is_equipped = false WHERE id = $2', [buyerId, item_instance_id]);
        await db.query('DELETE FROM marketplace WHERE id = $1', [marketId]);

        await db.query('COMMIT');
        res.json({ message: "Transaction réussie." });
    } catch (err) {
        await db.query('ROLLBACK');
        res.status(400).json({ message: err.message });
    }
};