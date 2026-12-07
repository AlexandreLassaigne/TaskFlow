const express = require("express");
const router = express.Router();
const TacheModel = require("../models/tache.model");
const upload = require("../middlewares/upload");
const { diffuser } = require("../realTime");

router.get("/", async (req, res) => {
  try {
    const taches = await TacheModel.getAllTaches();
    res.json(taches);
  } catch (erreur) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const tache = await TacheModel.getById(id);
    if (!tache) {
      return res.status(404).json({ message: "Tâche introuvable" });
    }
    res.json(tache);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { titre, utilisateur_id } = req.body;
    if (!titre || !utilisateur_id) {
      return res.status(400).json({ message: "Champs manquants" });
    }
    const resultat = await TacheModel.create(req.body);
    const tache = await TacheModel.getById(resultat);
    diffuser({ type: "tache_creee", tache });
    res.status(201).json(tache);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" + error });
  }
});

router.post("/:id/photo", (req, res) => {
  upload.single("photo")(req, res, async (erreur) => {
    if (erreur) {
      const message =
        erreur.code === "LIMIT_FILE_SIZE"
          ? "Fichier trop lourd (5 Mo max)"
          : erreur.message;
      return res.status(400).json({ message });
    }
    if (!req.file)
      return res.status(400).json({ message: "Aucune photo reçue" });
    try {
      const photo_url = `/uploads/${req.file.filename}`;
      const resultat = await TacheModel.updatePhoto(req.params.id, photo_url);
      if (resultat === 0)
        return res.status(404).json({ message: "Tâche non trouvée" });
      const tache = await TacheModel.getById(req.params.id);
      diffuser({ type: "tache_modifiee", tache });
      res.json({ photo_url });
    } catch (error) {
      res.status(500).json({ message: "Erreur serveur " + error });
    }
  });
});

router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const resultat = await TacheModel.update(id, req.body);
    if (resultat === 0) {
      return res.status(404).json({ message: "Tâche non trouvée" });
    }
    const tache = await TacheModel.getById(id);
    diffuser({ type: "tache_modifiee", tache });
    res.json(tache);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" + error });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const resultat = await TacheModel.delete(id);
    if (resultat === 0) {
      return res.status(404).json({ message: "Tâche non trouvée" });
    }
    diffuser({ type: "tache_supprimee", tache: { id: Number(id) } });
    res.json({ message: "Tâche supprimée" + resultat });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" + error });
  }
});

module.exports = router;
