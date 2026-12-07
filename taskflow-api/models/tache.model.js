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
    "INSERT INTO taches (titre, categorie_id, utilisateur_id, latitude, longitude, adresse, date_echeance) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [
      tache.titre,
      tache.categorie_id,
      tache.utilisateur_id,
      tache.latitude ?? null,
      tache.longitude ?? null,
      tache.adresse ?? null,
      tache.date_echeance ?? null,
    ],
  );
  return result.insertId;
};

exports.update = async (id, tache) => {
  const champs = [];
  const valeurs = [];
  for (const cle of [
    "titre",
    "terminee",
    "date_echeance",
    "latitude",
    "longitude",
    "adresse",
  ]) {
    if (tache[cle] !== undefined) {
      champs.push(`${cle} = ?`);
      valeurs.push(tache[cle]);
    }
  }
  if (champs.length === 0) return 0;
  const [result] = await pool.query(
    `UPDATE taches SET ${champs.join(", ")} WHERE id = ?`,
    [...valeurs, id],
  );
  return result.affectedRows;
};

exports.updatePhoto = async (id, photoUrl) => {
  const [result] = await pool.query(
    "UPDATE taches SET photo_url = ? WHERE id = ?",
    [photoUrl, id],
  );
  return result.affectedRows;
};

exports.delete = async (id) => {
  const [result] = await pool.query("DELETE FROM taches WHERE id = ?", [id]);
  return result.affectedRows;
};
