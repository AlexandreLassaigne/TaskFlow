const fs = require("fs");
const path = require("path");
const multer = require("multer");

const dossier = path.join(__dirname, "..", "uploads");
fs.mkdirSync(dossier, { recursive: true });

const stockage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, dossier),
  filename: (req, file, cb) =>
    cb(
      null,
      `tache-${req.params.id}-${Date.now()}${path.extname(file.originalname) || ".jpg"}`,
    ),
});

module.exports = multer({
  storage: stockage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    file.mimetype.startsWith("image/")
      ? cb(null, true)
      : cb(new Error("Seules les images sont acceptées")),
});
