require("dotenv").config();

const http = require("http");
const path = require("path");
const express = require("express");
const cors = require("cors");
const authRouter = require("./routes/auth");
const tasksRouter = require("./routes/tasks");
const { initRealTime } = require("./realTime");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Indique que l'API est en ligne (route de test).
app.get("/", (req, res) => {
  res.json({ message: "API TaskFlow en ligne" });
});

app.use("/api", authRouter);
app.use("/api/taches", tasksRouter);

const server = http.createServer(app);
initRealTime(server);

server.listen(process.env.PORT || 3000, () => {
  console.log("API TaskFlow démarrée");
});
