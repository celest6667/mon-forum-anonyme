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

async function demarrer() {
  await attendreLaBase();
  await creerTables();
  app.listen(PORT, () => console.log(`API prête sur le port ${PORT}`));
}

demarrer().catch((erreur) => {
  console.error(erreur.message);
  process.exit(1);
});
