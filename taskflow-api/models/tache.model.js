const pool = require("../db");

exports.getAllTaches = async () => {
  const [result] = await pool.query(
    "SELECT taches.*, categories.nom AS categorie, categories.couleur AS categorie_couleur FROM taches LEFT JOIN categories ON taches.categorie_id = categories.id ORDER BY taches.date_creation DESC",
  );
  return result;
};

exports.getById = async (id) => {
  const [result] = await pool.query("SELECT * FROM taches WHERE id = ?", [id]);
  return result[0];
};

exports.create = async (tache) => {
  const [result] = await pool.query(
    "INSERT INTO taches (titre, categorie_id, utilisateur_id) VALUES (?, ?, ?)",
    [tache.titre, tache.categorie_id, tache.utilisateur_id],
  );
  return result.insertId;
};

exports.update = async (id, tache) => {
  const [result] = await pool.query(
    "UPDATE taches SET terminee = ? WHERE id = ?",
    [tache.terminee, id],
  );
  return result.affectedRows;
};

exports.delete = async (id) => {
  const [result] = await pool.query("DELETE FROM taches WHERE id = ?", [id]);
  return result.affectedRows;
};
