import { isNotebookIndex } from "../../functions/_lib/content-storage.js";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { hasUsableCoverDimensions } from "../scripts/verify-book-covers.mjs";
import test from "node:test";

import {
  BOOK_BATCH_SIZE,
  bookMoreLabel,
  matchesBookFilter,
  nextBookBatch,
} from "../client/books.js";
import {
  bookReadYear,
  compareBookDates,
  formatShelfLabel,
  normalizeBookshelves,
  previewBookCoverUrl,
  stripBookMetadataHtml,
} from "../src/components/_utils.js";

const booksPath = new URL("../src/components/Books.astro", import.meta.url);
const bookRowPath = new URL("../src/components/BookRow.astro", import.meta.url);
const bookDetailPath = new URL("../src/components/BookDetail.astro", import.meta.url);
const layoutPath = new URL("../src/layouts/SiteLayout.astro", import.meta.url);
const siteCssPath = new URL("../../static/css/site.css", import.meta.url);
const booksContentPath = new URL("../../content/books/", import.meta.url);

test("orders each shelf newest first, preserving ties and putting unknown dates last", () => {
  const early = { status: "read", dateRead: "2013-03", review: "Reviewed" };
  const late = { status: "read", dateRead: "2026-01-10" };
  const unknown = { status: "read", date: "2010-01-01" };
  assert.deepEqual([unknown, early, late].sort(compareBookDates), [late, early, unknown]);
  for (const status of ["currently-reading", "to-read"]) {
    const added = { status, dateAdded: "2025-01-01", date: "2026-01-01" };
    assert.ok(compareBookDates(added, { status, date: "2025-02-01" }) > 0);
    assert.equal(compareBookDates(added, { status, date: "2025-01-01" }), 0);
  }
});

test("book cover verifier rejects placeholder dimensions", () => {
  assert.equal(hasUsableCoverDimensions({ width: 1, height: 1 }), false);
  assert.equal(hasUsableCoverDimensions({ width: 100, height: 100 }), true);
});

test("uses provider thumbnails only for book preview images", () => {
  assert.equal(
    previewBookCoverUrl("https://covers.openlibrary.org/b/isbn/9788433901828-L.jpg?default=false"),
    "https://covers.openlibrary.org/b/isbn/9788433901828-M.jpg?default=false",
  );
  assert.equal(
    previewBookCoverUrl("https://is1-ssl.mzstatic.com/image/thumb/example/cover.png/600x600bb.jpg"),
    "https://is1-ssl.mzstatic.com/image/thumb/example/cover.png/120x180bb.jpg",
  );
  assert.equal(
    previewBookCoverUrl("https://images-na.ssl-images-amazon.com/images/P/9788412943139.01.LZZZZZZZ.jpg"),
    "https://images-na.ssl-images-amazon.com/images/P/9788412943139.01._SL120_.jpg",
  );
  assert.equal(
    previewBookCoverUrl("https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/123i/456.jpg"),
    "https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/123i/456._SX120_.jpg",
  );
  assert.equal(previewBookCoverUrl("/uploads/cover.jpg"), "/uploads/cover.jpg");
  assert.equal(previewBookCoverUrl("https://example.com/cover.jpg"), "https://example.com/cover.jpg");
  assert.equal(previewBookCoverUrl("https://EXAMPLE.com/a%2fb.jpg"), "https://EXAMPLE.com/a%2fb.jpg");
  assert.equal(
    previewBookCoverUrl("https://covers.openlibrary.org/b/isbn/example-X.jpg?size=%2f"),
    "https://covers.openlibrary.org/b/isbn/example-X.jpg?size=%2f",
  );
  assert.equal(previewBookCoverUrl("not a URL"), "not a URL");
});

test("reveals books in independent batches of six", () => {
  assert.equal(BOOK_BATCH_SIZE, 6);
  assert.deepEqual(nextBookBatch(13), {
    revealCount: 6,
    nextRemaining: 7,
    nextLabelCount: 6,
  });
  assert.deepEqual(nextBookBatch(5), {
    revealCount: 5,
    nextRemaining: 0,
    nextLabelCount: 0,
  });

  const firstShelf = nextBookBatch(8);
  const secondShelf = nextBookBatch(77);
  assert.equal(firstShelf.nextRemaining, 2);
  assert.equal(secondShelf.nextRemaining, 71);
});

test("show all reveals every remaining book in one batch", () => {
  assert.deepEqual(nextBookBatch(1203, true), {
    revealCount: 1203,
    nextRemaining: 0,
    nextLabelCount: 0,
  });
});

test("localizes the next batch label", () => {
  assert.equal(bookMoreLabel("Show {count} more", 6), "Show 6 more");
  assert.equal(bookMoreLabel("Show {count} more", 2), "Show 2 more");
  assert.equal(bookMoreLabel("Mostrar {count} más", 6), "Mostrar 6 más");
});

