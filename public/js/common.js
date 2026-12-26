// Used by every page: login data, API calls, header, menu and sidebar
var token = localStorage.getItem("token");
var user = JSON.parse(localStorage.getItem("user") || "null");

function el(id) {
  return document.getElementById(id);
}

// Makes text safe to put inside HTML
function clean(text) {
  return String(text == null ? "" : text).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function say(text) {
  el("message").innerHTML = text ? '<p class="notice">' + clean(text) + "</p>" : "";
}

async function api(method, url, body) {
  var headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  var res = await fetch("/api" + url, { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined });
  var data = await res.json().catch(function () { return {}; });
  if (!res.ok) {
    // The login is no longer valid
    if (token && (res.status === 401 || data.error === "Account not available")) logout();
    throw new Error(data.error || "Something went wrong");
  }
  return data;
}

function saveLogin(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
  location.href = data.user.role === "admin" ? "admin.html" : "shelf.html";
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  location.href = "login.html";
}

function requireLogin() {
  if (!user) location.href = "login.html";
}

function cover(coverId) {
  if (!coverId) return '<div class="cover"></div>';
  return '<img class="cover" alt="Book cover" src="https://covers.openlibrary.org/b/id/' + Number(coverId) + '-M.jpg">';
}

function bookHtml(book, extra) {
  var title = clean(book.title);
  var match = /^\/works\/(OL\d+W)$/.exec(book.olKey);
  if (match) title = '<a href="book.html?id=' + match[1] + '">' + title + "</a>";
  return cover(book.coverId) + '<div class="details"><h3>' + title + "</h3>" +
    '<p class="meta">by ' + clean(book.author) + (book.year ? ", " + clean(book.year) : "") + "</p>" + extra + "</div>";
}

// Draws a book with an "Add to shelf" button inside the box
function addBookCard(box, book, extra) {
  var div = document.createElement("div");
  div.className = "book";
  div.innerHTML = bookHtml(book, (extra || "") + (user ? "<button>Add to shelf</button>" : '<a href="login.html">Sign in to add</a>'));
  var button = div.querySelector("button");
  if (button) button.onclick = async function () {
    try {
      await api("POST", "/books", book);
      button.textContent = "Added";
      button.disabled = true;
    } catch (err) {
      say(err.message === "That already exists" ? "That book is already on your shelf." : err.message);
    }
  };
  box.appendChild(div);
}

function link(page, label) {
  var current = location.pathname.endsWith(page) || (page === "index.html" && location.pathname === "/");
  return '<a href="' + page + '"' + (current ? ' class="current"' : "") + ">" + label + "</a>";
}

function drawLayout() {
  var menu = link("index.html", "Home") + link("search.html", "Search");
  if (user) menu += link("shelf.html", "My Shelf") + link("profile.html", "Profile");
  if (user && user.role === "admin") menu += link("admin.html", "Admin");
  if (!user) menu += link("login.html", "Sign In") + link("signup.html", "Sign Up");

  el("header").innerHTML = "<h1>My Bookshelf</h1><p>a personal reading list</p>" +
    '<div id="menu">' + menu + "</div>";

  el("sidebar").innerHTML = (user
    ? '<div class="box"><h3>Welcome, ' + clean(user.name) + '</h3><a href="#" id="logout">Sign out</a></div>'
    : '<div class="box"><h3>Your shelf</h3><p><a href="signup.html">Create an account</a> to save books.</p></div>') +
    '<div class="box"><h3>About</h3><p>Search for a book, add it to your shelf, then rate it and write notes.</p></div>';

  if (user) el("logout").onclick = function (event) {
    event.preventDefault();
    logout();
  };
}

// Runs a form and shows any error at the top of the page
function onSubmit(action) {
  el("form").onsubmit = async function (event) {
    event.preventDefault();
    say("Please wait...");
    try {
      await action();
    } catch (err) {
      say(err.message);
    }
  };
}

drawLayout();
