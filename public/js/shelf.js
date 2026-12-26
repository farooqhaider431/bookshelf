var list = document.getElementById("books");

function option(value, label, selected) {
  return '<option value="' + value + '"' + (value == selected ? " selected" : "") + ">" + label + "</option>";
}

function showBooks() {
  var filter = location.hash.slice(1) || "all";
  var books = getBooks().filter(function (b) {
    return filter === "all" || b.status === filter;
  });

  list.innerHTML = books.length ? "" : '<p>No books here yet. <a href="search.html">Search for one</a>.</p>';

  books.forEach(function (b) {
    var ratings = option(0, "Not rated", b.rating);
    for (var i = 1; i <= 5; i++) ratings += option(i, i + " of 5", b.rating);

    var div = document.createElement("div");
    div.className = "book";
    div.innerHTML = cover(b.coverId) +
      '<div class="details"><h3>' + clean(b.title) + "</h3>" +
      '<p class="meta">by ' + clean(b.author) + ", " + clean(b.year) + "</p>" +
      'Status: <select class="status">' +
        option("want", "Want to read", b.status) +
        option("reading", "Reading", b.status) +
        option("read", "Read", b.status) +
      '</select> Rating: <select class="rating">' + ratings + "</select>" +
      '<textarea rows="2" placeholder="Your notes">' + clean(b.notes) + "</textarea>" +
      '<button class="save">Save changes</button> <button class="remove">Remove</button></div>';

    div.querySelector(".save").onclick = function () {
      var all = getBooks();
      var book = all.find(function (x) { return x.id === b.id; });
      book.status = div.querySelector(".status").value;
      book.rating = Number(div.querySelector(".rating").value);
      book.notes = div.querySelector("textarea").value;
      saveBooks(all);
      showBooks();
    };

    div.querySelector(".remove").onclick = function () {
      if (!confirm("Remove this book?")) return;
      saveBooks(getBooks().filter(function (x) { return x.id !== b.id; }));
      showBooks();
    };

    list.appendChild(div);
  });
}

window.onhashchange = showBooks;
showBooks();
