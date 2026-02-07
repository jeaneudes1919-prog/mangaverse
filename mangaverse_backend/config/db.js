const { Pool } = require('pg');
require('dotenv').config();

// Configuration du pool avec les variables d'environnement
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Test de connexion immédiat
pool.on('connect', () => {
  console.log('[Database] Connexion établie avec succès.');
});

pool.on('error', (err) => {
  console.error('[Database] Erreur inattendue du client PostgreSQL', err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};