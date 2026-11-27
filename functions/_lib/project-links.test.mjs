import assert from "node:assert/strict";
import test from "node:test";
import {
  applyProjectFields,
  applyProjectPieceFields,
  isProjectPiecePath,
  isProjectPieceSourcePath,
  isProjectRootPath,
  isProjectRootSourcePath,
  projectFields,
  projectFolderForSourcePath,
  projectMeta,
  projectNotebookSlug,
  projectOrder,
  projectPieceFields,
  projectPieceMeta,
  projectReadiness,
  projectSlugFromPath,
  sortProjectPieces,
  sortProjects,
} from "./project-links.js";

const link = { type: "code", label: "Repo", href: "https://example.org/" };

test("projectMeta normalizes hand-written front matter", () => {
  const meta = projectMeta({
    role: "  Lead\n developer ", period: 2026, org: { not: "text" }, status: " Live ",
    highlights: ["a", "", "b", "c", "d", "e"], technologies: "Python, SQL", order: "3",
    featured: true, project_links: [link, { type: "x", label: "Bad", href: "/y/" }],
  });
  assert.deepEqual(meta, {
    role: "Lead developer", period: "2026", org: "", status: "live",
    highlights: ["a", "b", "c", "d"], technologies: ["Python", "SQL"],
    links: [link], evidence: [], cardSize: "", cover: "", order: 3, featured: true,
  });
});

test("projectMeta tolerates missing or malformed values", () => {
  assert.deepEqual(projectMeta(), {
    role: "", period: "", org: "", status: "", highlights: [], technologies: [], links: [], evidence: [], cardSize: "", cover: "", order: null, featured: false,
  });
  const meta = projectMeta({ project_links: "https://example.org/", status: "<script>", order: "abc", highlights: 5 });
  assert.deepEqual([meta.links, meta.status, meta.order, meta.highlights], [[], "", null, []]);
});

test("private status comes from an explicit value first, then from the private tag", () => {
  assert.equal(projectMeta({ tags: ["python", "Private"] }).status, "private");
  assert.equal(projectMeta({ tags: "python, private" }).status, "private");
  assert.equal(projectMeta({ tags: ["private"], status: "archived" }).status, "archived");
  assert.equal(projectMeta({ tags: ["python"] }).status, "");
});

test("projectOrder accepts integers and integer strings only", () => {
  assert.deepEqual([1, "2", " -3 ", 1.5, "1.5", "", null, "abc"].map(projectOrder), [1, 2, -3, null, null, null, null, null]);
});

test("sortProjects orders by `order`, keeping ties and unordered entries in place", () => {
  const entry = (name, order) => ({ name, frontMatter: order === undefined ? {} : { order } });
  const sorted = sortProjects([entry("a"), entry("b", 2), entry("c"), entry("d", 1), entry("e", "2")]);
  assert.deepEqual(sorted.map((item) => item.name), ["d", "b", "e", "a", "c"]);
});

test("projectFields keeps only valid optional values and never throws on them", () => {
  assert.deepEqual(projectFields({ project_links: [link] }), { project_links: [link], featured: false });
  assert.deepEqual(projectFields({
    project_links: [], featured: true, role: " Dev ", period: "2025–2026", org: "", status: "Private",
    highlights: ["x\ny", " ", "b", "c", "d", "e"], order: "7",
  }), {
    project_links: [], featured: true, role: "Dev", period: "2025–2026", status: "private",
    highlights: ["x y", "b", "c", "d"], order: 7,
  });
  assert.deepEqual(projectFields({ status: "nonsense", order: "abc", highlights: "" }), { project_links: [], featured: false });
});

test("a single highlights string is one item, while technologies still accept a comma list", () => {
  assert.deepEqual(projectMeta({ highlights: "323,648 trips replayed" }).highlights, ["323,648 trips replayed"]);
  assert.deepEqual(projectFields({ highlights: "323,648 trips replayed" }).highlights, ["323,648 trips replayed"]);
  assert.deepEqual(projectMeta({ technologies: "Python, SQL" }).technologies, ["Python", "SQL"]);
});

test("applyProjectFields removes emptied or invalid optional fields and keeps unrelated keys", () => {
  const frontMatter = {
    title: "T", technologies: ["Python"], role: "", status: "Nope", order: "abc", org: "Acme",
    highlights: ["x"], project_links: [link],
  };
  assert.equal(applyProjectFields(frontMatter), frontMatter);
  assert.deepEqual(frontMatter, {
    title: "T", technologies: ["Python"], org: "Acme", highlights: ["x"], project_links: [link], featured: false,
  });
});

test("technologies are normalized, deduplicated and removed when emptied", () => {
  assert.deepEqual(projectFields({ technologies: [" Python ", "python", "SQL", ""] }).technologies, ["Python", "SQL"]);
  assert.deepEqual(projectFields({ technologies: "Rust, Ratatui" }).technologies, ["Rust", "Ratatui"]);
  assert.deepEqual(projectMeta({ technologies: ["Go", "go", "Zig"] }).technologies, ["Go", "Zig"]);
  const frontMatter = { technologies: [], project_links: [] };
  applyProjectFields(frontMatter);
  assert.equal("technologies" in frontMatter, false);
});