test("filters books by search, shelf, year, and review status", () => {
  const sample = {
    search: "ensayismo brian dillon ensayo crítica-literaria",
    shelves: "ensayo|crítica-literaria",
    year: "2026",
    reviewed: true,
  };
  assert.equal(matchesBookFilter(sample, { query: "", shelf: "", year: "", reviewedOnly: false }), true);
  assert.equal(matchesBookFilter(sample, { query: "dillon", shelf: "ensayo", year: "2026", reviewedOnly: true }), true);
  assert.equal(matchesBookFilter(sample, { query: "kafka", shelf: "", year: "", reviewedOnly: false }), false);
  assert.equal(matchesBookFilter(sample, { query: "", shelf: "matemáticas", year: "", reviewedOnly: false }), false);
  assert.equal(matchesBookFilter(sample, { query: "", shelf: "", year: "2025", reviewedOnly: false }), false);
  assert.equal(matchesBookFilter({ ...sample, reviewed: false }, { query: "", shelf: "", year: "", reviewedOnly: true }), false);
});

test("normalizes bookshelves and strips Goodreads metadata from book detail HTML", () => {
  assert.deepEqual(
    normalizeBookshelves(["currently-reading", "ensayo", "to-read", "libro-técnico", "ensayo"]),
    ["ensayo", "libro-técnico"],
  );
  assert.equal(formatShelfLabel("ciencias-sociales"), "Ciencias sociales");
  assert.equal(bookReadYear("2026-01-18"), "2026");
  assert.equal(bookReadYear(null), "");

  const enHtml = "<p><strong>Author:</strong> Author<br><strong>Status:</strong> Read</p>\n<p><a href=\"https://www.goodreads.com/book/show/1\">View on Goodreads</a></p>\n<h2>My review</h2>\n<p>Great book.</p>";
  assert.equal(stripBookMetadataHtml(enHtml), "<h2>My review</h2>\n<p>Great book.</p>");

  const esNoReview = "<p><strong>Autor:</strong> Autor<br><strong>Estado:</strong> Leído</p>\n<p><a href=\"https://www.goodreads.com/book/show/1\">Ver en Goodreads</a></p>";
  assert.equal(stripBookMetadataHtml(esNoReview), "");
});

test("topic groups keep distinct filter values and include their parent", async () => {
  const groups = JSON.parse(await readFile(new URL("../src/components/book-topics.json", import.meta.url), "utf8"));
  const slugs = Object.values(groups).flat();
  assert.equal(new Set(slugs).size, slugs.length);
  for (const [parent, topics] of Object.entries(groups)) assert.equal(topics[0], parent);
  assert.deepEqual(groups["diarios-y-cartas"].slice(1).sort(), ["correspondencia", "diarios"]);
  assert.ok(groups["visualización-de-datos"] && groups["diseño"]);
});

test("renders hidden rows, filter controls, covers default view, and BookDetail", async () => {
  const [books, bookRow, bookDetail, layout, css] = await Promise.all([
    readFile(booksPath, "utf8"),
    readFile(bookRowPath, "utf8"),
    readFile(bookDetailPath, "utf8"),
    readFile(layoutPath, "utf8"),
    readFile(siteCssPath, "utf8"),
  ]);

  assert.match(books, /data-book-shelf/);
  assert.match(books, /data-book-controls/);
  assert.match(books, /data-book-topic-select/);
  assert.match(books, /data-view=\{isRead \? "grid" : undefined\}/);
  assert.match(books, /remainingBooks\.map[\s\S]*initiallyHidden/);
  assert.match(books, /data-book-more/);
  assert.match(books, /data-book-show-all/);
  assert.match(books, /Math\.min\(batchSize, group\.remainingBooks\.length\)/);
  assert.doesNotMatch(books, /<details|<summary/);
  assert.match(bookRow, /data-book-extra=\{initiallyHidden/);
  assert.match(bookRow, /hidden=\{initiallyHidden\}/);
  assert.match(bookRow, /book\.image/);
  assert.match(bookRow, /src=\{previewBookCoverUrl\(book\.image\)\}/);
  assert.match(bookRow, /loading=\{initiallyHidden \? "lazy" : "eager"\}/);
  assert.match(bookDetail, /book-detail-hero/);
  assert.match(bookDetail, /stripBookMetadataHtml/);
  assert.match(layout, /isBooks[\s\S]*type="module" src="\/js\/books\.js"/);
  assert.match(css, /\.book-shelf-row\[hidden\]\s*\{\s*display:\s*none !important;/);
  assert.match(css, /\.book-shelf-more-button:focus-visible/);
  assert.match(css, /\.book-cover img/);
  assert.doesNotMatch(css, /\.book-shelf-more summary|\.book-shelf-more:not\(\[open\]\)/);
});

test("registered book covers use HTTPS and have accessible image text", async (t) => {
  const names = (await readdir(booksContentPath))
    .filter((name) => name.endsWith(".md") && !isNotebookIndex(`content/books/${name}`));

  for (const name of names) {
    const markdown = await readFile(new URL(name, booksContentPath), "utf8");
    if (!/^(?:image|image_alt):/m.test(markdown)) {
      t.diagnostic(`No cover registered for ${name}`);
      continue;
    }
    assert.match(markdown, /^image: "https:\/\/.+"$/m, name);
    assert.match(markdown, /^image_alt: ".+"$/m, name);
  }
});
