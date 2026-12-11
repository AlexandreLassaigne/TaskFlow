const jwt = require("jsonwebtoken");

// Vérifie le token JWT de l'en-tête Authorization et place l'id de l'utilisateur dans req.userId.
function verifyToken(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: "Token manquant" });

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ message: "Token invalide" });
  }
}

module.exports = verifyToken;
