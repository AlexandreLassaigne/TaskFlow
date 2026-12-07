const { WebSocketServer, WebSocket } = require("ws");

let wss = null;

function initRealTime(serveur) {
  wss = new WebSocketServer({ server: serveur });
  wss.on("connection", (socket) => {
    console.log(`[serveur] client connecté (${wss.clients.size} au total)`);
    socket.on("close", () =>
      console.log(`[serveur] client déconnecté (${wss.clients.size} au total)`),
    );
  });
  console.log("[serveur] WebSocket prêt");
}

function diffuser(evenement) {
  if (!wss) return;
  const message = JSON.stringify(evenement);
  wss.clients.forEach((c) => {
    if (c.readyState === WebSocket.OPEN) c.send(message);
  });
  console.log(
    `[serveur] « ${evenement.type} » → diffusion à ${wss.clients.size} clients`,
  );
}

module.exports = { initRealTime, diffuser };
