const multer = require('multer');
const path = require('path');
const fs = require('fs');

// --- FONCTION DE SÉCURITÉ : AUTO-CRÉATION DE DOSSIER ---
const ensureDirectoryExistence = (dirPath) => {
    if (!fs.existsSync(dirPath)) {
        // 'recursive: true' permet de créer tout le chemin si nécessaire (ex: uploads/groups)
        fs.mkdirSync(dirPath, { recursive: true });
        console.log(`[Système] Dossier créé : ${dirPath}`);
    }
};

// --- CONFIGURATION DU STOCKAGE ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let uploadPath = 'uploads/'; 

        // On ajuste les conditions pour correspondre à tes routes réelles
        if (req.originalUrl.includes('/groups')) {
            uploadPath = 'uploads/groups/';
        } else if (req.originalUrl.includes('/auth') || req.originalUrl.includes('/avatar')) {
            // Si la route vient de l'auth ou concerne un avatar -> dossier profiles
            uploadPath = 'uploads/profiles/';
        } else if (req.originalUrl.includes('/posts')) {
            uploadPath = 'uploads/posts/';
        }

        ensureDirectoryExistence(uploadPath);
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
    }
});

// --- FILTRE (Sécurité pour n'accepter que des images) ---
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb(new Error('Format de fichier non supporté (Images seulement)'));
    }
};

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // Limite à 5MB
    fileFilter: fileFilter
});

module.exports = upload;