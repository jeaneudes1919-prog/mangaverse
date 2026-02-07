const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
// 1. Mise à jour de l'avatar (Image)
exports.updateAvatar = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "Fichier manquant." });

        // On force le chemin avec les bons slashs
        // Résultat stocké : "/uploads/profiles/avatar-123.png"
        const avatarUrl = `/uploads/profiles/${req.file.filename}`;
        const userId = req.user.userId;

        await db.query('UPDATE users SET avatar_url = $1 WHERE id = $2', [avatarUrl, userId]);
        
        res.json({ avatar_url: avatarUrl });
    } catch (err) {
        res.status(500).json({ message: "Erreur serveur." });
    }
};

// 2. Mise à jour des informations textuelles (Bio, etc.)
exports.updateProfile = async (req, res) => {
    // 1. On récupère TOUTES les infos envoyées par le front
    const { bio, origin, status_text, interests } = req.body;
    const userId = req.user.userId;

    try {
        // 2. On sauvegarde TOUT dans la base de données
        await db.query(
            `UPDATE users 
             SET bio = $1, origin = $2, status_text = $3, interests = $4 
             WHERE id = $5`,
            [bio, origin, status_text, JSON.stringify(interests), userId]
        );

        // 3. On renvoie les données pour confirmer au front
        res.json({ 
            message: "Profil synchronisé",
            user: { bio, origin, status_text, interests } 
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur lors de la sauvegarde" });
    }
};

// 3. Récupération du profil complet (Stats, Amis, Groupes)
exports.getFullProfile = async (req, res) => {
    const { id } = req.params;

    try {
        // Infos de base de l'utilisateur
        const userResult = await db.query(
            'SELECT id, username, bio, avatar_url, created_at FROM users WHERE id = $1', 
            [id]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ message: "Utilisateur introuvable." });
        }

        // Nombre de groupes rejoints
        const groupsResult = await db.query(
            'SELECT g.id, g.name, g.category FROM groups g JOIN group_members gm ON g.id = gm.group_id WHERE gm.user_id = $1',
            [id]
        );

        // On renvoie l'objet complet
        res.json({
            ...userResult.rows[0],
            friends_count: 0, // À dynamiser quand tu auras ta table d'amis
            groups: groupsResult.rows
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur serveur lors de la récupération du profil." });
    }
};

// ... Garde tes fonctions login et register en dessous ...

exports.register = async (req, res) => {
    const { username, email, password } = req.body;

    try {
        // 1. Vérifier si l'utilisateur existe déjà
        const userExists = await db.query('SELECT * FROM users WHERE email = $1 OR username = $2', [email, username]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ message: "L'utilisateur ou l'email existe déjà." });
        }

        // 2. Hachage du mot de passe (Sécurité Béton)
        const salt = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Insertion de l'utilisateur
        const newUser = await db.query(
            'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email',
            [username, email, hashedPassword]
        );

        const userId = newUser.rows[0].id;

        // 4. Création automatique du profil social vide
        await db.query('INSERT INTO profiles (user_id) VALUES ($1)', [userId]);

        res.status(201).json({
            message: "Utilisateur créé avec succès dans l'Archégyre.",
            user: newUser.rows[0]
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Erreur serveur lors de l'inscription.");
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        // 1. Vérifier l'utilisateur
        const userResult = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userResult.rows.length === 0) {
            return res.status(400).json({ message: "Identifiants invalides." });
        }

        const user = userResult.rows[0];

        // 2. Comparer le mot de passe
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ message: "Identifiants invalides." });
        }

        // 3. Générer le JWT (Access Token)
        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.json({
            token,
            user: { id: user.id, username: user.username, email: user.email }
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Erreur serveur lors de la connexion.");
    }
};

exports.getMe = async (req, res) => {
    try {
        // req.user.userId provient de ton authMiddleware
        const user = await db.query(
            'SELECT id, username, email, avatar_url, bio FROM users WHERE id = $1',
            [req.user.userId]
        );

        if (user.rows.length === 0) {
            return res.status(404).json({ message: "Utilisateur non trouvé." });
        }

        res.json(user.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).send("Erreur serveur lors de la récupération du profil.");
    }
};

exports.updateProfile = async (req, res) => {
    const { bio, origin, status_text, interests } = req.body;
    const userId = req.user.userId;
    try {
        await db.query(
            'UPDATE users SET bio = $1, origin = $2, status_text = $3, interests = $4 WHERE id = $5',
            [bio, origin, status_text, JSON.stringify(interests), userId]
        );
        res.json({ message: "Profil mis à jour !" });
    } catch (err) { res.status(500).json({ message: "Erreur serveur" }); }
};