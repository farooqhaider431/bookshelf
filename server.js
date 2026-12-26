const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();
const express = require("express");
const path = require("path");
const connectDB = require("./config/db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Start the server only after the database connects
connectDB()
  .then(() => {
    app.listen(PORT, () => console.log("Server running on http://localhost:" + PORT));
  })
  .catch((err) => {
    console.log("Database connection failed: " + err.message);
    process.exit(1);
  });
