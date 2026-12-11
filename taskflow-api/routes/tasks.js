const express = require("express");
const router = express.Router();
const TaskModel = require("../models/task.model");
const upload = require("../middlewares/upload");
const { broadcast } = require("../realTime");
const verifyToken = require("../middlewares/auth");

// Renvoie la liste des tâches de l'utilisateur connecté.
router.get("/", verifyToken, async (req, res) => {
  try {
    const tasks = await TaskModel.getAllTasks(req.userId);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Renvoie une tâche de l'utilisateur connecté, ou 404 si elle n'existe pas ou ne lui appartient pas.
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const task = await TaskModel.getById(id, req.userId);
    if (!task) {
      return res.status(404).json({ message: "Tâche introuvable" });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Crée une tâche pour l'utilisateur connecté et la diffuse en temps réel.
router.post("/", verifyToken, async (req, res) => {
  try {
    const { titre } = req.body;
    if (!titre) {
      return res.status(400).json({ message: "Champs manquants" });
    }
    const result = await TaskModel.create(req.body, req.userId);
    const task = await TaskModel.getById(result, req.userId);
    broadcast({ type: "tache_creee", task }, req.userId);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Reçoit une photo, l'enregistre sur le serveur et l'associe à la tâche.
router.post("/:id/photo", verifyToken, (req, res) => {
  upload.single("photo")(req, res, async (error) => {
    if (error) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "Fichier trop lourd (5 Mo max)"
          : error.message;
      return res.status(400).json({ message });
    }
    if (!req.file)
      return res.status(400).json({ message: "Aucune photo reçue" });
    try {
      const photoUrl = `/uploads/${req.file.filename}`;
      const result = await TaskModel.updatePhoto(
        req.params.id,
        photoUrl,
        req.userId,
      );
      if (result === 0)
        return res.status(404).json({ message: "Tâche non trouvée" });
      const task = await TaskModel.getById(req.params.id, req.userId);
      broadcast({ type: "tache_modifiee", task }, req.userId);
      res.json({ photo_url: photoUrl });
    } catch (error) {
      res.status(500).json({ message: "Erreur serveur" });
    }
  });
});

// Modifie une tâche de l'utilisateur connecté et diffuse la modification.
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await TaskModel.update(id, req.body, req.userId);
    if (result === 0) {
      return res.status(404).json({ message: "Tâche non trouvée" });
    }
    const task = await TaskModel.getById(id, req.userId);
    broadcast({ type: "tache_modifiee", task }, req.userId);
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Supprime une tâche de l'utilisateur connecté et diffuse la suppression.
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await TaskModel.delete(id, req.userId);
    if (result === 0) {
      return res.status(404).json({ message: "Tâche non trouvée" });
    }
    broadcast(
      { type: "tache_supprimee", task: { id: Number(id) } },
      req.userId,
    );
    res.json({ message: "Tâche supprimée" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
