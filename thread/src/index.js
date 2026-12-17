// Thread : affiche les messages du forum.
// Le navigateur ne peut pas joindre l'API (coupée d'Internet) : ce serveur sert de relais.
const path = require("path");
const express = require("express");

const app = express();
const PORT = 3000;
const API_URL = process.env.API_URL || "http://api:3000";

// La page et ses fichiers (HTML, CSS, JavaScript)
app.use(express.static(path.join(__dirname, "..", "public")));

// Relais : transmet la demande à l'API et renvoie sa réponse
async function relayer(res, chemin) {
  try {
    const reponse = await fetch(API_URL + chemin, { signal: AbortSignal.timeout(3000) });
    res.status(reponse.status).json(await reponse.json());
  } catch (erreur) {
    res.status(503).json({ erreur: "Le forum ne répond pas" });
  }
}

app.get("/api/sante", (req, res) => relayer(res, "/sante"));
app.get("/api/messages", (req, res) => relayer(res, "/messages"));

app.listen(PORT, () => console.log(`Thread prêt sur le port ${PORT}`));
