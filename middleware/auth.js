const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function requireLogin(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  let data;
  try {
    data = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ error: "Please sign in" });
  }
  const user = await User.findById(data.id);
  if (!user || user.blocked) return res.status(403).json({ error: "Account not available" });
  req.user = user;
  next();
}

function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Admins only" });
  next();
}

module.exports = { requireLogin, requireAdmin };
