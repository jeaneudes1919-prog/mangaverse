const db = require('../config/db');

exports.createPost = async (req, res) => {
    // ⚠️ On s'assure de bien extraire 'group_id' (nom SQL)
    const { content, media_url, group_id } = req.body; 
    const userId = req.user.userId;

    try {
        await db.query('BEGIN');

        // 1. Déterminer le statut (Modération)
        let status = 'approved';
        if (group_id) {
            const member = await db.query(
                'SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2',
                [group_id, userId]
            );
            // Si c'est un simple membre, on peut mettre 'pending' (en attente)
            // Pour tes tests, on peut laisser 'approved' pour l'instant
            if (member.rows.length > 0 && member.rows[0].role === 'Membre') {
                // status = 'pending'; 
            }
        }

        // 2. Insertion du post
        const insertResult = await db.query(
            'INSERT INTO posts (author_id, content, media_url, group_id, status) VALUES ($1, $2, $3, $4, $5) RETURNING id',
            [userId, content, media_url, group_id || null, status]
        );

        const newPostId = insertResult.rows[0].id;

        // 3. RÉCUPÉRATION COMPLÈTE (Pour que le Frontend ait tout : pseudo, avatar, grade)
        const completePost = await db.query(`
            SELECT p.*, u.username, u.avatar_url, gm.role as group_role, c.lineage, c.level
            FROM posts p
            JOIN users u ON p.author_id = u.id
            LEFT JOIN characters c ON u.id = c.user_id
            LEFT JOIN group_members gm ON (gm.user_id = p.author_id AND gm.group_id = p.group_id)
            WHERE p.id = $1`, 
            [newPostId]
        );

        await db.query('COMMIT');
        res.status(201).json(completePost.rows[0]);

    } catch (err) {
        await db.query('ROLLBACK');
        console.error("Erreur création post :", err);
        res.status(500).send("Erreur de transmission.");
    }
};

exports.getGlobalFeed = async (req, res) => {
    try {
        const feed = await db.query(`
            SELECT p.*, u.username, u.avatar_url, c.name as character_name, c.lineage, c.level,
            (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id) as reaction_count,
            (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count
            FROM posts p
            JOIN users u ON p.author_id = u.id
            LEFT JOIN characters c ON u.id = c.user_id
            WHERE p.group_id IS NULL
            ORDER BY p.created_at DESC
        `);
        res.json(feed.rows);
    } catch (err) {
        res.status(500).send("Erreur flux global.");
    }
};

exports.getPostsByGroup = async (req, res) => {
    const { id } = req.params; // ID du groupe
    try {
        const posts = await db.query(`
            SELECT 
                p.*, 
                u.username, u.avatar_url, 
                gm.role as group_role, -- On récupère le rôle dans CE groupe
                c.lineage, c.level
            FROM posts p
            JOIN users u ON p.author_id = u.id
            LEFT JOIN characters c ON u.id = c.user_id
            LEFT JOIN group_members gm ON (gm.user_id = p.author_id AND gm.group_id = p.group_id)
            WHERE p.group_id = $1 AND p.status = 'approved'
            ORDER BY p.created_at DESC`, 
            [id]
        );
        res.json(posts.rows);
    } catch (err) {
        res.status(500).send("Erreur flux groupe.");
    }
};

// Récupérer les posts d'un utilisateur spécifique
exports.getUserPosts = async (req, res) => {
    const { userId } = req.params;
    try {
        const posts = await db.query(`
            SELECT 
                p.*, 
                u.username, u.avatar_url, 
                gm.role as group_role,
                c.lineage, c.level, c.name as character_name
            FROM posts p
            JOIN users u ON p.author_id = u.id
            LEFT JOIN characters c ON u.id = c.user_id
            LEFT JOIN group_members gm ON (gm.user_id = p.author_id AND gm.group_id = p.group_id)
            WHERE p.author_id = $1
            ORDER BY p.created_at DESC`, 
            [userId]
        );
        res.json(posts.rows);
    } catch (err) {
        res.status(500).json({ message: "Erreur récupération profil." });
    }
};

exports.reactToPost = async (req, res) => {
    const { postId, reactionType } = req.body;
    const userId = req.user.userId;
    try {
        await db.query(`
            INSERT INTO post_reactions (post_id, user_id, reaction_type)
            VALUES ($1, $2, $3) ON CONFLICT (post_id, user_id) 
            DO UPDATE SET reaction_type = EXCLUDED.reaction_type`, [postId, userId, reactionType]);
        req.app.get('socketio').emit('update_reaction', { postId, userId, reactionType });
        res.json({ message: "Réaction ok" });
    } catch (err) { res.status(500).send("Erreur réaction."); }
};

exports.addComment = async (req, res) => {
    const { postId, content } = req.body;
    const userId = req.user.userId;
    try {
        const result = await db.query('INSERT INTO comments (post_id, author_id, content) VALUES ($1, $2, $3) RETURNING *', [postId, userId, content]);
        req.app.get('socketio').emit('new_comment', { postId });
        res.status(201).json(result.rows[0]);
    } catch (err) { res.status(500).send("Erreur commentaire."); }
};

exports.deletePost = async (req, res) => {
    const { postId } = req.params;
    const userId = req.user.userId;
    try {
        const post = await db.query('SELECT author_id FROM posts WHERE id = $1', [postId]);
        if (post.rows.length === 0 || post.rows[0].author_id !== userId) return res.status(403).send("Interdit");
        await db.query('DELETE FROM posts WHERE id = $1', [postId]);
        res.json({ message: "Effacé" });
    } catch (err) { res.status(500).send("Erreur suppression."); }
};