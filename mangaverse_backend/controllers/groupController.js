const db = require('../config/db');

// ==========================================
// 🛠️ UTILITAIRE : Récupérer l'ID User proprement
// ==========================================
const getUserId = (req) => {
    if (!req.user) return null;
    return req.user.id || req.user.userId; 
};

// ==========================================
// 1. LECTURE & ACCÈS (PUBLIC/MEMBRE)
// ==========================================

// Voir tous les groupes
exports.getAllGroups = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT g.*, 
            (SELECT COUNT(*)::int FROM group_members WHERE group_id = g.id) as member_count 
            FROM groups g 
            ORDER BY created_at DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

// Voir un groupe spécifique
exports.getGroupById = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query('SELECT * FROM groups WHERE id = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Groupe introuvable." });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur serveur." });
    }
};

// Voir les membres (Triés par rang)
exports.getGroupMembers = async (req, res) => {
    const { id } = req.params;
    try {
        const members = await db.query(`
            SELECT gm.group_id, gm.user_id, gm.role, gm.joined_at,
                   u.username, u.avatar_url 
            FROM group_members gm
            JOIN users u ON gm.user_id = u.id
            WHERE gm.group_id = $1
            ORDER BY CASE 
                WHEN gm.role = 'Admin' THEN 1 
                WHEN gm.role = 'Moniteur' THEN 2 
                ELSE 3 
            END`, 
            [id]
        );
        res.json(members.rows);
    } catch (err) {
        console.error(err);
        res.status(500).send("Erreur de récupération des membres.");
    }
};

// ==========================================
// 2. ACTIONS UTILISATEUR
// ==========================================

// Créer un groupe
exports.createGroup = async (req, res) => {
    const { name, description, category, requires_approval, is_private, rules } = req.body;
    
    // CORRECTION ICI : Sécurité sur l'ID
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ message: "Utilisateur non identifié." });

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    try {
        await db.query('BEGIN');
        
        // Insertion du groupe (creator_id)
        const insertQuery = `
            INSERT INTO groups 
            (name, description, category, image_url, creator_id, requires_approval, is_private, rules) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
            RETURNING *
        `;
        
        const values = [
            name, 
            description, 
            category || 'Manga', 
            imageUrl, 
            userId, 
            requires_approval === 'true' || requires_approval === true, 
            is_private === 'true' || is_private === true,
            rules || null
        ];

        const newGroup = await db.query(insertQuery, values);
        const groupId = newGroup.rows[0].id;

        // Ajouter le créateur comme Admin
        // CORRECTION ICI : userId ne sera plus null
        await db.query(
            'INSERT INTO group_members (group_id, user_id, role) VALUES ($1, $2, $3)',
            [groupId, userId, 'Admin']
        );
        
        await db.query('COMMIT');
        res.status(201).json(newGroup.rows[0]);
    } catch (err) {
        await db.query('ROLLBACK');
        console.error("Erreur création:", err); 
        res.status(500).json({ message: "Erreur lors de la création du groupe." });
    }
};

