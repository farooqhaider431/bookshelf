const router = require("express").Router();
const User = require("../models/User");
const Book = require("../models/Book");

router.get("/", async (req, res) => {
  res.json(await User.find({ shelfPublic: true, blocked: false }).select("name"));
});

// Most saved books, counted from public shelves only. Must stay above /:userId
router.get("/popular", async (req, res) => {
  const readers = await User.find({ shelfPublic: true, blocked: false }).select("_id");
  const books = await Book.find({ userId: { $in: readers.map((r) => r._id) } })
    .select("olKey title author year coverId").lean();

  const counts = {};
  for (const book of books) {
    if (!counts[book.olKey]) counts[book.olKey] = { ...book, saves: 0 };
    counts[book.olKey].saves++;
  }
  res.json(Object.values(counts).sort((a, b) => b.saves - a.saves).slice(0, 6));
});

router.get("/:userId", async (req, res) => {
  const user = await User.findOne({ _id: req.params.userId, shelfPublic: true, blocked: false });
  if (!user) return res.status(404).json({ error: "Shelf not found" });
  // Notes are private, so they are left out
  const books = await Book.find({ userId: user._id }).select("olKey title author year coverId status rating");
  res.json({ name: user.name, books });
});

module.exports = router;
