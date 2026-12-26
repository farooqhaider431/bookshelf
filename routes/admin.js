const router = require("express").Router();
const User = require("../models/User");
const Book = require("../models/Book");
const { requireLogin, requireAdmin } = require("../middleware/auth");

router.use(requireLogin, requireAdmin);

router.get("/users", async (req, res) => {
  const users = await User.find({ role: "user" }).select("name email blocked").lean();
  for (const user of users) {
    user.books = await Book.countDocuments({ userId: user._id });
  }
  res.json(users);
});

router.patch("/users/:id/block", async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: "user" });
  if (!user) return res.status(404).json({ error: "User not found" });
  user.blocked = !user.blocked;
  await user.save();
  res.json({ blocked: user.blocked });
});

router.delete("/users/:id", async (req, res) => {
  const user = await User.findOneAndDelete({ _id: req.params.id, role: "user" });
  if (!user) return res.status(404).json({ error: "User not found" });
  await Book.deleteMany({ userId: user._id });
  res.json({ message: "User deleted" });
});

router.get("/stats", async (req, res) => {
  const topBooks = await Book.aggregate([
    { $group: { _id: "$olKey", title: { $first: "$title" }, saves: { $sum: 1 } } },
    { $sort: { saves: -1 } },
    { $limit: 5 }
  ]);
  res.json({
    users: await User.countDocuments({ role: "user" }),
    books: await Book.countDocuments(),
    topBooks
  });
});

module.exports = router;
