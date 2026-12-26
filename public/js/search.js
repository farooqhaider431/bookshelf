var latest = 0;
var query = "";
var page = 1;

async function loadPage() {
  var request = latest;
  el("more").hidden = true;
  say("Loading books...");
  var books = await api("GET", "/search?q=" + encodeURIComponent(query) + "&page=" + page);
  if (request !== latest) return; // a newer search has started
  say(books.length || page > 1 ? "" : "No books found. Try another title or author.");
  books.forEach(function (book) { addBookCard(el("results"), book); });
  el("more").hidden = books.length < 12;
}

function loadBooks(text, heading) {
  latest++;
  query = text;
  page = 1;
  el("heading").textContent = heading;
  el("results").innerHTML = "";
  return loadPage();
}

// Books to browse before searching
function explore() {
  var topic = location.hash.slice(1) || "fiction";
  loadBooks("subject:" + topic, "Explore " + topic).catch(function (err) { say(err.message); });
}

el("more").onclick = function () {
  page++;
  loadPage().catch(function (err) {
    page--;
    el("more").hidden = false;
    say(err.message);
  });
};

onSubmit(function () {
  return loadBooks(el("query").value, "Search results");
});

window.onhashchange = explore;
explore();
