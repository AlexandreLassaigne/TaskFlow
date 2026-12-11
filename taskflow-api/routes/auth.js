const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const UserModel = require("../models/user.model");

const router = express.Router();

// Vérifie que le mot de passe est une chaîne d'au moins 8 caractères.
function isValidPassword(password) {
  return typeof password === "string" && password.length >= 8;
}

// Crée un compte après avoir validé les champs et haché le mot de passe avec bcrypt.
router.post("/inscription", async (req, res) => {
  try {
    const { nom: name, email, mot_de_passe: password } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: "Champs manquants" });
    }
    if (!isValidPassword(password)) {
      return res
        .status(400)
        .json({ message: "Mot de passe trop court (8 caractères min.)" });
    }
    if (await UserModel.findByEmail(email)) {
      return res.status(409).json({ message: "Cet email est déjà utilisé" });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const id = await UserModel.create({ name, email, passwordHash });
    res.status(201).json({ id, nom: name });
  } catch {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Vérifie l'email et le mot de passe puis renvoie un token JWT valable 7 jours.
router.post("/connexion", async (req, res) => {
  try {
    const { email, mot_de_passe: password } = req.body;
    const user = await UserModel.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }
    const passwordMatches = await bcrypt.compare(
      password ?? "",
      user.mot_de_passe,
    );
    if (!passwordMatches) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );
    res.json({
      token,
      utilisateur: { id: user.id, nom: user.nom, email: user.email },
    });
  } catch {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
