const router = require("express").Router();
const Book = require("../models/Book");
const { requireLogin } = require("../middleware/auth");

router.use(requireLogin);

// Every query includes userId, so users only touch their own books
router.get("/", async (req, res) => {
  res.json(await Book.find({ userId: req.user._id }).sort({ createdAt: -1 }));
});

router.post("/", async (req, res) => {
  const { olKey, title, author, year, coverId } = req.body;
  const book = await Book.create({ userId: req.user._id, olKey, title, author, year, coverId });
  res.status(201).json(book);
});

router.put("/:id", async (req, res) => {
  const changes = {};
  for (const field of ["status", "rating", "notes"]) {
    if (req.body[field] !== undefined) changes[field] = req.body[field];
  }
  const book = await Book.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    changes,
    { returnDocument: "after", runValidators: true }
  );
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});

router.delete("/:id", async (req, res) => {
  const book = await Book.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json({ message: "Removed" });
});

module.exports = router;
