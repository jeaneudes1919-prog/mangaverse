const express = require('express');
const http = require('http'); 
const { Server } = require('socket.io'); 
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// --- 1. CONFIGURATION SOCKET.IO (Ultra-Stable) ---
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173", // <--- Vérifie bien que ton React est sur 5173
        methods: ["GET", "POST"],
        credentials: true
    },
    transports: ['polling', 'websocket']
});
app.set('socketio', io);

// --- 2. IMPORTATION DES ROUTES ---
const authRoutes = require('./routes/authRoutes');
const characterRoutes = require('./routes/characterRoutes');
const postRoutes = require('./routes/postRoutes');
const clanRoutes = require('./routes/clanRoutes');
const groupRoutes = require('./routes/groupRoutes');
const itemRoutes = require('./routes/itemRoutes');
const streamRoutes = require('./routes/streamRoutes');
const userRoutes = require('./routes/userRoutes');
const friendRoutes = require('./routes/friendRoutes');
const messageRoutes = require('./routes/messageRoutes');

// --- 3. MIDDLEWARES DE SÉCURITÉ ---

// Helmet doit être configuré pour autoriser le chargement d'images d'un autre port
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginEmbedderPolicy: false
}));

// CONFIGURATION CORS : Doit être AVANT toutes les routes et le Limiter
app.use(cors({
    origin: "http://localhost:5173", 
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Sécurité contre le spam
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 1000, 
    message: { message: "Trop de requêtes détectées." },
    standardHeaders: true, 
    legacyHeaders: false,
    skip: (req) => req.ip === '::1' || req.ip === '127.0.0.1' 
});
app.use('/api/', limiter);

app.use(express.json());

// --- 4. GESTION DES FICHIERS STATIQUES ---
// On remplace le '*' par l'URL exacte ici aussi pour éviter les conflits
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
    setHeaders: (res) => {
        res.set('Access-Control-Allow-Origin', 'http://localhost:5173');
        res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    }
}));

// --- 5. DÉFINITION DES ROUTES ---

app.get('/', (req, res) => {
    res.json({ status: "Online", message: "Moteur de l'Archégyre prêt." });
});

app.use('/api/auth', authRoutes);
app.use('/api/characters', characterRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/clans', clanRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/streams', streamRoutes);
app.use('/api/users', userRoutes);   
app.use('/api/friends', friendRoutes); 
app.use('/api/messages', messageRoutes);

// --- 6. LOGIQUE SOCKET.IO ---
io.on('connection', (socket) => {
    console.log(`[Socket] Éveillé connecté : ${socket.id}`);

    socket.on('join_chat', (userId) => {
        socket.join(userId);
        console.log(`[Socket] Utilisateur ${userId} a rejoint sa room privée.`);
    });

    socket.on('send_message', (data) => {
        socket.to(data.receiver_id).emit('receive_message', data);
    });

    socket.on('disconnect', () => {
        console.log('[Socket] Déconnexion');
    });
});

// --- 7. GESTION DES ERREURS ---
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: "Erreur interne du serveur." });
});

// --- 8. DÉMARRAGE ---
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log('-------------------------------------------');
    console.log(`🚀 SERVEUR MANGA-VERSE OPÉRATIONNEL`);
    console.log(`📍 Port : ${PORT}`);
    console.log(`📡 Temps Réel : Socket.io Activé`);
    console.log('-------------------------------------------');
});