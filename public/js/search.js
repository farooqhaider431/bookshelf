var results = document.getElementById("results");
var message = document.getElementById("message");

function say(text) {
  message.innerHTML = '<p class="notice">' + clean(text) + "</p>";
}

document.getElementById("searchForm").onsubmit = function (event) {
  event.preventDefault();
  results.innerHTML = "";
  say("Searching...");

  var q = encodeURIComponent(document.getElementById("query").value);
  // Later this becomes: fetch("/api/search?q=" + q)
  fetch("https://openlibrary.org/search.json?limit=10&fields=title,author_name,first_publish_year,cover_i&q=" + q)
    .then(function (res) {
      if (!res.ok) throw new Error();
      return res.json();
    })
    .then(function (data) {
      message.innerHTML = "";
      if (!data.docs.length) say("No books found. Try another title or author.");
      data.docs.forEach(showResult);
    })
    .catch(function () {
      say("Search failed. Check your internet connection and try again.");
    });
};

function showResult(item) {
  var book = {
    title: item.title,
    author: item.author_name ? item.author_name[0] : "Unknown author",
    year: item.first_publish_year || "year unknown",
    coverId: item.cover_i || null
  };

  var div = document.createElement("div");
  div.className = "book";
  div.innerHTML = cover(book.coverId) +
    '<div class="details"><h3>' + clean(book.title) + "</h3>" +
    '<p class="meta">by ' + clean(book.author) + ", " + clean(book.year) + "</p>" +
    "<button>Add to shelf</button></div>";

  div.querySelector("button").onclick = function () {
    var books = getBooks();
    var exists = books.some(function (b) { return b.title === book.title && b.author === book.author; });
    if (!exists) {
      book.id = Date.now();
      book.status = "want";
      book.rating = 0;
      book.notes = "";
      books.push(book);
      saveBooks(books);
    }
    this.textContent = exists ? "Already on shelf" : "Added";
    this.disabled = true;
  };

  results.appendChild(div);
}
