const pool = require("../db");

// Récupère un utilisateur à partir de son email.
exports.findByEmail = async (email) => {
  const [result] = await pool.query(
    "SELECT * FROM utilisateurs WHERE email = ?",
    [email],
  );
  return result[0];
};

// Insère un nouvel utilisateur avec son mot de passe haché et renvoie son id.
exports.create = async ({ name, email, passwordHash }) => {
  const [result] = await pool.query(
    "INSERT INTO utilisateurs (nom, email, mot_de_passe) VALUES (?, ?, ?)",
    [name, email, passwordHash],
  );
  return result.insertId;
};
