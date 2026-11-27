// The first resource is the action shown on the catalog card.
export const projectTypes = {
  demo: "Demo",
  code: "Code",
  writing: "Writing",
  data: "Data",
};

export const projectStatuses = {
  live: "Live",
  archived: "Archived",
  private: "Private",
  research: "Research",
};

export const projectEvidenceKinds = {
  image: "Image",
  diagram: "Diagram",
  video: "Video",
  interactive: "Interactive",
  code: "Code",
  document: "Document",
  data: "Data",
  artifact: "Artifact",
};

export const projectPieceTypes = {
  essay: "Essay",
  architecture: "Architecture",
  methodology: "Methodology",
  devlog: "Devlog",
  analysis: "Analysis",
  postmortem: "Postmortem",
  note: "Note",
};

export const projectCardSizes = {
  hero: "Full width (12 col)",
  wide: "Wide (7 col)",
  half: "Half (6 col)",
  narrow: "Compact (5 col)",
};

// Optional presentation fields. They are normalized on save and never required.
export const projectOptionalFields = [
  "role",
  "period",
  "org",
  "status",
  "highlights",
  "order",
  "technologies",
  "evidence",
  "card_size",
  "cover",
];
export const projectPieceOptionalFields = ["piece_type", "order"];
const MAX_HIGHLIGHTS = 4;
const MAX_EVIDENCE = 24;

export function projectStatusLabel(status) {
  return Object.hasOwn(projectStatuses, status) ? projectStatuses[status] : "";
}

export function projectEvidenceLabel(kind) {
  return Object.hasOwn(projectEvidenceKinds, kind) ? projectEvidenceKinds[kind] : "";
}

export function projectPieceTypeLabel(type) {
  return Object.hasOwn(projectPieceTypes, type) ? projectPieceTypes[type] : "";
}

export function validProjectUrl(href) {
  return typeof href === "string" && !/[\s\\]/.test(href) &&
    (/^https?:\/\/[^/]/i.test(href) || /^\/(?!\/)/.test(href));
}

export function validInteractiveSrc(src) {
  if (!validProjectUrl(src)) return false;
  if (src.startsWith("/visuals/")) return true;
  return /^https:\/\/[^/]/i.test(src);
}

export function validProjectLink(link) {
  return Object.hasOwn(projectTypes, link?.type) &&
    typeof link.label === "string" && !!link.label.trim() &&
    validProjectUrl(link.href);
}

// Single-line text: front matter is rewritten line by line, so newlines and control characters are collapsed.
function cleanText(value) {
  if (typeof value === "number" && Number.isFinite(value)) value = String(value);
  return typeof value === "string" ? value.replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, " ").trim() : "";
}

function cleanMultilineText(value) {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n?/g, "\n").replace(/\0/g, "").trimEnd();
}

// Comma-separated strings are only a shorthand for short names (technologies, tags); prose lists never split.
function textList(value, { split = true } = {}) {
  const items = Array.isArray(value) ? value : typeof value === "string" ? (split ? value.split(",") : [value]) : [];
  return items.map(cleanText).filter(Boolean);
}

function uniqueText(value) {
  const seen = new Set();
  return textList(value).filter((item) => !seen.has(item.toLowerCase()) && seen.add(item.toLowerCase()));
}

function explicitStatus(value) {
  const status = cleanText(value).toLowerCase();
  return Object.hasOwn(projectStatuses, status) ? status : "";
}

function explicitPieceType(value) {
  const type = cleanText(value).toLowerCase();
  return Object.hasOwn(projectPieceTypes, type) ? type : "";
}

function explicitCardSize(value) {
  const size = cleanText(value).toLowerCase();
  return Object.hasOwn(projectCardSizes, size) ? size : "";
}

function explicitCover(value) {
  const src = typeof value === "string" ? value.trim() : "";
  return src && validProjectUrl(src) ? src : "";
}

export function projectOrder(value) {
  if (typeof value === "number") return Number.isInteger(value) ? value : null;
  return typeof value === "string" && /^-?\d+$/.test(value.trim()) ? Number(value) : null;
}

export function projectSlugFromPath(path) {
  const match = String(path || "").match(/^\/proyectos-profesionales\/([^/]+)(?:\/|$)/);
  return match ? match[1] : "";
}

