const pool = require("../db");

const SELECT_TASK =
  "SELECT taches.*, categories.nom AS categorie, categories.couleur AS categorie_couleur FROM taches LEFT JOIN categories ON taches.categorie_id = categories.id";

// Récupère toutes les tâches d'un utilisateur avec leur catégorie, de la plus récente à la plus ancienne.
exports.getAllTasks = async (userId) => {
  const [result] = await pool.query(
    `${SELECT_TASK} WHERE taches.utilisateur_id = ? ORDER BY taches.date_creation DESC`,
    [userId],
  );
  return result;
};

// Récupère une tâche par son id, seulement si elle appartient à l'utilisateur.
exports.getById = async (id, userId) => {
  const [result] = await pool.query(
    `${SELECT_TASK} WHERE taches.id = ? AND taches.utilisateur_id = ?`,
    [id, userId],
  );
  return result[0];
};

// Insère une nouvelle tâche pour l'utilisateur et renvoie son id.
exports.create = async (task, userId) => {
  const [result] = await pool.query(
    "INSERT INTO taches (titre, categorie_id, utilisateur_id, latitude, longitude, adresse, date_echeance) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [
      task.titre,
      task.categorie_id,
      userId,
      task.latitude ?? null,
      task.longitude ?? null,
      task.adresse ?? null,
      task.date_echeance ?? null,
    ],
  );
  return result.insertId;
};

// Met à jour les champs fournis d'une tâche de l'utilisateur et renvoie le nombre de lignes modifiées.
exports.update = async (id, task, userId) => {
  const fields = [];
  const values = [];
  for (const key of [
    "titre",
    "terminee",
    "date_echeance",
    "latitude",
    "longitude",
    "adresse",
  ]) {
    if (task[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(task[key]);
    }
  }
  if (fields.length === 0) return 0;
  const [result] = await pool.query(
    `UPDATE taches SET ${fields.join(", ")} WHERE id = ? AND utilisateur_id = ?`,
    [...values, id, userId],
  );
  return result.affectedRows;
};

// Enregistre l'URL de la photo d'une tâche de l'utilisateur.
exports.updatePhoto = async (id, photoUrl, userId) => {
  const [result] = await pool.query(
    "UPDATE taches SET photo_url = ? WHERE id = ? AND utilisateur_id = ?",
    [photoUrl, id, userId],
  );
  return result.affectedRows;
};

// Supprime une tâche de l'utilisateur et renvoie le nombre de lignes supprimées.
exports.delete = async (id, userId) => {
  const [result] = await pool.query(
    "DELETE FROM taches WHERE id = ? AND utilisateur_id = ?",
    [id, userId],
  );
  return result.affectedRows;
};
