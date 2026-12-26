const router = require("express").Router();
const { searchBooks, getBook } = require("../services/openLibrary");

router.get("/", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) return res.status(400).json({ error: "Type something to search" });
  const page = Math.max(1, parseInt(req.query.page) || 1);
  try {
    res.json(await searchBooks(q, page));
  } catch (err) {
    res.status(502).json({ error: "Search is not available right now" });
  }
});

router.get("/work/:id", async (req, res) => {
  if (!/^OL\d+W$/.test(req.params.id)) return res.status(400).json({ error: "Unknown book" });
  try {
    const book = await getBook(req.params.id);
    if (!book) return res.status(404).json({ error: "Book not found" });
    res.json(book);
  } catch (err) {
    res.status(502).json({ error: "Book details are not available right now" });
  }
});

module.exports = router;
