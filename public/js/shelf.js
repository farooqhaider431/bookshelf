requireLogin();

var labels = { want: "Want to read", reading: "Reading", read: "Read" };

function option(value, label, selected) {
  return '<option value="' + value + '"' + (value == selected ? " selected" : "") + ">" + label + "</option>";
}

async function showBooks() {
  var filter = location.hash.slice(1) || "all";
  var books = (await api("GET", "/books")).filter(function (b) {
    return filter === "all" || b.status === filter;
  });
  el("books").innerHTML = books.length ? "" : '<p>No books here yet. <a href="search.html">Search for one</a>.</p>';
  books.forEach(showBook);
}

function showBook(book) {
  var statuses = Object.keys(labels).map(function (key) { return option(key, labels[key], book.status); }).join("");
  var ratings = option(0, "Not rated", book.rating);
  for (var i = 1; i <= 5; i++) ratings += option(i, i + " of 5", book.rating);

  var div = document.createElement("div");
  div.className = "book";
  div.innerHTML = bookHtml(book,
    'Status: <select class="status">' + statuses + '</select> Rating: <select class="rating">' + ratings + "</select>" +
    '<textarea rows="2" maxlength="2000" placeholder="Your notes">' + clean(book.notes) + "</textarea>" +
    '<button class="save">Save changes</button> <button class="remove">Remove</button>');

  div.querySelector(".save").onclick = async function () {
    try {
      await api("PUT", "/books/" + book._id, {
        status: div.querySelector(".status").value,
        rating: Number(div.querySelector(".rating").value),
        notes: div.querySelector("textarea").value
      });
      await showBooks();
      say("Saved.");
    } catch (err) {
      say(err.message);
    }
  };

  div.querySelector(".remove").onclick = async function () {
    if (!confirm("Remove this book?")) return;
    try {
      await api("DELETE", "/books/" + book._id);
      await showBooks();
    } catch (err) {
      say(err.message);
    }
  };

  el("books").appendChild(div);
}

function load() {
  showBooks().catch(function (err) { say(err.message); });
}
window.onhashchange = load;
if (user) load();
