import assert from "node:assert/strict";
import test from "node:test";
import {
  createPost,
  deleteNotebook,
  deletePage,
  invalidateNotebooksCache,
  listNotebooks,
  photographyMirrorPath,
  savePage,
  savePageFrontMatter,
} from "./content.js";
import { formatMarkdown, splitMarkdown } from "./markdown.js";
import { projectOptionalFields } from "./project-links.js";

const env = {
  GITHUB_OWNER: "owner",
  GITHUB_REPO: "posts",
  GITHUB_BRANCH: "main",
  GITHUB_TOKEN: "secret",
};

function jsonResponse(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function encoded(value) {
  return Buffer.from(value, "utf8").toString("base64");
}

test("savePage removes draft and hidden when the editor sends null", async () => {
  const originalFetch = globalThis.fetch;
  const current = formatMarkdown({ title: "Notebook", draft: true, hidden: true }, "");
  let writtenContent = "";

  globalThis.fetch = async (url, options = {}) => {
    if ((options.method || "GET") === "GET") {
      return jsonResponse(200, { type: "file", path: "content_es/notebook/_index.md", sha: "old", content: encoded(current) });
    }
    const body = JSON.parse(options.body);
    writtenContent = Buffer.from(body.content, "base64").toString("utf8");
    return jsonResponse(200, { commit: { sha: "new" } });
  };

  try {
    const result = await savePage(env, {
      path: "content_es/notebook/_index.md",
      frontMatter: { draft: null, hidden: null },
      body: "",
    });
    const parsed = splitMarkdown(writtenContent);
    assert.equal(result.changed, true);
    assert.equal(result.frontMatter.draft, undefined);
    assert.equal(result.frontMatter.hidden, undefined);
    assert.equal(parsed.frontMatter.draft, undefined);
    assert.equal(parsed.frontMatter.hidden, undefined);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("savePage skips an empty GitHub commit when content is unchanged", async () => {
  const originalFetch = globalThis.fetch;
  const current = formatMarkdown({ title: "Notebook", draft: false }, "Contenido\n");
  let writes = 0;

  globalThis.fetch = async (url, options = {}) => {
    if ((options.method || "GET") === "PUT") {
      writes += 1;
      return jsonResponse(200, { commit: { sha: "new" } });
    }
    return jsonResponse(200, { type: "file", path: "content_es/notebook/_index.md", sha: "old", content: encoded(current) });
  };

  try {
    const result = await savePage(env, {
      path: "content_es/notebook/_index.md",
      frontMatter: { draft: false },
      body: "Contenido\n",
    });
    assert.equal(result.changed, false);
    assert.equal(writes, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("savePage normalizes legacy Spanish photography tags to English", async () => {
  const originalFetch = globalThis.fetch;
  const current = formatMarkdown({ title: "Foto", tags: ["fotografia", "nature"] }, "");
  let writtenContent = "";

  globalThis.fetch = async (url, options = {}) => {
    if ((options.method || "GET") === "GET") {
      return jsonResponse(200, {
        type: "file",
        path: "content_es/fotografia/foto.md",
        sha: "old",
        content: encoded(current),
      });
    }
    const body = JSON.parse(options.body);
    writtenContent = Buffer.from(body.content, "base64").toString("utf8");
    return jsonResponse(200, { commit: { sha: "new" } });
  };

  try {
    const result = await savePage(env, {
      path: "content_es/fotografia/foto.md",
      frontMatter: { tags: ["fotografia", "fotografía", "nature"] },
      body: "",
    });
    assert.equal(result.changed, true);
    assert.deepEqual(splitMarkdown(writtenContent).frontMatter.tags, ["photography", "nature"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("quote metadata arrays survive Markdown formatting", () => {
  const quotes = [
    {
      text: "Podemos saber más de lo que podemos decir.\n\nUna segunda línea con \"comillas\".",
      author: "Michael Polanyi",
      source: "The Tacit Dimension",
      year: "1966",
      page: "42",
    },
    {
      text: "El trabajo me otorgaría el estatus de persona real.",
      author: "Mark Fisher",
    },
  ];
  const markdown = formatMarkdown({ title: "Citas", quotes }, "> Texto\n");

  assert.deepEqual(splitMarkdown(markdown).frontMatter.quotes, quotes);
});

test("creates a book draft from form fields and retries without duplicating it", async (context) => {
  const path = "content/books/form-book.md";
  let writtenContent;
  const fetch = context.mock.method(globalThis, "fetch", async (url, options = {}) => {
    if (options.method === "PUT") {
      writtenContent = Buffer.from(JSON.parse(options.body).content, "base64").toString("utf8");
      return jsonResponse(200, { commit: { sha: "new" } });
    }
    const filePath = new URL(url).pathname.split("/contents/").at(-1);
    const content = filePath === path ? writtenContent : "---\ntitle: Books\n---\n";
    return content
      ? jsonResponse(200, { type: "file", path: filePath, sha: "sha", content: encoded(content) })
      : jsonResponse(404, { message: "Not Found" });
  });
  const payload = {
    notebook: "content/books",
    title: "Form book",
    image: "https://example.com/cover.jpg",
    draft: true,
    book: { author: "Test Author", progress: "25", rating: "4", review: "Good explanations." },
  };
  const result = await createPost(env, payload);
  const saved = splitMarkdown(writtenContent);

  assert.equal(result.path, path);
  assert.equal(result.changed, true);
  assert.equal(saved.frontMatter.draft, true);
  assert.equal(saved.frontMatter.hidden, undefined);
  assert.equal(saved.frontMatter.book_author, "Test Author");
  assert.equal(saved.frontMatter.book_progress, "25");
  assert.equal(saved.frontMatter.rating, "4");
  assert.equal(saved.frontMatter.image, payload.image);
  assert.equal(saved.frontMatter.image_alt, "Form book");
  assert.deepEqual(saved.frontMatter.tags, ["book", "currently-reading"]);
  assert.match(saved.body, /## My review\n\nGood explanations./);
  assert.equal((await createPost(env, payload)).changed, false);
  await assert.rejects(() => createPost(env, { ...payload, book: { ...payload.book, progress: "50" } }), /already exists/);
  assert.equal(fetch.mock.calls.filter(({ arguments: [, options] }) => options?.method === "PUT").length, 1);
});

test("creates one structured quote and safely retries the same save", async (context) => {
  const path = "content/lit/test-quote.md";
  let writtenContent;
  const fetch = context.mock.method(globalThis, "fetch", async (url, options = {}) => {
    if (options.method === "PUT") {
      writtenContent = Buffer.from(JSON.parse(options.body).content, "base64").toString("utf8");
      return jsonResponse(200, { commit: { sha: "new" } });
    }
    const filePath = new URL(url).pathname.split("/contents/").at(-1);
    const content = filePath === path ? writtenContent : filePath === "content/lit/_index.md" ? "---\ntitle: Quotes\n---\n" : null;
    return content
      ? jsonResponse(200, { type: "file", path: filePath, sha: "sha", content: encoded(content) })
      : jsonResponse(404, { message: "Not Found" });
  });
  const quote = { text: 'Primera línea.\n\n"Segunda línea".', author: "Autora", source: "Libro", year: "2026", page: "22–23" };
  const payload = { notebook: "content/lit", slug: "test-quote", quote, draft: true, tags: "quote, literatura" };
  const result = await createPost(env, { ...payload, notebook: "content_en/lit" });
  const saved = splitMarkdown(writtenContent);

  assert.equal(result.path, path);
  assert.equal(result.changed, true);
  assert.deepEqual(saved.frontMatter.quotes, [quote]);
  assert.equal(saved.frontMatter.draft, true);
  assert.equal(saved.frontMatter.hidden, undefined);
  assert.deepEqual(saved.frontMatter.tags, ["quote", "literatura"]);
  assert.match(saved.body, /— Autora/);
  assert.equal((await createPost(env, payload)).changed, false);
  assert.equal(fetch.mock.calls.filter(({ arguments: [, options] }) => options?.method === "PUT").length, 1);
});

test("deletePage returns the exact deleted URL separately from its fallback", async () => {
  const originalFetch = globalThis.fetch;
  const current = formatMarkdown({ title: "Temporal", tags: ["qa"] }, "Contenido\n");

  globalThis.fetch = async (url, options = {}) => {
    if ((options.method || "GET") === "DELETE") {
      return jsonResponse(200, { commit: { sha: "deleted" } });
    }
    return jsonResponse(200, {
      type: "file",
      path: "content_es/posts/2026/julio/temporal.md",
      sha: "old",
      content: encoded(current),
    });
  };

  try {
    const result = await deletePage(env, {
      path: "content_es/posts/2026/julio/temporal.md",
      deleteImages: false,
    });
    assert.equal(result.deletedUrl, "/posts/2026/julio/temporal/");
    assert.equal(result.url, "/posts/");

    const retired = await deletePage(env, { path: "content_es/about/index.md" });
    assert.equal(retired.deletedUrl, "");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("deletePage removes referenced images from R2 when the media binding is present", async () => {
  const originalFetch = globalThis.fetch;
  const current = formatMarkdown(
    { title: "Foto", image: "/uploads/2026/07/photo.webp" },
    "Contenido\n",
  );
  const deletedKeys = [];
  const r2Env = {
    ...env,
    MEDIA: {
      async head(key) {
        return key === "uploads/2026/07/photo.webp" ? { key } : null;
      },
      async delete(key) {
        deletedKeys.push(key);
      },
    },
  };

  globalThis.fetch = async (_url, options = {}) => {
    if ((options.method || "GET") === "DELETE") {
      return jsonResponse(200, { commit: { sha: "deleted" } });
    }
    return jsonResponse(200, {
      type: "file",
      path: "content_es/fotografia/photo.md",
      sha: "old",
      content: encoded(current),
    });
  };

  try {
    const result = await deletePage(r2Env, {
      path: "content_es/fotografia/photo.md",
      deleteImages: true,
    });
    assert.deepEqual(deletedKeys, ["uploads/2026/07/photo.webp"]);
    assert.deepEqual(result.deletedImages, ["static/uploads/2026/07/photo.webp"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("deleteNotebook removes a large notebook in one GitHub commit", async () => {
  const originalFetch = globalThis.fetch;
  const files = [
    {
      type: "blob",
      mode: "100644",
      path: "content_es/zettelkasten/_index.md",
      sha: "index",
    },
    ...Array.from({ length: 60 }, (_, index) => ({
      type: "blob",
      mode: "100644",
      path: `content_es/zettelkasten/note-${index}.md`,
      sha: `note-${index}`,
    })),
  ];
  const requests = [];
  const deletedKeys = [];
  const notebookEnv = {
    ...env,
    DB: {
      prepare(sql) {
        assert.match(sql, /FROM sources WHERE path LIKE/);
        return {
          bind(pattern) {
            assert.equal(pattern, "content_es/zettelkasten/%");
            return {
              async all() {
                return {
                  results: files.map((file, index) => ({
                    path: file.path,
                    raw_markdown: formatMarkdown(
                      index === 1 ? { title: "Con imagen", image: "/uploads/note.webp" } : { title: "Nota" },
                      "Contenido\n",
                    ),
                  })),
                };
              },
            };
          },
        };
      },
    },
    MEDIA: {
      async head(key) {
        return key === "uploads/note.webp" ? { key } : null;
      },
      async delete(key) {
        deletedKeys.push(key);
      },
    },
  };

  globalThis.fetch = async (url, options = {}) => {
    const method = options.method || "GET";
    const request = { url: String(url), method, body: options.body ? JSON.parse(options.body) : null };
    requests.push(request);

    if (method === "GET" && request.url.includes("/git/ref/heads/main")) {
      return jsonResponse(200, { object: { sha: "head" } });
    }
    if (method === "GET" && request.url.includes("/git/commits/head")) {
      return jsonResponse(200, { tree: { sha: "base-tree" } });
    }
    if (method === "GET" && request.url.includes("/git/trees/base-tree?recursive=1")) {
      return jsonResponse(200, { tree: files });
    }
    if (method === "POST" && request.url.endsWith("/git/trees")) {
      return jsonResponse(201, { sha: "next-tree" });
    }
    if (method === "POST" && request.url.endsWith("/git/commits")) {
      return jsonResponse(201, { sha: "next-commit" });
    }
    if (method === "PATCH" && request.url.endsWith("/git/refs/heads/main")) {
      return jsonResponse(200, { object: { sha: "next-commit" } });
    }
    throw new Error(`Unexpected request: ${method} ${url}`);
  };

  try {
    const result = await deleteNotebook(notebookEnv, {
      path: "content_es/zettelkasten",
      deleteImages: true,
    });
    const treeRequest = requests.find((request) => request.method === "POST" && request.url.endsWith("/git/trees"));
    const commitRequest = requests.find((request) => request.method === "POST" && request.url.endsWith("/git/commits"));
    const refRequest = requests.find((request) => request.method === "PATCH");

    assert.equal(requests.length, 6);
    assert.equal(requests.some((request) => request.method === "DELETE"), false);
    assert.equal(treeRequest.body.base_tree, "base-tree");
    assert.equal(treeRequest.body.tree.length, files.length);
    assert.equal(treeRequest.body.tree.every((entry) => entry.sha === null), true);
    assert.deepEqual(commitRequest.body.parents, ["head"]);
    assert.equal(refRequest.body.force, false);
    assert.equal(result.deletedFiles.length, files.length);
    assert.deepEqual(result.deletedImages, ["static/uploads/note.webp"]);
    assert.deepEqual(deletedKeys, ["uploads/note.webp"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("listNotebooks uses one notebook per section and reuses its repository cache", async () => {
  const originalFetch = globalThis.fetch;
  let treeReads = 0;
  invalidateNotebooksCache();

  globalThis.fetch = async (url) => {
    if (url.includes("/git/ref/heads/")) return jsonResponse(200, { object: { sha: "commit" } });
    if (url.includes("/git/commits/")) return jsonResponse(200, { tree: { sha: "tree" } });
    if (url.includes("/git/trees/")) {
      treeReads += 1;
      return jsonResponse(200, { tree: [
        { type: "blob", path: "content_es/notebook/_index.md" },
        { type: "blob", path: "content_en/notebook/_index.md" },
        { type: "blob", path: "content_es/zettelkasten/_index.md" },
      ] });
    }
    const contents = String(url).match(/\/contents\/(content_(?:en|es)\/(?:notebook|zettelkasten)\/_index.md)/);
    if (contents) {
      return jsonResponse(200, {
        type: "file",
        path: contents[1],
        sha: "index",
        content: encoded(formatMarkdown({ title: contents[1].includes("zettelkasten") ? "Zettelkasten" : "Notebook" }, "")),
      });
    }
    throw new Error(`Unexpected request: ${url}`);
  };

  try {
    const first = await listNotebooks(env);
    const second = await listNotebooks(env);
    assert.deepEqual(first.map(notebook => notebook.path), ["content_en/notebook", "content_es/zettelkasten"]);
    assert.deepEqual(second, first);
    assert.equal(treeReads, 1);
  } finally {
    globalThis.fetch = originalFetch;
    invalidateNotebooksCache();
  }
});

test("photographyMirrorPath maps between English and Spanish photography posts but ignores index and other sections", () => {
  assert.equal(photographyMirrorPath("content/fotografia/mariposa--legacy.md"), "content/fotografia/mariposa.md");
  assert.equal(photographyMirrorPath("content/fotografia/spider.md"), "content/fotografia/spider--legacy.md");
  assert.equal(photographyMirrorPath("content_es/fotografia/_index.md"), null);
  assert.equal(photographyMirrorPath("content_en/fotografia/_index.md"), null);
  assert.equal(photographyMirrorPath("content_es/posts/2026/julio/post.md"), null);
});

test("new photography uses one source and existing mirrors remain editable", async () => {
  const originalFetch = globalThis.fetch;
  const files = new Map();

  globalThis.fetch = async (url, options = {}) => {
    const method = options.method || "GET";
    const urlObj = new URL(url);
    const contentsMatch = urlObj.pathname.match(/\/contents\/(.+)/);
    const filePath = contentsMatch ? decodeURIComponent(contentsMatch[1]) : "";

    if (method === "GET") {
      if (files.has(filePath)) {
        return jsonResponse(200, {
          type: "file",
          path: filePath,
          sha: files.get(filePath).sha,
          content: encoded(files.get(filePath).content),
        });
      }
      return jsonResponse(404, { message: "Not Found" });
    }

    if (method === "PUT") {
      const body = JSON.parse(options.body);
      const content = Buffer.from(body.content, "base64").toString("utf8");
      files.set(filePath, { content, sha: "sha-" + Math.random().toString(36).slice(2) });
      return jsonResponse(200, { commit: { sha: "commit-sha" } });
    }

    if (method === "DELETE") {
      files.delete(filePath);
      return jsonResponse(200, { commit: { sha: "delete-sha" } });
    }

    throw new Error(`Unhandled request: ${method} ${url}`);
  };

  files.set("content/fotografia/_index.md", { content: "---\ntitle: Photography\n---", sha: "index" });
  const current = "content/fotografia/mariposa.md";
  const mirror = "content/fotografia/mariposa--legacy.md";
  const oldEditorPath = "content_es/fotografia/mariposa.md";

  try {
    const created = await createPost(env, {
      notebook: "content/fotografia",
      title: "Nueva Foto",
      date: "2026-09-03",
      image: "/uploads/photo.jpg",
      tags: "photography",
      body: "",
    });
    assert.equal(created.path, "content/fotografia/nueva-foto.md");
    assert.ok(files.has(created.path));
    assert.equal(photographyMirrorPath(created.path), null);

    for (const path of [current, mirror]) files.set(path, { ...files.get(created.path) });
    const saved = await savePage(env, {
      path: oldEditorPath,
      frontMatter: { title: "Foto Actualizada" },
      body: "Un comentario",
    });
    assert.equal(saved.changed, true);
    assert.equal(saved.path, mirror);
    assert.equal(files.get(current).content, files.get(mirror).content);
    assert.match(files.get(current).content, /Foto Actualizada/);

    await savePageFrontMatter(env, oldEditorPath, { arena_enabled: true, arena_channel_id: "12345" });
    assert.equal(files.get(current).content, files.get(mirror).content);
    assert.match(files.get(current).content, /arena_channel_id: "12345"/);

    const deleted = await deletePage(env, { path: oldEditorPath });
    assert.equal(deleted.path, mirror);
    assert.equal(deleted.mirrorPath, current);
    assert.ok(!files.has(current));
    assert.ok(!files.has(mirror));
  } finally {
    globalThis.fetch = originalFetch;
  }
});


test("writing type survives creation and edits without changing paths", async () => {
  const originalFetch = globalThis.fetch;
  const files = new Map();
  globalThis.fetch = async (url, options = {}) => {
    const path = decodeURIComponent(new URL(url).pathname.split("/contents/")[1]);
    if ((options.method || "GET") === "GET") {
      if (path.endsWith("/_index.md")) return jsonResponse(200, { type: "file", sha: "index", content: encoded("---\ntitle: Notebook\n---\n") });
      return files.has(path)
        ? jsonResponse(200, { type: "file", sha: "old", content: encoded(files.get(path)) })
        : jsonResponse(404, { message: "Not Found" });
    }
    files.set(path, Buffer.from(JSON.parse(options.body).content, "base64").toString("utf8"));
    return jsonResponse(200, { commit: { sha: "new" } });
  };
  try {
    const japanese = await createPost(env, {
      title: "日本語の題名", date: "2026-09-18", body: "本文は元の日本語のままです。",
    });
    assert.equal(japanese.path, "content/posts/2026/septiembre/日本語の題名.md");
    assert.equal(splitMarkdown(files.get(japanese.path)).body.trim(), "本文は元の日本語のままです。");
    for (const lang of ["en", "es"]) {
      for (const essay of [true, false, undefined]) {
        const created = await createPost(env, {
          notebook: `content_${lang}/posts`, title: `Type ${essay}`, date: "2026-09-18", essay, pinned: true, body: "Body unchanged.",
        });
        assert.equal(splitMarkdown(files.get(created.path)).frontMatter.essay, essay === true);
        assert.equal(splitMarkdown(files.get(created.path)).frontMatter.pinned, true);
        const saved = await savePage(env, { path: created.path, frontMatter: { essay: essay !== true, pinned: false }, body: "Body unchanged." });
        assert.equal(saved.path, created.path);
        assert.equal(splitMarkdown(files.get(saved.path)).frontMatter.essay, essay !== true);
        assert.equal(splitMarkdown(files.get(saved.path)).frontMatter.pinned, false);
        assert.equal(splitMarkdown(files.get(saved.path)).body.trim(), "Body unchanged.");
      }
    }
    for (const lang of ["en", "es"]) {
      const created = await createPost(env, {
        notebook: `content_${lang}/posts`, title: "Technical", date: "2026-09-18", essay: true, technical: true, body: "Technical body.",
      });
      assert.equal(created.frontMatter.technical, true);
      assert.equal(created.frontMatter.essay, false);
      for (const type of ["essay", "personal", "technical"]) {
        const saved = await savePage(env, {
          path: created.path, frontMatter: { essay: type === "essay", technical: type === "technical" }, body: "Technical body.",
        });
        const parsed = splitMarkdown(files.get(saved.path));
        assert.equal(saved.path, created.path);
        assert.equal(parsed.frontMatter.technical, type === "technical");
        assert.equal(parsed.frontMatter.essay, type === "essay");
        assert.equal(parsed.body.trim(), "Technical body.");
      }
    }
    const other = await createPost(env, { notebook: "content_es/zettelkasten", title: "Other", date: "2026-09-18", essay: true, technical: true });
    assert.equal(other.frontMatter.essay, undefined);
    assert.equal(other.frontMatter.technical, undefined);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("create and publish a project with optional notes and ordered resources", async (t) => {
  const index = "content_en/proyectos-profesionales/_index.md";
  const files = new Map([[index, formatMarkdown({ title: "Projects" }, "")]]);
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = decodeURIComponent(new URL(url).pathname.split("/contents/")[1]);
    if (options.method === "PUT") {
      files.set(path, Buffer.from(JSON.parse(options.body).content, "base64").toString());
      return jsonResponse(200, { commit: { sha: "fixture" } });
    }
    return files.has(path)
      ? jsonResponse(200, { type: "file", path, sha: "fixture", content: encoded(files.get(path)) })
      : jsonResponse(404, { message: "Not Found" });
  });
  const links = [
    { type: "code", label: "Repository", href: "https://example.org/code" },
    { type: "writing", label: 'Why “routes” differ from "trips"', href: "/posts/route-notes/" },
    { type: "writing", label: "Method", href: "/posts/method/" },
  ];
  const draft = await createPost(env, {
    notebook: index.replace("/_index.md", ""), title: "Trip replay", slug: "trip-replay",
    summary: "See the method.", project_links: links, featured: true, draft: true,
  });
  const stored = splitMarkdown(files.get(draft.path));
  assert.equal(stored.frontMatter.draft, true);
  assert.deepEqual(stored.frontMatter.project_links, links);
  assert.equal(stored.frontMatter.featured, true);
  assert.equal(stored.body.trim(), "");
  const reordered = [links[2], links[0], links[1]];
  await savePage(env, { path: draft.path, frontMatter: { draft: null, project_links: reordered }, body: "Notes." });
  const published = splitMarkdown(files.get(draft.path));
  assert.equal(published.frontMatter.draft, undefined);
  assert.deepEqual(published.frontMatter.project_links, reordered);
  assert.equal(published.frontMatter.featured, true);
  for (const key of projectOptionalFields) assert.equal(key in published.frontMatter, false, key);
});

test("project presentation fields round-trip, normalize and never block a save", async (t) => {
  const index = "content_en/proyectos-profesionales/_index.md";
  const files = new Map([[index, formatMarkdown({ title: "Projects" }, "")]]);
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = decodeURIComponent(new URL(url).pathname.split("/contents/")[1]);
    if (options.method === "PUT") {
      files.set(path, Buffer.from(JSON.parse(options.body).content, "base64").toString());
      return jsonResponse(200, { commit: { sha: "fixture" } });
    }
    return files.has(path)
      ? jsonResponse(200, { type: "file", path, sha: "fixture", content: encoded(files.get(path)) })
      : jsonResponse(404, { message: "Not Found" });
  });
  const highlights = ["355,303 trips, 323,648 drawn", 'Said "go", left'];
  const created = await createPost(env, {
    notebook: index.replace("/_index.md", ""), title: "Replay", slug: "replay", summary: "S.",
    role: "Design and development", period: "2025–2026", org: "", status: "Private", highlights, order: "2",
  });
  const stored = splitMarkdown(files.get(created.path)).frontMatter;
  assert.deepEqual([stored.role, stored.period, stored.status, stored.highlights, stored.order],
    ["Design and development", "2025–2026", "private", highlights, "2"]);
  assert.equal("org" in stored, false);
  assert.match(files.get(created.path), /^order: 2$/m);

  // The editor re-sends inherited front matter; hand-written bad values must not block saving.
  await savePage(env, { path: created.path, frontMatter: { status: "Nope", order: "abc", role: "  ", period: "2026" }, body: "Notes." });
  const cleaned = splitMarkdown(files.get(created.path)).frontMatter;
  assert.deepEqual([cleaned.status, cleaned.order, cleaned.role, cleaned.period], [undefined, undefined, undefined, "2026"]);
  assert.deepEqual(cleaned.highlights, highlights);

  await savePage(env, { path: created.path, frontMatter: { highlights: null }, body: "Notes." });
  assert.equal("highlights" in splitMarkdown(files.get(created.path)).frontMatter, false);

  const stack = await createPost(env, {
    notebook: index.replace("/_index.md", ""), title: "Stack", slug: "stack", summary: "S.",
    technologies: ["C, C++ ", "python", "Python"],
  });
  assert.deepEqual(splitMarkdown(files.get(stack.path)).frontMatter.technologies, ["C, C++", "python"]);
  await savePage(env, { path: stack.path, frontMatter: { technologies: [] }, body: "" });
  assert.equal("technologies" in splitMarkdown(files.get(stack.path)).frontMatter, false);
});

test("project dossier pieces can be created under flat or folder projects without project card fields", async (t) => {
  const index = "content/proyectos-profesionales/_index.md";
  const flatProject = "content/proyectos-profesionales/math_map.md";
  const folderProject = "content/proyectos-profesionales/dagster_stack/index.md";
  const files = new Map([
    [index, formatMarkdown({ title: "Projects" }, "")],
    [flatProject, formatMarkdown({ title: "Math Map" }, "Overview.")],
    [folderProject, formatMarkdown({ title: "Dagster Stack" }, "Overview.")],
  ]);
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = decodeURIComponent(new URL(url).pathname.split("/contents/")[1]);
    if (options.method === "PUT") {
      files.set(path, Buffer.from(JSON.parse(options.body).content, "base64").toString());
      return jsonResponse(200, { commit: { sha: "fixture" } });
    }
    return files.has(path)
      ? jsonResponse(200, { type: "file", path, sha: "fixture", content: encoded(files.get(path)) })
      : jsonResponse(404, { message: "Not Found" });
  });

  const flatPiece = await createPost(env, {
    notebook: "content/proyectos-profesionales/math_map",
    title: "3D Layout Architecture",
    slug: "layout-architecture",
    piece_type: "architecture",
    order: 1,
    body: "## Layout\n",
  });
  assert.equal(flatPiece.path, "content/proyectos-profesionales/math_map/layout-architecture.md");
  assert.equal(flatPiece.url, "/proyectos-profesionales/math_map/layout-architecture/");
  const flatPieceFm = splitMarkdown(files.get(flatPiece.path)).frontMatter;
  assert.equal(flatPieceFm.piece_type, "architecture");
  assert.equal("project_links" in flatPieceFm, false);
  assert.equal("featured" in flatPieceFm, false);

  await savePage(env, {
    path: flatPiece.path,
    frontMatter: { piece_type: "methodology", order: 2 },
    body: "## Updated\n",
  });
  const savedPieceFm = splitMarkdown(files.get(flatPiece.path)).frontMatter;
  assert.equal(savedPieceFm.piece_type, "methodology");
  assert.equal(savedPieceFm.order, "2");
  assert.equal("project_links" in savedPieceFm, false);

  const folderPiece = await createPost(env, {
    notebook: "content/proyectos-profesionales/dagster_stack",
    title: "gRPC Isolation",
    slug: "grpc-isolation",
    piece_type: "devlog",
    body: "Notes.",
  });
  assert.equal(folderPiece.path, "content/proyectos-profesionales/dagster_stack/grpc-isolation.md");

  await assert.rejects(() => createPost(env, {
    notebook: "content/proyectos-profesionales/math_map",
    title: "Index",
    slug: "index",
    body: "No.",
  }), /different slug/i);
});
