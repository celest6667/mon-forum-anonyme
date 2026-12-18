const path = require("path");
const express = require("express");

const app = express();
const PORT = 3000;
const API_URL = process.env.API_URL || "http://api:3000";

app.use(express.static(path.join(__dirname, "..", "public")));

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
