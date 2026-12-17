// API du forum : gère la création et la lecture des messages
const crypto = require("crypto");
const express = require("express");
const { pool, creerTables, attendreLaBase } = require("./db");

const app = express();
app.use(express.json());

const PORT = 3000;

// On ne garde jamais la clé en clair dans la base, seulement son empreinte
function empreinte(cle) {
  return crypto.createHash("sha256").update(cle).digest("hex");
}

// Vérifie que la clé envoyée par le navigateur correspond à celle du pseudo
function cleValide(cle, cleHash) {
  if (typeof cle !== "string" || cle.length === 0) return false;
  return crypto.timingSafeEqual(Buffer.from(empreinte(cle)), Buffer.from(cleHash));
}

// Vérifie que l'API tourne et qu'elle joint la base
app.get("/sante", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ api: "ok", base: "ok" });
  } catch (erreur) {
    res.status(503).json({ api: "ok", base: "injoignable" });
  }
});

// Renvoie les 50 derniers messages, les plus récents en premier
app.get("/messages", async (req, res) => {
  try {
    const resultat = await pool.query(`
      SELECT m.id, p.pseudo, m.texte, m.cree_le
      FROM messages m
      JOIN pseudos p ON p.id = m.pseudo_id
      ORDER BY m.cree_le DESC, m.id DESC
      LIMIT 50
    `);
    res.json({ messages: resultat.rows });
  } catch (erreur) {
    console.error(erreur.message);
    res.status(503).json({ erreur: "Le forum ne répond pas" });
  }
});

// Publie un message
// Le pseudo est réservé au premier navigateur qui l'utilise : il reçoit une clé secrète
// qu'il devra renvoyer à chaque message.
app.post("/messages", async (req, res) => {
  const pseudo = typeof req.body?.pseudo === "string" ? req.body.pseudo.trim() : "";
  const texte = typeof req.body?.texte === "string" ? req.body.texte.trim() : "";
  const cle = req.body?.cle;

  if (pseudo.length < 3 || pseudo.length > 20) {
    return res.status(400).json({ erreur: "Ton pseudo doit faire entre 3 et 20 caractères" });
  }
  if (texte.length === 0) {
    return res.status(400).json({ erreur: "Écris quelque chose avant d'envoyer" });
  }
  if (texte.length > 500) {
    return res.status(400).json({ erreur: "Ton message dépasse 500 caractères" });
  }

  try {
    let nouvelleCle = null;

    // On cherche le pseudo, sans tenir compte des majuscules ("Léo" = "léo")
    let resultat = await pool.query(
      "SELECT id, pseudo, cle_hash FROM pseudos WHERE LOWER(pseudo) = LOWER($1)",
      [pseudo]
    );

    if (resultat.rows.length === 0) {
      // Pseudo libre : on le réserve pour ce navigateur
      nouvelleCle = crypto.randomBytes(32).toString("hex");
      resultat = await pool.query(
        "INSERT INTO pseudos (pseudo, cle_hash) VALUES ($1, $2) RETURNING id, pseudo",
        [pseudo, empreinte(nouvelleCle)]
      );
    } else if (!cleValide(cle, resultat.rows[0].cle_hash)) {
      // Pseudo déjà réservé par un autre navigateur
      return res.status(409).json({ erreur: "Ce pseudo est déjà pris, choisis-en un autre" });
    }

    const auteur = resultat.rows[0];
    const message = await pool.query(
      "INSERT INTO messages (pseudo_id, texte) VALUES ($1, $2) RETURNING id, texte, cree_le",
      [auteur.id, texte]
    );

    res.status(201).json({
      message: { ...message.rows[0], pseudo: auteur.pseudo },
      cle: nouvelleCle, // envoyée une seule fois, à la réservation
    });
  } catch (erreur) {
    // Deux personnes réservent le même pseudo au même instant
    if (erreur.code === "23505") {
      return res.status(409).json({ erreur: "Ce pseudo est déjà pris, choisis-en un autre" });
    }
    console.error(erreur.message);
    res.status(500).json({ erreur: "Le message n'a pas pu être enregistré" });
  }
});

// Requête mal formée (JSON cassé...) : réponse claire au lieu d'une page d'erreur
app.use((erreur, req, res, next) => {
  res.status(400).json({ erreur: "Requête invalide" });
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
