// Sends through Brevo's web API. Without a key, the link is printed for testing.
async function sendResetEmail(to, link) {
  if (!process.env.BREVO_API_KEY) {
    if (process.env.NODE_ENV !== "production") console.log("Reset link for " + to + ": " + link);
    return;
  }
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      sender: { name: "My Bookshelf", email: process.env.EMAIL_FROM },
      to: [{ email: to }],
      subject: "Reset your password",
      textContent: "Open this link within 30 minutes to choose a new password:\n" + link
    })
  });
  if (!res.ok) console.log("Email failed with status " + res.status);
}

module.exports = sendResetEmail;
