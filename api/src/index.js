// API du forum : gère la création et la lecture des messages
const express = require("express");
const { pool, creerTables, attendreLaBase } = require("./db");

const app = express();
app.use(express.json());

const PORT = 3000;

// Vérifie que l'API tourne et qu'elle joint la base
app.get("/sante", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ api: "ok", base: "ok" });
  } catch (erreur) {
    res.status(503).json({ api: "ok", base: "injoignable" });
  }
});

// Publie un message
app.post("/messages", async (req, res) => {
  const pseudo = String(req.body?.pseudo ?? "").trim();
  const texte = String(req.body?.texte ?? "").trim();

  try {
    // On retrouve le pseudo (sans tenir compte des majuscules), ou on le crée
    let resultat = await pool.query("SELECT id, pseudo FROM pseudos WHERE LOWER(pseudo) = LOWER($1)", [pseudo]);
    if (resultat.rows.length === 0) {
      resultat = await pool.query(
        "INSERT INTO pseudos (pseudo, cle_hash) VALUES ($1, $2) RETURNING id, pseudo",
        [pseudo, "".padEnd(64, "0")]
      );
    }
    const auteur = resultat.rows[0];

    const message = await pool.query(
      "INSERT INTO messages (pseudo_id, texte) VALUES ($1, $2) RETURNING id, texte, cree_le",
      [auteur.id, texte]
    );
    res.status(201).json({ message: { ...message.rows[0], pseudo: auteur.pseudo } });
  } catch (erreur) {
    console.error(erreur.message);
    res.status(500).json({ erreur: "Le message n'a pas pu être enregistré" });
  }
});

async function demarrer() {
  await attendreLaBase();
  await creerTables();
  app.listen(PORT, () => console.log(`API prête sur le port ${PORT}`));
}

demarrer().catch((erreur) => {
  console.error(erreur.message);
  process.exit(1);
});
