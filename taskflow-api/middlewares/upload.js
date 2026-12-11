const fs = require("fs");
const path = require("path");
const multer = require("multer");

const uploadDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

// Configure l'enregistrement des photos sur le disque du serveur.
const storage = multer.diskStorage({
  // Indique le dossier où enregistrer la photo reçue.
  destination: (req, file, cb) => cb(null, uploadDir),
  // Génère un nom de fichier unique à partir de l'id de la tâche et de l'heure d'envoi.
  filename: (req, file, cb) =>
    cb(
      null,
      `tache-${req.params.id}-${Date.now()}${path.extname(file.originalname) || ".jpg"}`,
    ),
});

// Middleware multer qui reçoit une photo de 5 Mo maximum et refuse les fichiers qui ne sont pas des images.
module.exports = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  // Accepte le fichier seulement si c'est une image.
  fileFilter: (req, file, cb) =>
    file.mimetype.startsWith("image/")
      ? cb(null, true)
      : cb(new Error("Seules les images sont acceptées")),
});
