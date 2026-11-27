import { contentStoragePath, isNotebookIndex, mergedNotebookPath, projectionSourcePath } from "./content-storage.js";
import {
  applyProjectFields,
  applyProjectPieceFields,
  isProjectPieceSourcePath,
  isProjectRootSourcePath,
  projectFields,
  projectNotebookSlug,
  projectPieceFields,
} from "./project-links.js";
import {
  deleteGitHubFile,
  deleteGitHubFiles,
  readGitHubFile,
  readRepositorySnapshot,
  readRepositoryTree,
  writeGitHubFile,
  writeGitHubFileBase64,
} from "./github.js";
import { createBookBody, isBookContentPath, normalizeBookFrontMatter, updateBookReading } from "./book-content.js";
import { formatMarkdown, splitMarkdown, tagsFromValue } from "./markdown.js";
import {
  CONTENT_ROOTS,
  RETIRED_ALTERNATE_MAIN_PATHS,
  UPLOAD_ROOT,
  contentPathToUrl,
  extensionOf,
  legacySourcePrefix,
  normalizeRepoPath,
  safeContentPath,
  safeNotebookPath,
  safeUploadPath,
  sitePathForStoredRoute,
  uploadPathToUrl,
} from "./paths.js";

const MONTHS_ES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const TIME_ZONE = "America/Mexico_City";
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const IMAGE_MIME_BY_EXTENSION = new Map([
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".gif", "image/gif"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
]);
const NOTEBOOK_CACHE_TTL_MS = 20 * 1000;
let notebookCache = {
  key: "",
  expiresAt: 0,
  notebooks: [],
};

function notebookCacheKey(env = {}) {
  return [env.GITHUB_OWNER, env.GITHUB_REPO, env.GITHUB_BRANCH].map((value) => String(value || "")).join("/");
}

export function invalidateNotebooksCache() {
  notebookCache = { key: "", expiresAt: 0, notebooks: [] };
}
const PROTECTED_NOTEBOOKS = new Set(["content/posts", "content_es/posts", "content_en/posts"]);
const LEGACY_NOTEBOOK_SLUGS = { libros: "books", visitas: "guestbook" };

function startsWithBytes(bytes, expected) {
  return expected.every((byte, index) => bytes[index] === byte);
}

function base64HeaderBytes(base64, length = 64) {
  const chunk = base64.slice(0, Math.ceil(length / 3) * 4);
  const binary = atob(chunk);
  return Array.from(binary, (char) => char.charCodeAt(0));
}

function base64HeaderText(base64, length = 512) {
  const chunk = base64.slice(0, Math.ceil(length / 3) * 4);
  return atob(chunk);
}

function assertImageSignature(extension, base64) {
  const typeError = new Error("El archivo no parece una imagen valida.");
  const bytes = base64HeaderBytes(base64);

  if (extension === ".jpg" || extension === ".jpeg") {
    if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) return;
    throw typeError;
  }
  if (extension === ".png") {
    if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return;
    throw typeError;
  }
  if (extension === ".gif") {
    const header = String.fromCharCode(...bytes.slice(0, 6));
    if (header === "GIF87a" || header === "GIF89a") return;
    throw typeError;
  }
  if (extension === ".webp") {
    const riff = String.fromCharCode(...bytes.slice(0, 4));
    const webp = String.fromCharCode(...bytes.slice(8, 12));
    if (riff === "RIFF" && webp === "WEBP") return;
    throw typeError;
  }
  if (extension === ".svg") {
    const text = base64HeaderText(base64).trimStart().replace(/^\uFEFF/, "");
    if (/^<svg[\s>]/i.test(text) || /^<\?xml[\s\S]*<svg[\s>]/i.test(text)) return;
    throw typeError;
  }
}

function dateInMexico() {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return `${values.year}-${values.month}-${values.day}`;
}

function ensureDate(value) {
  const date = value || dateInMexico();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Use YYYY-MM-DD for the date.");
  }

  const [, month, day] = date.split("-").map(Number);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error("Enter a valid month and day.");
  }

  return date;
}

