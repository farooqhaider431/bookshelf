const router = require("express").Router();
const User = require("../models/User");
const Book = require("../models/Book");

router.get("/", async (req, res) => {
  res.json(await User.find({ shelfPublic: true, blocked: false }).select("name"));
});

router.get("/:userId", async (req, res) => {
  const user = await User.findOne({ _id: req.params.userId, shelfPublic: true, blocked: false });
  if (!user) return res.status(404).json({ error: "Shelf not found" });
  // Notes are private, so they are left out
  const books = await Book.find({ userId: user._id }).select("title author year coverId status rating");
  res.json({ name: user.name, books });
});

module.exports = router;
