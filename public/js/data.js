// Prototype storage: the browser stands in for the database.
// Later these functions will call the Express API with fetch().
var sample = [
  { id: 1, title: "Dune", author: "Frank Herbert", year: 1965, coverId: null, status: "reading", rating: 4, notes: "" },
  { id: 2, title: "Emma", author: "Jane Austen", year: 1815, coverId: null, status: "want", rating: 0, notes: "" }
];

function getBooks() {
  try {
    return JSON.parse(localStorage.getItem("books")) || sample;
  } catch (e) {
    return sample;
  }
}

function saveBooks(books) {
  try {
    localStorage.setItem("books", JSON.stringify(books));
  } catch (e) {
    alert("Your browser blocked saving.");
  }
  showSummary();
}

// Makes text safe to put inside HTML
function clean(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function cover(coverId) {
  if (!coverId) return '<div class="cover"></div>';
  return '<img class="cover" alt="Book cover" src="https://covers.openlibrary.org/b/id/' + Number(coverId) + '-M.jpg">';
}

function showSummary() {
  var books = getBooks();
  function count(status) {
    return books.filter(function (b) { return b.status === status; }).length;
  }
  document.getElementById("summary").innerHTML =
    "<li>Want to read: " + count("want") + "</li>" +
    "<li>Reading: " + count("reading") + "</li>" +
    "<li>Read: " + count("read") + "</li>";
}

showSummary();
