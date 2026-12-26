const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { requireLogin } = require("../middleware/auth");

router.use(requireLogin);

function profile(user) {
  return { name: user.name, email: user.email, role: user.role, shelfPublic: user.shelfPublic };
}

router.get("/", (req, res) => res.json(profile(req.user)));

router.put("/", async (req, res) => {
  const { name, shelfPublic, currentPassword, newPassword } = req.body;
  if (name !== undefined) req.user.name = String(name);
  if (shelfPublic !== undefined) req.user.shelfPublic = shelfPublic;
  if (newPassword) {
    const ok = await bcrypt.compare(String(currentPassword || ""), req.user.passwordHash);
    if (!ok || String(newPassword).length < 6) {
      return res.status(400).json({ error: "Check your current password. The new one needs 6 or more characters" });
    }
    req.user.passwordHash = await bcrypt.hash(String(newPassword), 10);
  }
  await req.user.save();
  res.json(profile(req.user));
});

module.exports = router;
