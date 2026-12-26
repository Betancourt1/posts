import { contentStoragePath } from "../../../functions/_lib/content-storage.js";
import { sitePathForStoredRoute } from "../../../functions/_lib/paths.js";
import {
  isProjectPiecePath,
  projectSlugFromPath,
  sortProjectPieces,
} from "../../../functions/_lib/project-links.js";
import { renderMarkdown } from "./content-projector.mjs";
import { catalogEntry, catalogOrder } from "./catalog.mjs";
import { contentExcerpt } from "./content-excerpt.mjs";

const SUPPORTED_BODY_TONE = /\{\{(?:green|blue|amber)\|[^{}\n]+\}\}/;

const GRAPH_IGNORED_TAGS = new Set([
  "book",
  "read",
  "currently-reading",
  "to-read",
  "essays",
  "essay",
  "note",
  "quote",
  "libro",
  "leído",
  "leyendo",
  "por-leer",
  "ensayo",
  "nota",
  "zettelkasten",
  "cita",
]);

function documentColumns(alias, { body = false, tags = true } = {}) {
  return `
    ${alias}.id,
    ${alias}.document_key AS documentKey,
    ${alias}.source_path AS sourcePath,
    ${alias}.kind,
    ${alias}.section,
    ${alias}.title,
    ${alias}.date,
    ${alias}.summary,
    ${alias}.description,
    ${alias}.translation_key AS catalogKey,
    ${body ? `${alias}.body_markdown AS bodyMarkdown,
    ${alias}.body_text AS bodyText,
    ${alias}.body_html AS bodyHtml,` : ""}
    ${alias}.frontmatter_json AS frontmatterJson,
    ${alias}.draft,
    ${alias}.hidden,
    ${alias}.searchable,
    ${alias}.generated,
    ${alias}.updated_at AS updatedAt${tags ? `,
    COALESCE((
      SELECT json_group_array(json_object(
        'label', ordered_tags.label,
        'slug', ordered_tags.slug
      ))
      FROM (
        SELECT tags.label, tags.slug
        FROM document_tags
        JOIN tags ON tags.id = document_tags.tag_id
        WHERE document_tags.document_id = ${alias}.id
        ORDER BY document_tags.position
      ) AS ordered_tags
    ), '[]') AS tagsJson` : ""}
  `;
}

function parseJson(value, fallback, field) {
  if (value === null || value === undefined || value === "") return fallback;
  try {
    return JSON.parse(value);
  } catch (error) {
    throw new TypeError(`Invalid ${field} JSON in the content projection.`, {
      cause: error,
    });
  }
}

function hydrateDocument(row) {
  if (!row) return null;

  const { frontmatterJson, tagsJson, ...document } = row;
  const hydrated = {
    ...document,
    sourcePath: contentStoragePath(document.sourcePath),
    draft: Boolean(document.draft),
    hidden: Boolean(document.hidden),
    searchable: Boolean(document.searchable),
    generated: Boolean(document.generated),
    frontMatter: parseJson(frontmatterJson, {}, "front matter"),
    tags: parseJson(tagsJson, [], "tags"),
  };

  if (
    typeof hydrated.bodyMarkdown === "string"
    && SUPPORTED_BODY_TONE.test(hydrated.bodyMarkdown)
  ) {
    const rendered = renderMarkdown(
      hydrated.bodyMarkdown,
      hydrated.canonicalPath || hydrated.path || "/",
    );
    hydrated.bodyHtml = rendered.bodyHtml;
    hydrated.bodyText = rendered.bodyText;
  }

  return hydrated;
}

function hydrateDocuments(result) {
  return (result.results || []).map((row) => hydrateDocument({
    ...row,
    path: sitePathForStoredRoute(row.path),
  }));
}

function positiveLimit(value, fallback, maximum = 1000) {
  const number = Number(value ?? fallback);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(maximum, Math.max(1, Math.trunc(number)));
}

