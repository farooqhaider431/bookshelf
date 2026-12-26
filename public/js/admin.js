requireLogin();

async function showAdmin() {
  var stats = await api("GET", "/admin/stats");
  var users = await api("GET", "/admin/users");

  el("stats").innerHTML = "<p>Users: " + stats.users + "<br>Saved books: " + stats.books + "</p>" +
    "<h3>Most saved books</h3><ol>" + stats.topBooks.map(function (b) {
      return "<li>" + clean(b.title) + " (" + b.saves + ")</li>";
    }).join("") + "</ol>";

  el("users").innerHTML = "<tr><th>Name</th><th>Email</th><th>Books</th><th>Actions</th></tr>";
  users.forEach(function (u) {
    var row = el("users").insertRow();
    row.innerHTML = "<td>" + clean(u.name) + "</td><td>" + clean(u.email) + "</td><td>" + u.books + "</td>" +
      '<td><button class="block">' + (u.blocked ? "Unblock" : "Block") + '</button> <button class="delete">Delete</button></td>';
    row.querySelector(".block").onclick = function () { change("PATCH", "/admin/users/" + u._id + "/block"); };
    row.querySelector(".delete").onclick = function () {
      if (confirm("Delete " + u.name + " and their books?")) change("DELETE", "/admin/users/" + u._id);
    };
  });
}

async function change(method, url) {
  try {
    await api(method, url);
    await showAdmin();
  } catch (err) {
    say(err.message);
  }
}

if (user) showAdmin().catch(function (err) { say(err.message); });