test("projectReadiness lists what a catalog entry still needs", () => {
  assert.deepEqual(projectReadiness({}, ""), ["summary", "role", "stack", "highlights", "links"]);
  assert.deepEqual(projectReadiness({ role: "Dev", technologies: ["Go"], highlights: ["x"], project_links: [link] }, "S"), []);
  assert.deepEqual(projectReadiness({ role: "Dev", technologies: ["Go"], highlights: ["x"], tags: ["private"] }, "S"), [], "private work needs no link");
  assert.deepEqual(projectReadiness({ role: "Dev", technologies: ["Go"], highlights: ["x"], status: "live", tags: ["private"] }, " "), ["summary", "links"]);
});

test("projectFields still rejects invalid resources", () => {
  assert.throws(() => projectFields({ project_links: [{ type: "code", label: "x", href: "javascript:alert(1)" }] }));
  assert.throws(() => projectFields({ project_links: "nope" }));
});

test("project evidence normalizes valid artifacts and rejects unsafe URLs", () => {
  const evidence = [
    { kind: "image", title: "Architecture diagram", src: "/uploads/arch.png", caption: "Multi-gRPC stack" },
    { kind: "code", title: "Core query", language: "SQL", snippet: "SELECT 1;\nSELECT 2;", href: "https://github.com/example/repo" },
    { kind: "interactive", title: "3D map", src: "/visuals/map.html" },
    { kind: "document", title: "Thesis PDF", href: "https://example.org/paper.pdf" },
  ];
  const fields = projectFields({ evidence });
  assert.equal(fields.evidence.length, 4);
  assert.equal(fields.evidence[1].language, "sql");
  assert.equal(fields.evidence[1].snippet, "SELECT 1;\nSELECT 2;");

  assert.throws(() => projectFields({ evidence: [{ kind: "image", title: "Bad", src: "javascript:alert(1)" }] }));
  assert.throws(() => projectFields({ evidence: [{ kind: "interactive", title: "HTTP", src: "http://example.org/embed" }] }));
  assert.throws(() => projectFields({ evidence: [{ kind: "code", title: "Empty" }] }));
});

test("project dossier path helpers and piece normalization work for flat and folder projects", () => {
  assert.equal(isProjectRootPath("/proyectos-profesionales/math/"), true);
  assert.equal(isProjectPiecePath("/proyectos-profesionales/math/pipeline/"), true);
  assert.equal(isProjectPiecePath("/proyectos-profesionales/math/"), false);
  assert.equal(projectSlugFromPath("/proyectos-profesionales/math/pipeline/"), "math");

  assert.equal(isProjectRootSourcePath("content/proyectos-profesionales/math.md"), true);
  assert.equal(isProjectRootSourcePath("content/proyectos-profesionales/math/index.md"), true);
  assert.equal(isProjectRootSourcePath("content/proyectos-profesionales/_index.md"), false);
  assert.equal(isProjectRootSourcePath("content/proyectos-profesionales/math/pipeline.md"), false);

  assert.equal(isProjectPieceSourcePath("content/proyectos-profesionales/math/pipeline.md"), true);
  assert.equal(isProjectPieceSourcePath("content/proyectos-profesionales/math/index.md"), false);
  assert.equal(projectFolderForSourcePath("content/proyectos-profesionales/math.md"), "content/proyectos-profesionales/math");
  assert.equal(projectFolderForSourcePath("content/proyectos-profesionales/math/index.md"), "content/proyectos-profesionales/math");
  assert.equal(projectNotebookSlug("content/proyectos-profesionales/math"), "math");

  assert.deepEqual(projectPieceMeta({ piece_type: "Architecture", order: "2" }), { pieceType: "architecture", order: 2 });
  assert.deepEqual(projectPieceFields({ piece_type: "devlog", order: 1 }), { piece_type: "devlog", order: 1 });
  const pieceFm = { title: "Notes", piece_type: "nope", order: "abc" };
  applyProjectPieceFields(pieceFm);
  assert.deepEqual(pieceFm, { title: "Notes" });

  const ordered = sortProjectPieces([
    { title: "B", date: "2026-01-01", frontMatter: {} },
    { title: "A", date: "2026-01-02", frontMatter: { order: 2 } },
    { title: "C", date: "2025-12-01", frontMatter: { order: 1 } },
  ]);
  assert.deepEqual(ordered.map((p) => p.title), ["C", "A", "B"]);
});

test("project card_size and cover normalize safely and fall back to image or visual evidence", () => {
  assert.equal(projectMeta({ card_size: " Hero ", cover: "/uploads/c.png" }).cardSize, "hero");
  assert.equal(projectMeta({ card_size: "invalid", cover: "javascript:alert(1)" }).cardSize, "");
  assert.equal(projectMeta({ cover: "javascript:alert(1)" }).cover, "");
  assert.equal(projectMeta({ image: "/uploads/fallback.png" }).cover, "/uploads/fallback.png");
  assert.equal(
    projectMeta({ evidence: [{ kind: "diagram", title: "Arch", src: "/uploads/arch.svg" }] }).cover,
    "/uploads/arch.svg",
  );
  assert.deepEqual(
    projectFields({ card_size: "Wide", cover: "/uploads/c.png" }),
    { project_links: [], featured: false, card_size: "wide", cover: "/uploads/c.png" },
  );
  assert.deepEqual(
    projectFields({ card_size: "huge", cover: "javascript:alert(1)" }),
    { project_links: [], featured: false },
  );
});
