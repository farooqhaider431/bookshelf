// With the server running: npm test
require("dotenv").config();
const base = "http://localhost:" + (process.env.PORT || 3000) + "/api";

async function call(label, expected, method, url, body, token) {
  const res = await fetch(base + url, {
    method,
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: body ? JSON.stringify(body) : undefined
  });
  console.log((res.status === expected ? "PASS " : "FAIL " + res.status + " ") + label);
  return res.json().catch(() => ({}));
}

async function main() {
  const login = { name: "Test", email: "test" + Date.now() + "@example.com", password: "secret123" };
  const { token } = await call("sign up", 201, "POST", "/auth/signup", login);
  await call("sign in", 200, "POST", "/auth/login", login);
  await call("search (needs internet)", 200, "GET", "/search?q=dune");
  const book = await call("add book", 201, "POST", "/books", { olKey: "/works/test", title: "Test book" }, token);
  await call("no duplicate book", 409, "POST", "/books", { olKey: "/works/test", title: "Test book" }, token);
  await call("update book", 200, "PUT", "/books/" + book._id, { status: "read", rating: 4 }, token);
  await call("list books", 200, "GET", "/books", null, token);
  await call("make shelf public", 200, "PUT", "/me", { shelfPublic: true }, token);
  await call("public shelves", 200, "GET", "/shelves");
  await call("remove book", 200, "DELETE", "/books/" + book._id, null, token);
  await call("forgot password", 200, "POST", "/auth/forgot", { email: login.email });
  await call("user cannot open admin", 403, "GET", "/admin/users", null, token);

  if (process.env.ADMIN_EMAIL) {
    const admin = await call("admin sign in", 200, "POST", "/auth/login",
      { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
    const users = await call("admin users", 200, "GET", "/admin/users", null, admin.token);
    await call("admin stats", 200, "GET", "/admin/stats", null, admin.token);
    const me = users.find((u) => u.email === login.email);
    await call("admin block", 200, "PATCH", "/admin/users/" + me._id + "/block", null, admin.token);
    await call("blocked user stopped", 403, "GET", "/books", null, token);
    await call("admin delete", 200, "DELETE", "/admin/users/" + me._id, null, admin.token);
  }
}

main().catch((err) => console.log("Is the server running? " + err.message));
