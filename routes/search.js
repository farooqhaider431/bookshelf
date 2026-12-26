const router = require("express").Router();
const searchBooks = require("../services/openLibrary");

router.get("/", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) return res.status(400).json({ error: "Type something to search" });
  try {
    res.json(await searchBooks(q));
  } catch (err) {
    res.status(502).json({ error: "Search is not available right now" });
  }
});

module.exports = router;
