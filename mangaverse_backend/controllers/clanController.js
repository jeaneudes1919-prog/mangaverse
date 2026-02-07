const db = require('../config/db');

exports.createClan = async (req, res) => {
    const { name, banner_url } = req.body;
    const userId = req.user.userId;

    try {
        // 1. Récupérer le characterId de l'utilisateur
        const charRes = await db.query('SELECT id FROM characters WHERE user_id = $1', [userId]);
        if (charRes.rows.length === 0) return res.status(400).json({ message: "Vous devez avoir un personnage pour créer un clan." });
        
        const characterId = charRes.rows[0].id;

        // 2. Vérifier si le perso est déjà dans un clan
        const inClan = await db.query('SELECT clan_id FROM clan_members WHERE character_id = $1', [characterId]);
        if (inClan.rows.length > 0) return res.status(400).json({ message: "Vous faites déjà partie d'un clan." });

        // 3. TRANSACTION : Création Clan + Leader
        await db.query('BEGIN');

        const newClan = await db.query(
            'INSERT INTO clans (name, leader_id, clan_banner_url) VALUES ($1, $2, $3) RETURNING *',
            [name, characterId, banner_url]
        );

        const clanId = newClan.rows[0].id;

        await db.query(
            'INSERT INTO clan_members (clan_id, character_id, rank) VALUES ($1, $2, $3)',
            [clanId, characterId, 'Chef']
        );

        await db.query('COMMIT');

        res.status(201).json({ message: "Clan fondé avec succès.", clan: newClan.rows[0] });

    } catch (err) {
        await db.query('ROLLBACK');
        if (err.code === '23505') return res.status(400).json({ message: "Ce nom de clan est déjà pris." });
        res.status(500).send("Erreur lors de la fondation du clan.");
    }
};

exports.getClanDetails = async (req, res) => {
    const { clanId } = req.params;
    try {
        const clan = await db.query(`
            SELECT c.*, char.name as leader_name,
            (SELECT COUNT(*) FROM clan_members WHERE clan_id = c.id) as member_count
            FROM clans c
            JOIN characters char ON c.leader_id = char.id
            WHERE c.id = $1
        `, [clanId]);

        const members = await db.query(`
            SELECT cm.rank, char.name, char.level, char.lineage
            FROM clan_members cm
            JOIN characters char ON cm.character_id = char.id
            WHERE cm.clan_id = $1
            ORDER BY CASE WHEN cm.rank = 'Chef' THEN 1 WHEN cm.rank = 'Officier' THEN 2 ELSE 3 END
        `, [clanId]);

        res.json({ details: clan.rows[0], members: members.rows });
    } catch (err) {
        res.status(500).send("Erreur lors de la récupération du clan.");
    }
};