// Rejoindre un groupe
exports.joinGroup = async (req, res) => {
    const groupId = req.params.id;
    const userId = getUserId(req); // CORRECTION

    try {
        const check = await db.query('SELECT * FROM group_members WHERE group_id = $1 AND user_id = $2', [groupId, userId]);
        if (check.rows.length > 0) return res.status(400).json({ message: "Déjà membre." });
        
        await db.query('INSERT INTO group_members (group_id, user_id, role) VALUES ($1, $2, $3)', [groupId, userId, 'Member']);
        res.status(200).json({ message: "Bienvenue dans le secteur !" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur lors de l'adhésion." });
    }
};

// ==========================================
// 3. GOUVERNANCE (ADMIN & MONITEUR)
// ==========================================

// Promouvoir ou Rétrograder (Admin seulement)
exports.updateMemberRole = async (req, res) => {
    const { id, userId } = req.params; 
    const { role } = req.body; 
    const requesterId = getUserId(req); // CORRECTION

    try {
        const check = await db.query('SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2', [id, requesterId]);
        if (!check.rows[0] || check.rows[0].role !== 'Admin') {
            return res.status(403).json({ message: "Accès refusé. Réservé aux Admins." });
        }

        await db.query('UPDATE group_members SET role = $1 WHERE group_id = $2 AND user_id = $3', [role, id, userId]);
        res.json({ message: `Rôle mis à jour : ${role}` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur serveur." });
    }
};

// Expulser (Admin/Moniteur) OU Quitter (Soi-même)
exports.removeMember = async (req, res) => {
    const { id, userId: targetUserId } = req.params;
    const requesterId = getUserId(req); // CORRECTION

    try {
        // Cas 1: On quitte soi-même
        if (targetUserId == requesterId) { 
            await db.query('DELETE FROM group_members WHERE group_id = $1 AND user_id = $2', [id, targetUserId]);
            return res.json({ message: "Vous avez quitté le secteur." });
        }

        // Cas 2: On veut expulser quelqu'un (Kick)
        const check = await db.query('SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2', [id, requesterId]);
        const userRole = check.rows[0]?.role;

        if (userRole !== 'Admin' && userRole !== 'Moniteur') {
            return res.status(403).json({ message: "Droit d'expulsion insuffisant." });
        }

        await db.query('DELETE FROM group_members WHERE group_id = $1 AND user_id = $2', [id, targetUserId]);
        res.json({ message: "Membre expulsé du secteur." });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur lors de l'action." });
    }
};

// ==========================================
// 4. MODÉRATION DU FLUX
// ==========================================

// Approuver un post (Admin/Moniteur)
exports.approvePost = async (req, res) => {
    const { id, postId } = req.params; 
    const requesterId = getUserId(req); // CORRECTION

    try {
        const check = await db.query('SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2', [id, requesterId]);
        const userRole = check.rows[0]?.role;

        if (userRole !== 'Admin' && userRole !== 'Moniteur') {
            return res.status(403).json({ message: "Non autorisé à valider." });
        }

        await db.query("UPDATE posts SET status = 'approved' WHERE id = $1 AND group_id = $2", [postId, id]);
        res.json({ message: "Transmission validée et publiée." });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur de modération." });
    }
};

// ==========================================
// 5. ADMINISTRATION GÉNÉRALE
// ==========================================

// Modifier le groupe
exports.updateGroup = async (req, res) => {
    const { id } = req.params;
    const { name, description, requires_approval, is_private, rules } = req.body;
    const adminId = getUserId(req); // CORRECTION
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

    try {
        const check = await db.query('SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2', [id, adminId]);
        if (!check.rows[0] || check.rows[0].role !== 'Admin') return res.status(403).json({ message: "Interdit. Admin uniquement." });

        let fields = [];
        let params = [];
        let index = 1;

        if (name) { fields.push(`name = $${index++}`); params.push(name); }
        if (description) { fields.push(`description = $${index++}`); params.push(description); }
        if (imageUrl) { fields.push(`image_url = $${index++}`); params.push(imageUrl); }
        if (rules) { fields.push(`rules = $${index++}`); params.push(rules); }
        
        if (requires_approval !== undefined) { 
            fields.push(`requires_approval = $${index++}`); 
            params.push(requires_approval === 'true' || requires_approval === true); 
        }
        if (is_private !== undefined) { 
            fields.push(`is_private = $${index++}`); 
            params.push(is_private === 'true' || is_private === true); 
        }

        if (fields.length === 0) return res.json({ message: "Aucune modification." });

        params.push(id);
        const query = `UPDATE groups SET ${fields.join(', ')} WHERE id = $${index}`;
        
        await db.query(query, params);
        res.json({ message: "Configuration du secteur mise à jour." });

    } catch (err) {
        console.error("Erreur Update:", err);
        res.status(500).json({ message: "Erreur MAJ groupe." });
    }
};

// Supprimer le groupe
exports.deleteGroup = async (req, res) => {
    const { id } = req.params;
    const adminId = getUserId(req); // CORRECTION

    try {
        const check = await db.query('SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2', [id, adminId]);
        if (!check.rows[0] || check.rows[0].role !== 'Admin') return res.status(403).json({ message: "Destruction interdite." });

        await db.query('DELETE FROM groups WHERE id = $1', [id]);
        
        res.json({ message: "Secteur auto-détruit avec succès." });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur destruction." });
    }
};