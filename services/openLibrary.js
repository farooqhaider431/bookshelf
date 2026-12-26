async function searchBooks(query) {
  const url = "https://openlibrary.org/search.json?limit=10" +
    "&fields=key,title,author_name,first_publish_year,cover_i&q=" + encodeURIComponent(query);
  const res = await fetch(url, {
    headers: { "User-Agent": "Bookshelf student project (" + (process.env.EMAIL_FROM || "no email") + ")" },
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) throw new Error("Open Library returned " + res.status);
  const data = await res.json();
  return data.docs.map((b) => ({
    olKey: b.key,
    title: b.title,
    author: b.author_name ? b.author_name[0] : "Unknown author",
    year: b.first_publish_year || null,
    coverId: b.cover_i || null
  }));
}

module.exports = searchBooks;