function visibilityOptions(options = {}) {
  return {
    includeDrafts: options.includeDrafts ? 1 : 0,
    includeHidden: options.includeHidden ? 1 : 0,
  };
}

function documentId(value) {
  const id = Number(value && typeof value === "object" ? value.id : value);
  if (!Number.isInteger(id) || id < 1) {
    throw new TypeError(`Invalid document id: ${value}`);
  }
  return id;
}

function decodedPath(value) {
  try {
    return decodeURI(value);
  } catch {
    return value;
  }
}

export function normalizeRoute(value) {
  let input = value instanceof URL ? value.pathname : String(value ?? "").trim();
  if (!input) return "/";

  input = input.replaceAll("\\", "/");
  let path;
  if (/^https?:\/\//i.test(input)) {
    try {
      path = new URL(input).pathname;
    } catch {
      path = input.split(/[?#]/, 1)[0];
    }
  } else {
    path = input.split(/[?#]/, 1)[0];
  }

  path = decodedPath(path).normalize("NFC").replace(/\/{2,}/g, "/");
  if (!path.startsWith("/")) path = `/${path}`;
  if (path.endsWith("/index.html")) path = path.slice(0, -"index.html".length);
  if (path === "/es") path = "/es/";

  const lastSegment = path.split("/").filter(Boolean).at(-1) || "";
  if (path !== "/" && !path.endsWith("/") && !lastSegment.includes(".")) {
    path += "/";
  }

  return path;
}

export async function resolveDocument(db, path, options = {}) {
  const normalizedPath = normalizeRoute(path);
  const { includeDrafts } = visibilityOptions(options);
  const row = await db.prepare(`
    SELECT
      ${documentColumns("d", { body: true, tags: options.tags !== false })},
      requested.kind AS routeKind,
      requested.path AS requestedPath,
      canonical.path AS canonicalPath,
      canonical.path AS path
    FROM routes AS requested
    JOIN documents AS d ON d.id = requested.document_id
    JOIN routes AS canonical
      ON canonical.document_id = d.id
     AND canonical.kind = 'canonical'
    WHERE requested.path = ?
      AND (? = 1 OR d.draft = 0)
    LIMIT 1
  `).bind(normalizedPath, includeDrafts).first();

  return hydrateDocument(row);
}

export async function documentTags(db, id) {
  const result = await db.prepare(`
    SELECT tags.id, tags.label, tags.slug, document_tags.position
    FROM document_tags
    JOIN tags ON tags.id = document_tags.tag_id
    WHERE document_tags.document_id = ?
    ORDER BY document_tags.position
  `).bind(documentId(id)).all();

  return result.results || [];
}

export async function sectionItems(db, section, options = {}) {
  const { includeDrafts, includeHidden } = visibilityOptions(options);
  const key = String(section || "").trim();
  const limit = options.fullCatalog && options.limit == null ? -1 : positiveLimit(options.limit, 500);
  const alternate = key === "books" ? "libros" : key;
  const technical = "d.section = 'posts' AND COALESCE(json_extract(d.frontmatter_json, '$.technical'), 0) = 1";
  const filter = key === "proyectos-profesionales"
    ? `(d.section IN (?, ?) OR (${technical}))`
    : "d.section IN (?, ?)";
  const result = await db.prepare(`
    SELECT
      ${documentColumns("d", { body: options.body === true, tags: options.tags !== false })},
      canonical.path AS path
    FROM documents AS d
    JOIN routes AS canonical
      ON canonical.document_id = d.id
     AND canonical.kind = 'canonical'
    WHERE ${filter}
      AND d.kind = 'page'
      AND (? = 1 OR d.draft = 0)
      AND (? = 1 OR d.hidden = 0)
      AND ${catalogEntry()}
    ORDER BY
      CASE WHEN d.date IS NULL OR d.date = '' THEN 1 ELSE 0 END,
      d.date DESC,
      d.title COLLATE NOCASE DESC,
      canonical.path DESC
    LIMIT ?
  `).bind(key, alternate, includeDrafts, includeHidden, limit).all();

  return hydrateDocuments(result);
}

export async function navSections(db, options = {}) {
  const { includeDrafts, includeHidden } = visibilityOptions(options);
  const result = await db.prepare(`
    SELECT
      d.title,
      d.section,
      canonical.path AS path
    FROM documents AS d
    JOIN routes AS canonical
      ON canonical.document_id = d.id
     AND canonical.kind = 'canonical'
    WHERE ${catalogEntry()}
      AND (
        d.kind = 'section'
        OR (
          d.kind IN ('home', 'page')
          AND canonical.path IN ('/', '/es/', '/about/', '/es/about/', '/cv/', '/es/cv/')
        )
      )
      AND d.section NOT IN ('archives', 'tags')
      AND (? = 1 OR d.draft = 0)
      AND (? = 1 OR d.hidden = 0)
    ORDER BY d.title COLLATE NOCASE, canonical.path
  `).bind(includeDrafts, includeHidden).all();

  return (result.results || []).map((row) => ({ ...row, path: sitePathForStoredRoute(row.path) }));
}

export async function archiveItems(db, options = {}) {
  const { includeDrafts, includeHidden } = visibilityOptions(options);
  const limit = positiveLimit(options.limit, 1000);
  const result = await db.prepare(`
    SELECT
      ${documentColumns("d", { tags: options.tags !== false })},
      canonical.path AS path,
      CASE
        WHEN d.date IS NULL OR d.date = '' THEN NULL
        ELSE substr(d.date, 1, 4)
      END AS year
    FROM documents AS d
    JOIN routes AS canonical
      ON canonical.document_id = d.id
     AND canonical.kind = 'canonical'
    WHERE ${catalogEntry()}
      AND d.kind = 'page'
      AND d.section <> ''
      AND d.section <> 'about'
      AND (? = 1 OR d.draft = 0)
      AND (? = 1 OR d.hidden = 0)
    ORDER BY
      CASE WHEN d.date IS NULL OR d.date = '' THEN 1 ELSE 0 END,
      d.date DESC,
      d.title COLLATE NOCASE DESC,
      canonical.path DESC
    LIMIT ?
  `).bind(includeDrafts, includeHidden, limit).all();

  return hydrateDocuments(result);
}

export async function archiveMonthCounts(db, options = {}) {
  const { includeDrafts, includeHidden } = visibilityOptions(options);
  const limit = positiveLimit(options.limit, 1000);
  const result = await db.prepare(`
    WITH archive_rows AS (
      SELECT substr(d.date, 1, 7) AS month
      FROM documents AS d
      JOIN routes AS canonical
        ON canonical.document_id = d.id
       AND canonical.kind = 'canonical'
      WHERE ${catalogEntry()}
        AND d.kind = 'page'
        AND d.section <> ''
        AND d.section <> 'about'
        AND (? = 1 OR d.draft = 0)
        AND (? = 1 OR d.hidden = 0)
      ORDER BY
        CASE WHEN d.date IS NULL OR d.date = '' THEN 1 ELSE 0 END,
        d.date DESC,
        d.title COLLATE NOCASE DESC,
        canonical.path DESC
      LIMIT ?
    )
    SELECT month AS key, COUNT(*) AS count
    FROM archive_rows
    WHERE month GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]'
    GROUP BY month
    ORDER BY month DESC
    LIMIT 12
  `).bind(includeDrafts, includeHidden, limit).all();

  return (result.results || []).map(({ key, count }) => ({
    key,
    count: Number(count),
  }));
}

export async function homePosts(db) {
  const result = await db.prepare(`
    WITH published AS (
      SELECT d.id, d.date, canonical.path, d.translation_key, d.frontmatter_json
      FROM documents AS d
      JOIN routes AS canonical ON canonical.document_id = d.id AND canonical.kind = 'canonical'
      WHERE d.kind = 'page' AND d.section = 'posts'
        AND d.draft = 0 AND d.hidden = 0
        AND ${catalogEntry()}
    ), latest AS (
      SELECT id FROM published
      WHERE json_extract(frontmatter_json, '$.essay') = 1
        AND COALESCE(json_extract(frontmatter_json, '$.technical'), 0) <> 1
      ORDER BY date DESC, path DESC LIMIT 1
    )
    SELECT ${documentColumns("d", { body: true })}, published.path,
      published.id IN (SELECT id FROM latest) AS latestEssay
    FROM published
    JOIN documents AS d ON d.id = published.id
    WHERE published.id IN (SELECT id FROM latest)
      OR COALESCE(json_extract(published.frontmatter_json, '$.pinned'), EXISTS (
        SELECT 1 FROM documents AS previous
        WHERE previous.translation_key = published.translation_key
          AND previous.kind = 'page' AND previous.section = 'posts'
          AND previous.draft = 0 AND previous.hidden = 0
          AND json_extract(previous.frontmatter_json, '$.pinned') = 1
      )) = 1
    ORDER BY latestEssay DESC, published.date DESC, published.path DESC
  `).all();
  return hydrateDocuments(result);
}

export async function recentPosts(db, options = {}) {
  const { includeDrafts, includeHidden } = visibilityOptions(options);
  const limit = positiveLimit(options.limit, 10);
  const result = await db.prepare(`
    SELECT
      ${documentColumns("d")},
      canonical.path AS path
    FROM documents AS d
    JOIN routes AS canonical
      ON canonical.document_id = d.id
     AND canonical.kind = 'canonical'
    WHERE ${catalogEntry()}
      AND d.kind = 'page'
      AND d.section <> ''
      AND d.section NOT IN ('about', 'cv')
      AND (? = 1 OR d.draft = 0)
      AND (? = 1 OR d.hidden = 0)
    ORDER BY
      CASE WHEN d.date IS NULL OR d.date = '' THEN 1 ELSE 0 END,
      d.date DESC,
      d.title COLLATE NOCASE DESC,
      canonical.path DESC
    LIMIT ?
  `).bind(includeDrafts, includeHidden, limit).all();

  return hydrateDocuments(result);
}

export async function tagIndex(db, options = {}) {
  const { includeDrafts, includeHidden } = visibilityOptions(options);
  const result = await db.prepare(`
    SELECT MIN(tags.id) AS id, MIN(tags.label) AS label, tags.slug, COUNT(*) AS count
    FROM tags
    JOIN document_tags ON document_tags.tag_id = tags.id
    JOIN documents AS d ON d.id = document_tags.document_id
    WHERE ${catalogEntry()}
      AND d.kind = 'page'
      AND (? = 1 OR d.draft = 0)
      AND (? = 1 OR d.hidden = 0)
    GROUP BY tags.slug
    ORDER BY tags.label COLLATE NOCASE, tags.slug
  `).bind(includeDrafts, includeHidden).all();

  return result.results || [];
}

export async function tagResults(db, slug, options = {}) {
  const { includeDrafts, includeHidden } = visibilityOptions(options);
  const limit = positiveLimit(options.limit, 500);
  let normalizedSlug = String(slug || "").trim();
  try {
    normalizedSlug = decodeURIComponent(normalizedSlug);
  } catch {
    // A malformed encoded slug cannot match a stored tag.
  }
  normalizedSlug = normalizedSlug.normalize("NFC");

  const result = await db.prepare(`
    SELECT
      ${documentColumns("d", { body: true })},
      canonical.path AS path,
      selected_tag.label AS tagLabel,
      selected_tag.slug AS tagSlug
    FROM tags AS selected_tag
    JOIN document_tags ON document_tags.tag_id = selected_tag.id
    JOIN documents AS d ON d.id = document_tags.document_id
    JOIN routes AS canonical
      ON canonical.document_id = d.id
     AND canonical.kind = 'canonical'
    WHERE selected_tag.slug = ?
      AND ${catalogEntry()}
      AND d.kind = 'page'
      AND (? = 1 OR d.draft = 0)
      AND (? = 1 OR d.hidden = 0)
    ORDER BY
      CASE WHEN d.date IS NULL OR d.date = '' THEN 1 ELSE 0 END,
      d.date DESC,
      d.title COLLATE NOCASE DESC,
      canonical.path DESC
    LIMIT ?
  `).bind(
    normalizedSlug,
    includeDrafts,
    includeHidden,
    limit,
  ).all();

  return hydrateDocuments(result);
}

export async function backlinks(db, id, options = {}) {
  const { includeDrafts, includeHidden } = visibilityOptions(options);
  const result = await db.prepare(`
    SELECT
      ${documentColumns("source")},
      canonical.path AS path,
      inbound.ordinal AS linkOrdinal,
      link.href AS linkHref,
      link.label AS linkLabel
    FROM documents AS target
    JOIN (
      SELECT source_document_id, MIN(ordinal) AS ordinal
      FROM links
      WHERE target_document_id = ?
      GROUP BY source_document_id
    ) AS inbound
    JOIN documents AS source ON source.id = inbound.source_document_id
    JOIN links AS link
      ON link.source_document_id = inbound.source_document_id
     AND link.ordinal = inbound.ordinal
    JOIN routes AS canonical
      ON canonical.document_id = source.id
     AND canonical.kind = 'canonical'
    WHERE target.id = ?
      AND source.id <> target.id
      AND ${catalogEntry("source")}
      AND (? = 1 OR source.draft = 0)
      AND (? = 1 OR source.hidden = 0)
    ORDER BY
      CASE WHEN source.date IS NULL OR source.date = '' THEN 1 ELSE 0 END,
      source.date DESC,
      source.title COLLATE NOCASE,
      canonical.path
  `).bind(
    documentId(id),
    documentId(id),
    includeDrafts,
    includeHidden,
  ).all();

  return hydrateDocuments(result);
}

function ftsQuery(value) {
  const terms = String(value || "")
    .normalize("NFC")
    .match(/[\p{L}\p{N}]+/gu)
    ?.slice(0, 8);
  if (!terms?.length) return null;
  return terms.map((term) => `"${term}"*`).join(" AND ");
}

export async function searchDocuments(db, query, limit = 20) {
  const match = ftsQuery(query);
  if (!match) return [];

  const result = await db.prepare(`
    WITH matches AS MATERIALIZED (
      SELECT d.id, d.translation_key, d.generated,
        bm25(documents_fts, 8.0, 4.0, 1.0, 2.0) AS rank,
        snippet(documents_fts, 2, '', '', ' … ', 24) AS excerpt
      FROM documents_fts
      JOIN documents AS d ON d.id = documents_fts.rowid
      WHERE documents_fts MATCH ?
        AND d.searchable = 1 AND d.draft = 0 AND d.hidden = 0
        AND (d.generated = 0 OR ${catalogEntry()})
    )
    SELECT
      ${documentColumns("d")},
      canonical.path AS path,
      matches.rank,
      matches.excerpt
    FROM matches
    JOIN documents AS d ON d.id = matches.id
    JOIN routes AS canonical
      ON canonical.document_id = d.id
     AND canonical.kind = 'canonical'
    WHERE NOT EXISTS (
      SELECT 1 FROM matches AS preferred
      WHERE preferred.translation_key = matches.translation_key
        AND (${catalogOrder("preferred")}) < (${catalogOrder("matches")})
    )
    ORDER BY matches.rank, d.date DESC, d.title COLLATE NOCASE, canonical.path
    LIMIT ?
  `).bind(match, positiveLimit(limit, 20, 100)).all();

  return hydrateDocuments(result).map((document) => ({
    ...document,
    excerpt: ["books", "libros"].includes(document.section)
      ? contentExcerpt(document)
      : document.excerpt,
  }));
}

export async function graphRows(db) {
  const result = await db.prepare(`
    SELECT
      d.id AS documentId,
      d.title,
      canonical.path,
      tags.label AS tagLabel,
      tags.slug AS tagSlug,
      document_tags.position AS tagPosition
    FROM documents AS d
    JOIN routes AS canonical
      ON canonical.document_id = d.id
     AND canonical.kind = 'canonical'
    JOIN document_tags ON document_tags.document_id = d.id
    JOIN tags ON tags.id = document_tags.tag_id
    WHERE ${catalogEntry()}
      AND d.kind = 'page'
      AND d.draft = 0
      AND d.hidden = 0
    ORDER BY d.title COLLATE NOCASE, canonical.path, document_tags.position
  `).all();

  const documents = new Map();
  for (const row of result.results || []) {
    const label = String(row.tagLabel || "");
    if (GRAPH_IGNORED_TAGS.has(label.toLowerCase())) continue;

    if (!documents.has(row.documentId)) {
      documents.set(row.documentId, {
        documentId: row.documentId,
        title: row.title,
        path: sitePathForStoredRoute(row.path),
        tags: [],
      });
    }
    documents.get(row.documentId).tags.push({
      label,
      slug: row.tagSlug,
      path: `/tags/${row.tagSlug}/`,
    });
  }

  return [...documents.values()];
}

export async function infrastructureRows(db) {
  const result = await db.prepare(`
    SELECT
      ${documentColumns("d", { body: true })},
      canonical.path AS path
    FROM documents AS d
    JOIN routes AS canonical
      ON canonical.document_id = d.id
     AND canonical.kind = 'canonical'
    WHERE ${catalogEntry()}
      AND d.kind = 'page'
      AND d.draft = 0
      AND d.hidden = 0
    ORDER BY d.section COLLATE NOCASE, d.title COLLATE NOCASE, canonical.path
  `).all();

  return hydrateDocuments(result);
}

export async function latestSyncTimestamp(db) {
  const row = await db.prepare(`
    SELECT finished_at AS finishedAt
    FROM sync_runs
    WHERE status = 'complete'
      AND finished_at IS NOT NULL
    ORDER BY id DESC
    LIMIT 1
  `).first();

  return row?.finishedAt || null;
}

export async function projectDossierPieces(db, slug, options = {}) {
  const cleanSlug = String(slug || "").trim();
  if (!cleanSlug) return [];
  const { includeDrafts, includeHidden } = visibilityOptions(options);
  const enPrefix = `/proyectos-profesionales/${cleanSlug}/%`;
  const esPrefix = `/es/proyectos-profesionales/${cleanSlug}/%`;
  const result = await db.prepare(`
    SELECT
      ${documentColumns("d", { body: options.body === true, tags: options.tags !== false })},
      canonical.path AS path
    FROM documents AS d
    JOIN routes AS canonical
      ON canonical.document_id = d.id
     AND canonical.kind = 'canonical'
    WHERE d.section = 'proyectos-profesionales'
      AND d.kind = 'page'
      AND (canonical.path LIKE ? OR canonical.path LIKE ?)
      AND (? = 1 OR d.draft = 0)
      AND (? = 1 OR d.hidden = 0)
      AND ${catalogEntry()}
    LIMIT ?
  `).bind(enPrefix, esPrefix, includeDrafts, includeHidden, positiveLimit(options.limit, 200)).all();

  const pieces = hydrateDocuments(result).filter(
    (doc) => isProjectPiecePath(doc.path) && projectSlugFromPath(doc.path) === cleanSlug,
  );
  return sortProjectPieces(pieces);
}

export async function projectLinkedWritings(db, slug, internalPaths = [], options = {}) {
  const cleanSlug = String(slug || "").trim();
  const normalizedPaths = new Set(
    (Array.isArray(internalPaths) ? internalPaths : [])
      .filter((href) => typeof href === "string" && href.startsWith("/"))
      .map((href) => normalizeRoute(href)),
  );
  if (!cleanSlug && !normalizedPaths.size) return [];

  const { includeDrafts, includeHidden } = visibilityOptions(options);
  const byProjectResult = cleanSlug
    ? await db.prepare(`
      SELECT
        ${documentColumns("d", { body: false, tags: false })},
        canonical.path AS path
      FROM documents AS d
      JOIN routes AS canonical
        ON canonical.document_id = d.id
       AND canonical.kind = 'canonical'
      WHERE d.section = 'posts'
        AND d.kind = 'page'
        AND lower(COALESCE(json_extract(d.frontmatter_json, '$.project'), '')) = lower(?)
        AND (? = 1 OR d.draft = 0)
        AND (? = 1 OR d.hidden = 0)
        AND ${catalogEntry()}
      ORDER BY
        CASE WHEN d.date IS NULL OR d.date = '' THEN 1 ELSE 0 END,
        d.date DESC,
        d.title COLLATE NOCASE ASC
      LIMIT 100
    `).bind(cleanSlug, includeDrafts, includeHidden).all()
    : { results: [] };

  const seen = new Map();
  for (const doc of hydrateDocuments(byProjectResult)) {
    seen.set(doc.path, doc);
  }

  for (const targetPath of normalizedPaths) {
    if (seen.has(targetPath)) continue;
    const doc = await resolveDocument(db, targetPath, { ...options, tags: false })
      || await resolveDocument(db, `/es${targetPath}`, { ...options, tags: false });
    if (!doc || doc.kind !== "page") continue;
    if (!options.includeHidden && doc.hidden) continue;
    const sitePath = sitePathForStoredRoute(doc.canonicalPath || doc.path);
    seen.set(sitePath, { ...doc, path: sitePath });
  }

  return [...seen.values()];
}

export async function projectCompendiumCounts(db, options = {}) {
  const { includeDrafts, includeHidden } = visibilityOptions(options);
  const [piecesResult, linkedResult] = await Promise.all([
    db.prepare(`
      SELECT canonical.path AS path
      FROM documents AS d
      JOIN routes AS canonical
        ON canonical.document_id = d.id
       AND canonical.kind = 'canonical'
      WHERE d.section = 'proyectos-profesionales'
        AND d.kind = 'page'
        AND (? = 1 OR d.draft = 0)
        AND (? = 1 OR d.hidden = 0)
        AND ${catalogEntry()}
    `).bind(includeDrafts, includeHidden).all(),
    db.prepare(`
      SELECT lower(json_extract(d.frontmatter_json, '$.project')) AS slug
      FROM documents AS d
      WHERE d.section = 'posts'
        AND d.kind = 'page'
        AND json_extract(d.frontmatter_json, '$.project') IS NOT NULL
        AND trim(json_extract(d.frontmatter_json, '$.project')) <> ''
        AND (? = 1 OR d.draft = 0)
        AND (? = 1 OR d.hidden = 0)
        AND ${catalogEntry()}
    `).bind(includeDrafts, includeHidden).all(),
  ]);

  const counts = {};
  const ensure = (slug) => {
    if (!counts[slug]) counts[slug] = { pieces: 0, linkedPosts: 0 };
    return counts[slug];
  };

  for (const row of piecesResult.results || []) {
    const sitePath = sitePathForStoredRoute(row.path);
    if (!isProjectPiecePath(sitePath)) continue;
    const slug = projectSlugFromPath(sitePath);
    if (slug) ensure(slug).pieces += 1;
  }

  for (const row of linkedResult.results || []) {
    const slug = String(row.slug || "").trim();
    if (slug) ensure(slug).linkedPosts += 1;
  }

  return counts;
}