export function slugify(value, separator = "-") {
  return String(value || "")
    .normalize("NFD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, separator)
    .replace(new RegExp(`${separator}+`, "g"), separator)
    .replace(new RegExp(`^${separator}|${separator}$`, "g"), "");
}

function ensureSlug(value, separator = "-") {
  const slug = slugify(value, separator);

  if (!slug) {
    throw new Error("Unable to generate a URL slug.");
  }

  return slug;
}

function notebookTitle(frontMatter, slug) {
  return frontMatter.title || slug.replace(/[-_]/g, " ");
}

function commitMessage(action, path) {
  return `${action} ${path} desde editor`;
}

function fallbackUrlForContent(path) {
  const [, section] = projectionSourcePath(path).split("/");
  const prefix = legacySourcePrefix(path);

  return sitePathForStoredRoute(section ? `${prefix}/${section}/` : "/");
}

function uploadPathFromValue(value) {
  let raw = String(value || "").trim();

  if (!raw) {
    throw new Error("An image path is required.");
  }

  try {
    if (/^https?:\/\//.test(raw)) {
      raw = new URL(raw).pathname;
    }
  } catch {
    throw new Error("Invalid image path.");
  }

  raw = raw.replace(/^\/admin(?=\/uploads\/)/, "");
  if (raw.startsWith("/uploads/")) {
    raw = `static${raw}`;
  }

  return safeUploadPath(raw.replace(/^\/+/, ""));
}

function collectUploadReferences(frontMatter, body) {
  const values = [];
  const add = (value) => {
    if (value) values.push(value);
  };

  add(frontMatter.image);
  add(frontMatter.cover);
  add(frontMatter.thumbnail);

  if (Array.isArray(frontMatter.images)) {
    frontMatter.images.forEach((item) => {
      add(item?.src || item?.image || item?.url);
      add(item?.thumb || item?.thumbnail);
    });
  }

  if (Array.isArray(frontMatter.evidence)) {
    frontMatter.evidence.forEach((item) => {
      add(item?.src);
    });
  }

  for (const match of String(body || "").matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    add(match[1]);
  }

  const paths = new Set();

  values.forEach((value) => {
    try {
      paths.add(uploadPathFromValue(value));
    } catch {
      // Non-upload images or external URLs are not owned by this repo.
    }
  });

  return [...paths];
}

function normalizePhotoFrontMatter(path, frontMatter) {
  if (!/^content(?:_en|_es)?\/fotografia\//.test(path)) {
    return;
  }

  if (Array.isArray(frontMatter.tags)) {
    frontMatter.tags = [
      ...new Set(frontMatter.tags.map((tag) => ["fotografia", "fotografía"].includes(tag) ? "photography" : tag)),
    ];
  }

  const fallbackAlt = String(frontMatter.title || frontMatter.summary || "Imagen").trim() || "Imagen";
  const firstGalleryAlt = Array.isArray(frontMatter.images)
    ? String(frontMatter.images[0]?.alt || frontMatter.images[0]?.image_alt || "").trim()
    : "";

  if (frontMatter.image && !String(frontMatter.image_alt || "").trim()) {
    frontMatter.image_alt = firstGalleryAlt || fallbackAlt;
  }

  if (Array.isArray(frontMatter.images)) {
    frontMatter.images = frontMatter.images.map((item, index) => {
      const alt = String(item?.alt || item?.image_alt || "").trim();
      if (alt) return { ...item, alt };
      return {
        ...item,
        alt: index === 0 ? frontMatter.image_alt || fallbackAlt : `${fallbackAlt} ${index + 1}`,
      };
    });
  }
}

export function photographyMirrorPath(path) {
  if (typeof path !== "string") return null;
  const requested = path.trim().replace(/^\/+/, "");
  const stored = contentStoragePath(requested);
  if (!/^content\/fotografia\/[^/]+\.md$/.test(stored) || isNotebookIndex(stored)) return null;
  const counterpart = stored.endsWith("--legacy.md")
    ? stored.replace(/--legacy\.md$/, ".md")
    : stored.replace(/\.md$/, "--legacy.md");
  const original = projectionSourcePath(counterpart);
  if (original === counterpart) return null;
  return requested === stored ? counterpart : original;
}

async function deleteUploadPath(env, path) {
  const safePath = safeUploadPath(path);

  if (env.MEDIA) {
    const key = safePath.replace(/^static\//, "");
    const current = await env.MEDIA.head(key);
    if (!current) return false;
    await env.MEDIA.delete(key);
    return true;
  }

  const current = await readGitHubFile(env, safePath);

  if (!current) {
    return false;
  }

  await deleteGitHubFile(env, {
    path: safePath,
    message: commitMessage("Elimina", safePath),
    sha: current.sha,
  });

  return true;
}

async function projectedNotebookMarkdown(env, notebook) {
  if (!env.DB?.prepare) return new Map();

  const result = await env.DB
    .prepare("SELECT path, raw_markdown FROM sources WHERE path LIKE ? OR path LIKE ? OR path LIKE ?")
    .bind(`${notebook}/%`, `${projectionSourcePath(`${notebook}/_index.md`).replace(/\/_index\.md$/, "")}/%`,
      `${projectionSourcePath(`${notebook}/_index--legacy.md`).replace(/\/_index(?:--legacy)?\.md$/, "")}/%`)
    .all();

  return new Map((result.results || []).map((row) => [row.path, row.raw_markdown]));
}

export async function readPage(env, path) {
  const safePath = safeContentPath(path);
  const file = await readGitHubFile(env, safePath);

  if (!file) {
    throw new Error("The file does not exist.");
  }

  const { frontMatter, body } = splitMarkdown(file.content);
  const sourceIdentity = projectionSourcePath(file.path);

  return {
    path: file.path,
    ...(sourceIdentity !== file.path ? { sourceIdentity } : {}),
    frontMatter,
    body,
    url: contentPathToUrl(file.path),
  };
}

export async function listNotebooks(env) {
  const cacheKey = notebookCacheKey(env);
  if (notebookCache.key === cacheKey && notebookCache.expiresAt > Date.now()) {
    return notebookCache.notebooks;
  }

  const tree = await readRepositoryTree(env);
  const ignored = new Set(["archives", "tags"]);
  const indexFiles = tree
    .filter((entry) => entry.type === "blob" && /^content(?:_en|_es)?\/[^/]+\/_index\.md$/.test(entry.path))
    .filter((entry) => {
      const slug = entry.path.split("/")[1];
      return !ignored.has(slug);
    });
  const notebooks = await Promise.all(indexFiles.map(async (entry) => {
    const file = await readGitHubFile(env, entry.path);
    const { frontMatter } = splitMarkdown(file ? file.content : "");
    const [root, slug] = entry.path.split("/");
    const path = `${root}/${slug}`;

    return {
      path,
      indexPath: entry.path,
      slug,
      title: notebookTitle(frontMatter, slug),
      description: frontMatter.description || frontMatter.summary || "",
      url: contentPathToUrl(entry.path),
    };
  }));

  const destinations = notebookDestinations(notebooks);
  notebookCache = {
    key: cacheKey,
    expiresAt: Date.now() + NOTEBOOK_CACHE_TTL_MS,
    notebooks: destinations,
  };
  return destinations;
}

export function notebookDestinations(notebooks) {
  const unique = new Map();
  for (const notebook of notebooks) {
    const key = canonicalNotebookSlug(notebook.slug);
    if (!unique.has(key) || !legacySourcePrefix(notebook.indexPath || notebook.path)) unique.set(key, notebook);
  }
  return [...unique.values()].sort((a, b) => a.title.localeCompare(b.title));
}

export async function createPost(env, payload) {
  let quote = null;
  if (payload.quote != null) {
    const { text, author, source, year, page } = payload.quote;
    quote = Object.fromEntries(Object.entries({ text, author, source, year, page })
      .map(([key, value]) => [key, typeof value === "string" ? value.trim() : ""])
      .filter(([, value]) => value));
    if (!quote.text || !quote.author) throw new Error("Quote text and author are required.");
  }
  const title = quote
    ? [quote.author, quote.source].filter(Boolean).join(" — ")
    : String(payload.title || "").trim();

  if (!title) {
    throw new Error("A title is required.");
  }

  const requestedNotebook = safeNotebookPath(payload.notebook || "content/posts");
  if (quote && !/^content(?:_en|_es)?\/lit$/.test(requestedNotebook)) throw new Error("Invalid quotes notebook.");
  const book = payload.book ?? null;
  if (book !== null && (typeof book !== "object" || !/^content(?:_en)?\/books$/.test(requestedNotebook))) {
    throw new Error("Invalid books notebook.");
  }
  const pieceProjectSlug = projectNotebookSlug(requestedNotebook);
  let notebook = "";
  if (pieceProjectSlug) {
    const sectionNotebook = requestedNotebook.split("/").slice(0, 2).join("/");
    const sectionIndex = await readGitHubFile(env, `${sectionNotebook}/_index.md`);
    const parentProject = (await readGitHubFile(env, `${requestedNotebook}/index.md`))
      || (await readGitHubFile(env, `${requestedNotebook}.md`));
    if (!sectionIndex || !parentProject) throw new Error("Invalid notebook.");
    notebook = parentProject.path.replace(/\/index\.md$/, "").replace(/\.md$/, "");
  } else {
    const indexFile = await readGitHubFile(env, `${requestedNotebook}/_index.md`);
    if (!indexFile) throw new Error("Invalid notebook.");
    notebook = indexFile.path.split("/").slice(0, -1).join("/");
  }

  const isWritingNotebook = notebook.endsWith("/posts");
  const isProjectPieceNotebook = Boolean(pieceProjectSlug);
  const separator = isWritingNotebook ? "_" : "-";
  const slug = ensureSlug(payload.slug || title, separator);
  if (isProjectPieceNotebook && ["index", "_index"].includes(slug)) {
    throw new Error("Choose a different slug for a project writing.");
  }
  const date = ensureDate(payload.date);
  const [year, month] = date.split("-");
  const path = isWritingNotebook
    ? `${notebook}/${year}/${MONTHS_ES[Number(month) - 1]}/${slug}.md`
    : `${notebook}/${slug}.md`;
  const image = String(payload.image || "").trim();
  const thumbnail = String(payload.thumbnail || payload.thumb || "").trim();
  const explicitImageAlt = String(payload.imageAlt || payload.image_alt || "").trim();
  const caption = String(payload.caption || "").trim();
  const images = imageItemsFromPayload(payload.images);
  const coverAlt = explicitImageAlt || images[0]?.alt || "";
  const isPhotoNotebook = notebook.endsWith("/fotografia");
  const isProjectNotebook = notebook.endsWith("/proyectos-profesionales");
  let body = String(payload.body || (image || isProjectNotebook || isProjectPieceNotebook ? "" : `# ${title}\n`));
  if (book) body = createBookBody(book);
  const existing = await readGitHubFile(env, path);

  if (existing && !quote && !book) {
    throw new Error("A file already exists at this path.");
  }

  const frontMatter = {
    title,
    date,
    draft: payload.draft !== false,
    tags: tagsFromValue(payload.tags),
    summary: String(payload.summary || ""),
  };

  if (quote) {
    const attribution = [quote.author, quote.source, quote.year, quote.page && `p. ${quote.page}`]
      .filter(Boolean).join(", ");
    const plain = (value) => value.replace(/[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/g, "\\$&");
    body = `${quote.text.split(/\r?\n/).map((line) => `> ${plain(line)}`).join("\n")}\n\n— ${plain(attribution)}`;
    frontMatter.tags = [...new Set(["quote", ...frontMatter.tags])];
    frontMatter.quotes = [quote];
  }
  if (existing && !payload.date) frontMatter.date = splitMarkdown(existing.content).frontMatter.date || date;

  if (isWritingNotebook) {
    frontMatter.essay = payload.essay === true && payload.technical !== true;
    frontMatter.technical = payload.technical === true;
    frontMatter.pinned = payload.pinned === true;
  }

  if (payload.hidden) {
    frontMatter.hidden = true;
  }

  if (payload.arenaEnabled === true) {
    frontMatter.arena_enabled = true;
    if (String(payload.arenaChannelId || "").trim()) {
      frontMatter.arena_channel_id = String(payload.arenaChannelId).trim();
    }
  }

  if (isProjectNotebook) Object.assign(frontMatter, projectFields(payload));
  if (isProjectPieceNotebook) Object.assign(frontMatter, projectPieceFields(payload));

  if (isPhotoNotebook && frontMatter.tags.length === 0) {
    frontMatter.tags = ["photography"];
  }

  if (image) {
    frontMatter.image = image;
    if (thumbnail) {
      frontMatter.thumbnail = thumbnail;
    }
    frontMatter.image_alt = isPhotoNotebook ? coverAlt : coverAlt || title;

    if (caption) {
      frontMatter.caption = caption;
    }
    if (!frontMatter.summary && caption) {
      frontMatter.summary = caption;
    }
  }

  if (images.length > 1) {
    frontMatter.images = images;
  }

  normalizeBookFrontMatter(path, frontMatter, body);
  normalizePhotoFrontMatter(path, frontMatter);

  const content = formatMarkdown(frontMatter, body);
  if (existing) {
    if (content !== existing.content) throw new Error("A file already exists at this path.");
    return { path, url: contentPathToUrl(path), changed: false, frontMatter };
  }
  await writeGitHubFile(env, {
    path,
    content,
    message: commitMessage("Crea", path),
  });

  return {
    path,
    url: contentPathToUrl(path),
    changed: true,
    frontMatter,
  };
}

function imageItemsFromPayload(value) {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      const src = String(item?.src || item?.image || item?.url || "").trim();

      if (!src) return null;

      return {
        src,
        thumb: String(item?.thumb || item?.thumbnail || "").trim(),
        alt: String(item?.alt || item?.image_alt || "").trim(),
        caption: String(item?.caption || "").trim(),
      };
    })
    .filter(Boolean);
}

function canonicalNotebookSlug(slug) {
  return Object.hasOwn(LEGACY_NOTEBOOK_SLUGS, slug) ? LEGACY_NOTEBOOK_SLUGS[slug] : slug;
}

export async function createNotebook(env, payload) {
  const title = String(payload.title || "").trim();

  if (!title) {
    throw new Error("A notebook title is required.");
  }

  const slug = canonicalNotebookSlug(ensureSlug(payload.slug || title));
  const legacySlug = Object.keys(LEGACY_NOTEBOOK_SLUGS).find((key) => LEGACY_NOTEBOOK_SLUGS[key] === slug);
  const home = await readGitHubFile(env, "content/_index.md");
  const root = home?.path.startsWith("content/") ? "content" : "content_en";
  const path = `${root}/${slug}/_index.md`;
  const existing = await readGitHubFile(env, path)
    || await readGitHubFile(env, `content_es/${slug}/_index.md`)
    || (legacySlug && await readGitHubFile(env, `content_es/${legacySlug}/_index.md`));

  if (existing) {
    throw new Error("A notebook already exists at this path.");
  }

  const frontMatter = {
    title,
    description: String(payload.description || ""),
    date: ensureDate(payload.date),
    draft: payload.draft !== false,
  };

  if (payload.hidden) {
    frontMatter.hidden = true;
  }

  await writeGitHubFile(env, {
    path,
    content: formatMarkdown(frontMatter, String(payload.body || "")),
    message: commitMessage("Crea", path),
  });

  invalidateNotebooksCache();

  return { path, url: contentPathToUrl(path), changed: true, frontMatter };
}

export async function savePage(env, payload) {
  const current = await readGitHubFile(env, safeContentPath(payload.path));

  if (!current) {
    throw new Error("The file does not exist.");
  }

  const path = current.path;
  const parsed = splitMarkdown(current.content);
  const bookReading = payload.bookReading;
  if (bookReading != null && (!isBookContentPath(path) || typeof bookReading !== "object")) {
    throw new Error("Invalid book file.");
  }
  const patch = bookReading ? {} : payload.frontMatter || {};
  const frontMatter = {
    ...parsed.frontMatter,
    ...patch,
  };

  Object.entries(patch).forEach(([key, value]) => {
    if (value === null) delete frontMatter[key];
  });

  const body = bookReading
    ? updateBookReading(frontMatter, parsed.body, bookReading)
    : String(payload.body || "");
  if (
    bookReading
    && body === parsed.body
    && frontMatter.rating === parsed.frontMatter.rating
    && frontMatter.book_status === parsed.frontMatter.book_status
    && frontMatter.date_read === parsed.frontMatter.date_read
  ) {
    return { path, url: contentPathToUrl(path), changed: false, frontMatter };
  }
  if (isProjectRootSourcePath(path)) {
    applyProjectFields(frontMatter);
  } else if (isProjectPieceSourcePath(path)) {
    applyProjectPieceFields(frontMatter);
  }
  normalizeBookFrontMatter(path, frontMatter, body);
  normalizePhotoFrontMatter(path, frontMatter);

  const content = formatMarkdown(frontMatter, body);

  if (content === current.content) {
    return {
      path,
      url: contentPathToUrl(path),
      changed: false,
      frontMatter,
    };
  }

  const result = await writeGitHubFile(env, {
    path,
    content,
    message: commitMessage("Edita", path),
    sha: current.sha,
  });

  if (isNotebookIndex(path)) invalidateNotebooksCache();

  const mirrorPath = photographyMirrorPath(path);
  if (mirrorPath) {
    const mirrorCurrent = await readGitHubFile(env, mirrorPath);
    if (mirrorCurrent) {
      const mirrorParsed = splitMarkdown(mirrorCurrent.content);
      const mirrorFrontMatter = {
        ...mirrorParsed.frontMatter,
        ...(payload.frontMatter || {}),
      };
      Object.entries(payload.frontMatter || {}).forEach(([key, value]) => {
        if (value === null) delete mirrorFrontMatter[key];
      });
      normalizePhotoFrontMatter(mirrorPath, mirrorFrontMatter);
      const mirrorContent = formatMarkdown(mirrorFrontMatter, body);
      if (mirrorContent !== mirrorCurrent.content) {
        await writeGitHubFile(env, {
          path: mirrorCurrent.path,
          content: mirrorContent,
          message: commitMessage("Edita", mirrorCurrent.path),
          sha: mirrorCurrent.sha,
        });
      }
    }
  }

  return {
    path,
    url: contentPathToUrl(path),
    changed: true,
    frontMatter,
    commitSha: String(result?.commit?.sha || ""),
    mirrorPath: mirrorPath || null,
  };
}

export async function savePageFrontMatter(env, pathValue, patch) {
  const current = await readGitHubFile(env, safeContentPath(pathValue));

  if (!current) {
    throw new Error("The file does not exist.");
  }

  const path = current.path;
  const parsed = splitMarkdown(current.content);
  const frontMatter = {
    ...parsed.frontMatter,
    ...(patch || {}),
  };

  Object.entries(patch || {}).forEach(([key, value]) => {
    if (value === null) delete frontMatter[key];
  });
  normalizePhotoFrontMatter(path, frontMatter);

  const content = formatMarkdown(frontMatter, parsed.body);

  if (content === current.content) {
    return {
      path,
      url: contentPathToUrl(path),
      changed: false,
      frontMatter,
    };
  }

  const result = await writeGitHubFile(env, {
    path,
    content,
    message: commitMessage("Edita", path),
    sha: current.sha,
  });

  if (isNotebookIndex(path)) invalidateNotebooksCache();

  const mirrorPath = photographyMirrorPath(path);
  if (mirrorPath) {
    const mirrorCurrent = await readGitHubFile(env, mirrorPath);
    if (mirrorCurrent) {
      const mirrorParsed = splitMarkdown(mirrorCurrent.content);
      const mirrorFrontMatter = {
        ...mirrorParsed.frontMatter,
        ...(patch || {}),
      };
      Object.entries(patch || {}).forEach(([key, value]) => {
        if (value === null) delete mirrorFrontMatter[key];
      });
      normalizePhotoFrontMatter(mirrorPath, mirrorFrontMatter);
      const mirrorContent = formatMarkdown(mirrorFrontMatter, mirrorParsed.body);
      if (mirrorContent !== mirrorCurrent.content) {
        await writeGitHubFile(env, {
          path: mirrorCurrent.path,
          content: mirrorContent,
          message: commitMessage("Edita", mirrorCurrent.path),
          sha: mirrorCurrent.sha,
        });
      }
    }
  }

  return {
    path,
    url: contentPathToUrl(path),
    changed: true,
    frontMatter,
    commitSha: String(result?.commit?.sha || ""),
    mirrorPath: mirrorPath || null,
  };
}

export async function deleteImage(env, payload) {
  const path = uploadPathFromValue(payload.path || payload.url);
  const deleted = await deleteUploadPath(env, path);

  return {
    path,
    deleted,
  };
}

export async function deletePage(env, payload) {
  const requestedPath = safeContentPath(payload.path);

  if (isNotebookIndex(requestedPath)) {
    throw new Error("Use Delete notebook to remove its index page.");
  }

  const current = await readGitHubFile(env, requestedPath);

  if (!current) {
    throw new Error("The file does not exist.");
  }

  const path = current.path;
  const parsed = splitMarkdown(current.content);
  const imagePaths = payload.deleteImages ? collectUploadReferences(parsed.frontMatter, parsed.body) : [];
  const deletedImages = [];

  await deleteGitHubFile(env, {
    path,
    message: commitMessage("Elimina", path),
    sha: current.sha,
  });

  const mirrorPath = photographyMirrorPath(path);
  if (mirrorPath) {
    const mirrorCurrent = await readGitHubFile(env, mirrorPath);
    if (mirrorCurrent) {
      await deleteGitHubFile(env, {
        path: mirrorCurrent.path,
        message: commitMessage("Elimina", mirrorCurrent.path),
        sha: mirrorCurrent.sha,
      });
    }
  }

  for (const imagePath of imagePaths) {
    if (await deleteUploadPath(env, imagePath)) {
      deletedImages.push(imagePath);
    }
  }

  const deletedUrl = contentPathToUrl(path);
  const retiredAlternate = legacySourcePrefix(path) && RETIRED_ALTERNATE_MAIN_PATHS.includes(deletedUrl);
  return {
    path,
    deletedUrl: retiredAlternate ? "" : deletedUrl,
    deletedImages,
    url: fallbackUrlForContent(path),
    mirrorPath: mirrorPath || null,
  };
}

export async function deleteNotebook(env, payload) {
  const requestedNotebook = safeNotebookPath(payload.path);

  if (PROTECTED_NOTEBOOKS.has(requestedNotebook)) {
    throw new Error("This notebook cannot be deleted from the editor.");
  }

  const snapshot = await readRepositorySnapshot(env);
  const mergedNotebook = mergedNotebookPath(requestedNotebook);
  const legacyNotebook = projectionSourcePath(`${requestedNotebook}/_index.md`).replace(/\/_index\.md$/, "");
  const notebook = [mergedNotebook, requestedNotebook, legacyNotebook].find((candidate) =>
    snapshot.tree.some((entry) => entry.type === "blob" && entry.path.startsWith(`${candidate}/`)),
  ) || requestedNotebook;
  const files = snapshot.tree
    .filter((entry) => entry.type === "blob" && entry.path.startsWith(`${notebook}/`))
    .sort((a, b) => b.path.localeCompare(a.path));

  if (!files.length) {
    throw new Error("The notebook is empty or does not exist.");
  }

  const imagePaths = new Set();

  if (payload.deleteImages) {
    const projectedMarkdown = await projectedNotebookMarkdown(env, notebook);

    for (const entry of files) {
      if (!entry.path.endsWith(".md")) continue;
      let markdown = projectedMarkdown.get(projectionSourcePath(entry.path));

      if (markdown === undefined) {
        const current = await readGitHubFile(env, entry.path);
        if (!current) continue;
        markdown = current.content;
      }

      const parsed = splitMarkdown(markdown);
      collectUploadReferences(parsed.frontMatter, parsed.body).forEach((path) => imagePaths.add(path));
    }
  }

  await deleteGitHubFiles(env, {
    files,
    message: commitMessage("Elimina notebook", notebook),
    commitSha: snapshot.commitSha,
    treeSha: snapshot.treeSha,
  });

  const deletedImages = [];

  for (const imagePath of imagePaths) {
    if (await deleteUploadPath(env, imagePath)) {
      deletedImages.push(imagePath);
    }
  }

  invalidateNotebooksCache();

  return {
    path: notebook,
    deletedUrl: contentPathToUrl(`${notebook}/_index.md`),
    deletedFiles: files.map((entry) => entry.path),
    deletedImages,
    url: "/",
  };
}

export async function uploadImage(env, payload) {
  const name = String(payload.name || "").trim();
  const match = String(payload.data || "").match(/^data:([^;]+);base64,([A-Za-z0-9+/=\s]+)$/);

  if (!name || !match) {
    throw new Error("Invalid image.");
  }

  const mime = match[1];
  const base64 = match[2].replace(/\s/g, "");
  const extension = extensionOf(name);
  const expectedMime = IMAGE_MIME_BY_EXTENSION.get(extension);

  if (!expectedMime || expectedMime !== mime) {
    throw new Error("Unsupported image format.");
  }

  const approxBytes = Math.floor((base64.length * 3) / 4);

  if (approxBytes > MAX_UPLOAD_BYTES) {
    throw new Error("The image is too large.");
  }
  assertImageSignature(extension, base64);

  const [year, month] = dateInMexico().split("-");
  const baseName = ensureSlug(name.replace(/\.[^.]+$/, ""));
  const path = safeUploadPath(`${UPLOAD_ROOT}/${year}/${month}/${baseName}-${Date.now()}${extension}`);
  const alt = String(payload.alt || name.replace(/\.[^.]+$/, "")).trim();

  await writeGitHubFileBase64(env, {
    path,
    contentBase64: base64,
    message: commitMessage("Sube", path),
  });

  const url = uploadPathToUrl(path);

  return {
    path,
    url,
    markdown: `![${alt}](${url})`,
  };
}

export function normalizeContentPath(path) {
  return safeContentPath(normalizeRepoPath(path));
}