export function isProjectRootPath(path) {
  return /^\/proyectos-profesionales\/[^/]+\/$/.test(String(path || ""));
}

export function isProjectPiecePath(path) {
  return /^\/proyectos-profesionales\/[^/]+\/[^/]+\/$/.test(String(path || ""));
}

export function isProjectRootSourcePath(sourcePath) {
  const value = String(sourcePath || "");
  return /^content(?:_en|_es)?\/proyectos-profesionales\/(?!_index\.md$)[^/]+\.md$/.test(value) ||
    /^content(?:_en|_es)?\/proyectos-profesionales\/[^/]+\/index\.md$/.test(value);
}

export function isProjectPieceSourcePath(sourcePath) {
  return /^content(?:_en|_es)?\/proyectos-profesionales\/[^/]+\/(?!_?index\.md$)[^/]+\.md$/.test(String(sourcePath || ""));
}

export function projectFolderForSourcePath(sourcePath) {
  const value = String(sourcePath || "");
  if (/^content(?:_en|_es)?\/proyectos-profesionales\/[^/]+\/index\.md$/.test(value)) {
    return value.slice(0, -"/index.md".length);
  }
  if (/^content(?:_en|_es)?\/proyectos-profesionales\/(?!_index\.md$)[^/]+\.md$/.test(value)) {
    return value.slice(0, -".md".length);
  }
  return "";
}

export function projectNotebookSlug(notebook) {
  const match = String(notebook || "").match(/^content(?:_en|_es)?\/proyectos-profesionales\/([^/]+)$/);
  return match ? match[1] : "";
}

export function normalizeEvidenceItem(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) return null;
  const kind = cleanText(item.kind).toLowerCase();
  const title = cleanText(item.title);
  if (!Object.hasOwn(projectEvidenceKinds, kind) || !title) return null;

  const src = typeof item.src === "string" ? item.src.trim() : "";
  const href = typeof item.href === "string" ? item.href.trim() : "";
  const caption = cleanText(item.caption);
  const alt = cleanText(item.alt);
  const language = cleanText(item.language).toLowerCase().replace(/[^a-z0-9_+.-]/g, "");
  const snippet = cleanMultilineText(item.snippet);

  if (src && !validProjectUrl(src)) return null;
  if (href && !validProjectUrl(href)) return null;
  if (kind === "interactive" && (!src || !validInteractiveSrc(src))) return null;
  if (["image", "diagram", "video"].includes(kind) && !src) return null;
  if (kind === "code" && !snippet && !href) return null;
  if (["document", "data", "artifact"].includes(kind) && !href && !src && !caption) return null;

  const normalized = { kind, title };
  if (src) normalized.src = src;
  if (href) normalized.href = href;
  if (caption) normalized.caption = caption;
  if (alt) normalized.alt = alt;
  if (kind === "code" && language) normalized.language = language;
  if (kind === "code" && snippet) normalized.snippet = snippet;
  return normalized;
}

export function validProjectEvidence(item) {
  return normalizeEvidenceItem(item) !== null;
}

function normalizeEvidenceList(value) {
  if (!Array.isArray(value)) return [];
  return value.map(normalizeEvidenceItem).filter(Boolean).slice(0, MAX_EVIDENCE);
}

// What the catalog and project page render. Tolerates hand-written or legacy-parsed front matter.
export function projectMeta(frontMatter) {
  frontMatter ??= {};
  const status = explicitStatus(frontMatter.status) ||
    (textList(frontMatter.tags).some((tag) => tag.toLowerCase() === "private") ? "private" : "");
  const evidence = normalizeEvidenceList(frontMatter.evidence);
  const firstVisual = evidence.find((item) => (item.kind === "image" || item.kind === "diagram") && item.src);
  const cover = explicitCover(frontMatter.cover) || explicitCover(frontMatter.image) || firstVisual?.src || "";
  return {
    role: cleanText(frontMatter.role),
    period: cleanText(frontMatter.period),
    org: cleanText(frontMatter.org),
    status,
    highlights: textList(frontMatter.highlights, { split: false }).slice(0, MAX_HIGHLIGHTS),
    technologies: uniqueText(frontMatter.technologies),
    links: Array.isArray(frontMatter.project_links) ? frontMatter.project_links.filter(validProjectLink) : [],
    evidence,
    cardSize: explicitCardSize(frontMatter.card_size),
    cover,
    order: projectOrder(frontMatter.order),
    featured: frontMatter.featured === true,
  };
}

