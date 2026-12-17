// Connexion à la base PostgreSQL et création des tables
const { Pool } = require("pg");

// Les informations de connexion viennent des variables d'environnement (fichier .env)
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
});

// Si la base s'arrête, on le signale sans faire planter l'API
pool.on("error", (erreur) => {
  console.error("Connexion à la base perdue :", erreur.message);
});

// Crée les tables si elles n'existent pas encore
async function creerTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS pseudos (
      id SERIAL PRIMARY KEY,
      pseudo VARCHAR(20) NOT NULL,
      cle_hash CHAR(64) NOT NULL,
      cree_le TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    -- "Léo" et "léo" comptent comme le même pseudo
    CREATE UNIQUE INDEX IF NOT EXISTS pseudos_unique ON pseudos (LOWER(pseudo));

    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      pseudo_id INTEGER NOT NULL REFERENCES pseudos(id),
      texte VARCHAR(500) NOT NULL,
      cree_le TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

// Attend que la base soit prête (utile au premier démarrage)
async function attendreLaBase() {
  for (let essai = 1; essai <= 30; essai++) {
    try {
      await pool.query("SELECT 1");
      return;
    } catch (erreur) {
      console.log(`Base pas encore prête (essai ${essai}/30)...`);
      await new Promise((attente) => setTimeout(attente, 2000));
    }
  }
  throw new Error("Impossible de joindre la base de données");
}

module.exports = { pool, creerTables, attendreLaBase };
