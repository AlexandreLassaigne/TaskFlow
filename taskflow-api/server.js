require("dotenv").config();

const express = require("express");
const cors = require("cors");
const tachesRouter = require("./routes/taches");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "API TaskFlow en ligne" });
});

app.use("/api/taches", tachesRouter);

app.listen(process.env.PORT || 3000, () => {
  console.log("API TaskFlow démarrée");
});