export function projectPieceMeta(frontMatter) {
  frontMatter ??= {};
  return {
    pieceType: explicitPieceType(frontMatter.piece_type),
    order: projectOrder(frontMatter.order),
  };
}

// Within a group, `order` ascending comes first; ties and unordered entries keep their incoming order.
export function sortProjects(projects) {
  const rank = (project) => projectMeta(project.frontMatter).order ?? Infinity;
  return projects.toSorted((a, b) => {
    const [first, second] = [rank(a), rank(b)];
    return first === second ? 0 : first < second ? -1 : 1;
  });
}

export function sortProjectPieces(pieces) {
  const rank = (piece) => projectPieceMeta(piece.frontMatter).order ?? Infinity;
  return pieces.toSorted((a, b) => {
    const [first, second] = [rank(a), rank(b)];
    if (first !== second) return first < second ? -1 : 1;
    const dateA = String(a.date || "");
    const dateB = String(b.date || "");
    if (dateA !== dateB) return dateA > dateB ? -1 : 1;
    return String(a.title || "").localeCompare(String(b.title || ""));
  });
}

export function projectFields(payload) {
  const links = payload.project_links ?? [];
  if (!Array.isArray(links) || !links.every(validProjectLink)) {
    throw new Error("Each resource needs a type, title, and web or site link.");
  }
  const rawEvidence = payload.evidence ?? [];
  if (!Array.isArray(rawEvidence) || !rawEvidence.every(validProjectEvidence)) {
    throw new Error("Each evidence item needs a valid kind, title, and safe link, source, or code snippet.");
  }
  const fields = { project_links: links, featured: payload.featured === true };

  for (const key of ["role", "period", "org"]) {
    const text = cleanText(payload[key]);
    if (text) fields[key] = text;
  }
  const status = explicitStatus(payload.status);
  if (status) fields.status = status;
  const highlights = textList(payload.highlights, { split: false }).slice(0, MAX_HIGHLIGHTS);
  if (highlights.length) fields.highlights = highlights;
  const technologies = uniqueText(payload.technologies);
  if (technologies.length) fields.technologies = technologies;
  const evidence = normalizeEvidenceList(rawEvidence);
  if (evidence.length) fields.evidence = evidence;
  const cardSize = explicitCardSize(payload.card_size);
  if (cardSize) fields.card_size = cardSize;
  const cover = explicitCover(payload.cover);
  if (cover) fields.cover = cover;
  const order = projectOrder(payload.order);
  if (order !== null) fields.order = order;
  return fields;
}

export function projectPieceFields(payload = {}) {
  const fields = {};
  const pieceType = explicitPieceType(payload.piece_type);
  if (pieceType) fields.piece_type = pieceType;
  const order = projectOrder(payload.order);
  if (order !== null) fields.order = order;
  return fields;
}

// What an entry still needs to read well in the catalog. Private work needs no link.
export function projectReadiness(frontMatter, summary) {
  const meta = projectMeta(frontMatter);
  const missing = [];
  if (!cleanText(summary)) missing.push("summary");
  if (!meta.role) missing.push("role");
  if (!meta.technologies.length) missing.push("stack");
  if (!meta.highlights.length) missing.push("highlights");
  if (!meta.links.length && meta.status !== "private") missing.push("links");
  return missing;
}

// Normalizes a project's front matter in place; emptied or invalid optional fields are removed.
export function applyProjectFields(frontMatter) {
  const fields = projectFields(frontMatter);
  for (const key of projectOptionalFields) delete frontMatter[key];
  return Object.assign(frontMatter, fields);
}

export function applyProjectPieceFields(frontMatter) {
  const fields = projectPieceFields(frontMatter);
  for (const key of projectPieceOptionalFields) delete frontMatter[key];
  return Object.assign(frontMatter, fields);
}
