api("GET", "/shelves").then(function (readers) {
  el("shelves").innerHTML = readers.length ? readers.map(function (r) {
    return '<li><a href="public.html?id=' + clean(r._id) + '">' + clean(r.name) + "</a></li>";
  }).join("") : "<li>No public shelves yet.</li>";
}).catch(function (err) { say(err.message); });

api("GET", "/shelves/popular").then(function (books) {
  el("popular").innerHTML = books.length ? books.map(function (b) {
    return '<div class="book">' + bookHtml(b, "Saved by " + b.saves + (b.saves === 1 ? " reader" : " readers")) + "</div>";
  }).join("") : "<p>Nothing yet.</p>";
}).catch(function (err) { say(err.message); });
