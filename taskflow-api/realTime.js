const { WebSocketServer, WebSocket } = require("ws");

const jwt = require("jsonwebtoken");

let wss = null;

// Démarre le serveur WebSocket et associe chaque connexion à l'utilisateur de son token.
function initRealTime(server) {
  wss = new WebSocketServer({ server: server });
  wss.on("connection", (socket, req) => {
    const token = new URL(req.url, "http://localhost").searchParams.get(
      "token",
    );
    try {
      socket.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    } catch {
      socket.close();
    }
  });
}

// Envoie un événement temps réel à toutes les connexions ouvertes d'un utilisateur.
function broadcast(event, userId) {
  if (!wss) return;
  const message = JSON.stringify(event);
  wss.clients.forEach((c) => {
    if (c.readyState === WebSocket.OPEN && c.userId === userId) c.send(message);
  });
}

module.exports = { initRealTime, broadcast };
