const express = require("express");
const router = express.Router();
const TacheModel = require("../models/tache.model");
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
    const { titre, utilisateur_id, categorie_id } = req.body;
    if (!titre || !utilisateur_id) {
      return res.status(400).json({ message: "Champs manquants" });
    }
    const resultat = await TacheModel.create(req.body);
    res.status(201).json({ id: resultat, titre });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" + error });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const resultat = await TacheModel.update(id, req.body);
    if (resultat === 0) {
      return res.status(404).json({ message: "Tâche non trouvée" });
    }
    res.json({ message: "Tâche mise à jour" + resultat });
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
    res.json({ message: "Tâche supprimée" + resultat });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" + error });
  }
});

module.exports = router;
