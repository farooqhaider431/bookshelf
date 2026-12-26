var id = new URLSearchParams(location.search).get("id");

api("GET", "/shelves/" + encodeURIComponent(id)).then(function (shelf) {
  say("Shelf of " + shelf.name);
  el("books").innerHTML = shelf.books.length ? shelf.books.map(function (b) {
    var status = { want: "Want to read", reading: "Reading", read: "Read" }[b.status];
    var rating = b.rating ? ", rated " + b.rating + " of 5" : "";
    return '<div class="book">' + bookHtml(b, clean(status + rating)) + "</div>";
  }).join("") : "<p>This shelf is empty.</p>";
}).catch(function (err) { say(err.message); });
