const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    // Récupérer le token du header Authorization (Bearer <token>)
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
        return res.status(401).json({ message: "Accès refusé. Aucun token fourni." });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // On ajoute l'ID de l'utilisateur à la requête
        next();
    } catch (err) {
        res.status(401).json({ message: "Token invalide ou expiré." });
    }
};