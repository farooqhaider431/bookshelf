var id = new URLSearchParams(location.search).get("id");
say("Loading book...");

api("GET", "/search/work/" + encodeURIComponent(id)).then(function (book) {
  say("");
  var about = "<p>" + clean(book.description || "No description available.").replace(/\n/g, "<br>") + "</p>";
  if (book.subjects.length) about += '<p class="meta">Subjects: ' + clean(book.subjects.join(", ")) + "</p>";
  var label = "View on Open Library";
  if (book.access === "public") label = "Read free on Open Library";
  if (book.access === "borrowable") label = "Borrow on Open Library";
  about += '<p><a href="https://openlibrary.org' + clean(book.olKey) +
    '" target="_blank" rel="noopener">' + label + "</a></p>";
  addBookCard(el("book"), {
    olKey: book.olKey, title: book.title, author: book.author, year: book.year, coverId: book.coverId
  }, about);
}).catch(function (err) { say(err.message); });
