const PAGE_SIZE = 12;

async function getJson(url) {
  const res = await fetch("https://openlibrary.org" + url, {
    headers: { "User-Agent": "Bookshelf student project (" + (process.env.EMAIL_FROM || "no email") + ")" },
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) throw new Error("Open Library returned " + res.status);
  return res.json();
}

async function searchBooks(query, page = 1) {
  const data = await getJson("/search.json?limit=" + PAGE_SIZE + "&page=" + page +
    "&fields=key,title,author_name,first_publish_year,cover_i,ebook_access&q=" + encodeURIComponent(query));
  return data.docs.map((b) => ({
    olKey: b.key,
    title: b.title,
    author: b.author_name ? b.author_name[0] : "Unknown author",
    year: b.first_publish_year || null,
    coverId: b.cover_i || null,
    access: b.ebook_access
  }));
}

// One book with its description and subjects. id looks like OL45804W
async function getBook(id) {
  const [matches, work] = await Promise.all([
    searchBooks("key:/works/" + id),
    getJson("/works/" + id + ".json")
  ]);
  if (!matches.length) return null;
  // Open Library sends the description as text or as { value: text }
  const description = work.description ? work.description.value || work.description : "";
  return { ...matches[0], description, subjects: (work.subjects || []).slice(0, 10) };
}

module.exports = { searchBooks, getBook };
