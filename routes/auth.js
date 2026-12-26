const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const sendResetEmail = require("../services/email");

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function loginReply(user) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
  return { token, user: { name: user.name, email: user.email, role: user.role } };
}

router.post("/signup", async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!name || !email.includes("@") || password.length < 6) {
    return res.status(400).json({ error: "Enter a name, an email and a password of 6 or more characters" });
  }
  if (await User.findOne({ email })) return res.status(409).json({ error: "Email already registered" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json(loginReply(user));
});

router.post("/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const user = await User.findOne({ email });
  const ok = user && await bcrypt.compare(String(req.body.password || ""), user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Wrong email or password" });
  if (user.blocked) return res.status(403).json({ error: "Your account is blocked" });
  res.json(loginReply(user));
});

router.post("/forgot", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const user = await User.findOne({ email });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    user.resetTokenHash = hashToken(token);
    user.resetExpires = Date.now() + 30 * 60 * 1000;
    await user.save();
    const base = process.env.APP_URL || "http://localhost:3000";
    await sendResetEmail(user.email, base + "/reset.html?token=" + token);
  }
  // Same reply either way, so nobody can check which emails are registered
  res.json({ message: "If that email is registered, a reset link has been sent" });
});

router.post("/reset", async (req, res) => {
  const password = String(req.body.password || "");
  if (password.length < 6) return res.status(400).json({ error: "Password needs 6 or more characters" });

  const user = await User.findOne({
    resetTokenHash: hashToken(String(req.body.token || "")),
    resetExpires: { $gt: Date.now() }
  });
  if (!user) return res.status(400).json({ error: "This link is invalid or has expired" });

  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetTokenHash = undefined;
  user.resetExpires = undefined;
  await user.save();
  res.json({ message: "Password changed" });
});

module.exports = router;
