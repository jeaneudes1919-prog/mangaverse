// middleware/checkClanRank.js
const db = require('../config/db');

module.exports = (requiredRank) => {
    return async (req, res, next) => {
        const userId = req.user.userId;
        const char = await db.query('SELECT id FROM characters WHERE user_id = $1', [userId]);
        
        if (char.rows.length === 0) return res.status(403).json({ message: "Action interdite." });

        const membership = await db.query(
            'SELECT rank FROM clan_members WHERE character_id = $1', 
            [char.rows[0].id]
        );

        if (membership.rows.length === 0 || membership.rows[0].rank !== requiredRank) {
            return res.status(403).json({ message: "Grade insuffisant pour cette action." });
        }
        next();
    };
};