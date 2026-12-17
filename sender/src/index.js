// Sender : permet d'écrire des messages sur le forum.
// Le navigateur ne peut pas joindre l'API (coupée d'Internet) : ce serveur sert de relais.
const path = require("path");
const express = require("express");

const app = express();
const PORT = 3000;
const API_URL = process.env.API_URL || "http://api:3000";

app.use(express.json());

// La page et ses fichiers (HTML, CSS, JavaScript)
app.use(express.static(path.join(__dirname, "..", "public")));

// Relais : transmet la demande à l'API et renvoie sa réponse
async function relayer(res, chemin, options = {}) {
  try {
    const reponse = await fetch(API_URL + chemin, { ...options, signal: AbortSignal.timeout(3000) });
    res.status(reponse.status).json(await reponse.json());
  } catch (erreur) {
    res.status(503).json({ erreur: "Le forum ne répond pas, réessaie dans un instant" });
  }
}

app.get("/api/sante", (req, res) => relayer(res, "/sante"));

app.post("/api/messages", (req, res) =>
  relayer(res, "/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req.body ?? {}),
  })
);

// Requête mal formée (JSON cassé...) : réponse claire au lieu d'une page d'erreur
app.use((erreur, req, res, next) => {
  res.status(400).json({ erreur: "Requête invalide" });
});

app.listen(PORT, () => console.log(`Sender prêt sur le port ${PORT}`));
