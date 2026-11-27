import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { removeLegacyLinkSpacing, renderMarkdown } from "../src/lib/content-projector.mjs";

import {
  adminPathForPublicRoute,
  archiveMonths,
  layoutForDocument,
  publicPathForAdminRoute,
  syntheticRoute,
} from "../src/lib/public-page.mjs";

const publicPagePath = new URL("../src/views/PublicPage.astro", import.meta.url);
const siteLayoutPath = new URL("../src/layouts/SiteLayout.astro", import.meta.url);
const singlePath = new URL("../src/components/Single.astro", import.meta.url);
const infrastructurePath = new URL("../client/infrastructure.js", import.meta.url);
const searchPath = new URL("../client/search.js", import.meta.url);
const soundPath = new URL("../client/sound.js", import.meta.url);
const graphPath = new URL("../../static/js/knowledge-graph.js", import.meta.url);
const quotesPath = new URL("../src/components/Quotes.astro", import.meta.url);
const archivesPath = new URL("../src/components/Archives.astro", import.meta.url);
const sidebarPath = new URL("../src/components/Sidebar.astro", import.meta.url);
const siteCssPath = new URL("../../static/css/site.css", import.meta.url);
const listPath = new URL("../src/components/List.astro", import.meta.url);
const adminPagePath = new URL("../src/pages/admin/[...path].astro", import.meta.url);
const publicPageLoaderPath = new URL("../src/lib/public-page.mjs", import.meta.url);
const typesPath = new URL("../src/components/types.ts", import.meta.url);

test("renders link punctuation without inserting spaces and preserves authored spacing", async () => {
  const publicPage = await readFile(publicPagePath, "utf8");
  assert.doesNotMatch(publicPage, /restoreLegacyLinkSpacing/);
  assert.match(publicPage, /const cleaned = removeLegacyLinkSpacing\(html \|\| ""\);/);
  assert.match(publicPage, /set:html=\{renderBodyHtml\(page\.bodyHtml\)\}/);
  assert.match(publicPage, /bodyHtml=\{renderBodyHtml\(page\.bodyHtml\)\}/);

  for (const punctuation of [",", ".", ";", ":", "!", "?"]) {
    const { bodyHtml } = renderMarkdown(`[Kimi](https://example.com)${punctuation} [Meta](https://example.com) y texto.`);
    assert.ok(bodyHtml.includes(`</a>${punctuation} `));
    assert.ok(bodyHtml.includes("</a> y texto."));
  }
  const { bodyHtml } = renderMarkdown("Nota[^1].\n\n[^1]: Ver [OpenAI](https://example.com). Después [Platzi](https://example.com) o leer.");
  assert.ok(bodyHtml.includes("</a>. Después "));
  assert.ok(bodyHtml.includes("</a> o leer."));
  const legacy = '<a href="/">Kimi</a>\n, <a href="/">Meta</a>\n. <a href="/">Platzi</a>\n o leer.';
  assert.equal(removeLegacyLinkSpacing(legacy), '<a href="/">Kimi</a>, <a href="/">Meta</a>. <a href="/">Platzi</a>\n o leer.');
  assert.equal(removeLegacyLinkSpacing('<a href="/">Autor</a> , texto'), '<a href="/">Autor</a> , texto');
  assert.equal(removeLegacyLinkSpacing(bodyHtml), bodyHtml);
});

test("maps arbitrary admin content routes to their public D1 route", () => {
  assert.equal(publicPathForAdminRoute("/admin/"), "/");
  assert.equal(publicPathForAdminRoute("/admin/es/fotografia/"), "/es/fotografia/");
  assert.equal(
    publicPathForAdminRoute("/admin/es/fotografia/una-arana-a-punto-de-comer/"),
    "/es/fotografia/una-arana-a-punto-de-comer/",
  );
  assert.equal(adminPathForPublicRoute("/"), "/admin/");
  assert.equal(adminPathForPublicRoute("/es/fotografia/"), "/admin/es/fotografia/");
});

test("admin writing lists include hidden drafts without changing public lists", async () => {
  const [adminPage, loader, list, publicPage, types, css] = await Promise.all([
    readFile(adminPagePath, "utf8"),
    readFile(publicPageLoaderPath, "utf8"),
    readFile(listPath, "utf8"),
    readFile(publicPagePath, "utf8"),
    readFile(typesPath, "utf8"),
    readFile(siteCssPath, "utf8"),
  ]);

  assert.match(adminPage, /includeDrafts:\s*true,[\s\S]*includeHiddenListItems:\s*true/);
  assert.match(loader, /layout === "list" && options\.includeHiddenListItems[\s\S]*includeHidden:\s*true/);
  assert.match(loader, /layout === "list" \? listItemOptions : options/);
  assert.match(list, /const displayItems = authorMode \? items : items\.filter\(\(item\) => !item\.hidden\)/);
  assert.match(list, /for \(const item of displayItems\)/);
  assert.match(list, /\{displayItems\.map\(\(item\) => \(/);
  assert.match(publicPage, /<List[\s\S]*authorMode=\{authorMode\}/);
  assert.match(publicPage, /tagsFor\(document\)/);
  assert.doesNotMatch(publicPage, /targetLang|translationPath/);
  assert.match(types, /draft\?: boolean;/);
  assert.match(publicPage, /draft: document\.draft,[\s\S]*hidden: document\.hidden/);
  assert.match(list, /authorMode && \(item\.draft \|\| item\.hidden\)[\s\S]*class="writing-index-status"[\s\S]*>Draft</);
  assert.equal(list.match(/class="writing-index-status"/g)?.length, 1);
  assert.match(css, /\.writing-index-status\s*\{[\s\S]*?border:\s*1px solid var\(--accent\);[\s\S]*?text-transform:\s*uppercase;/);
});

test("recognizes canonical tag routes without swallowing legacy paths", () => {
  assert.deepEqual(syntheticRoute("/tags/"), {
    kind: "tags",
    slug: null,
    path: "/tags/",
  });
  assert.deepEqual(syntheticRoute("/tags/%C3%A9tica"), {
    kind: "tag",
    slug: "ética",
    path: "/tags/ética/",
  });
  assert.equal(syntheticRoute("/es/posts/"), null);
});

test("derives recent archive counts from runtime rows", () => {
  assert.deepEqual(
    archiveMonths([
      { date: "2026-07-14" },
      { date: "2026-07-01" },
      { date: "2026-06-02" },
      { date: null },
    ]),
    [
      { key: "2026-07", count: 2 },
      { key: "2026-06", count: 1 },
    ],
  );
});

test("loads compact archive months except when the archive page already has its rows", async () => {
  const source = await readFile(new URL("../src/lib/public-page.mjs", import.meta.url), "utf8");

  assert.match(source, /archives !== null[\s\S]*?archiveMonths\(archives\)[\s\S]*?archiveMonthCounts\(db, options\)/);
  assert.match(source, /archiveItems\(db, \{ \.\.\.options, tags: false \}\)/);
});

test("single pages put tags last and reserve summaries for listings", async () => {
  const [single, list] = await Promise.all([
    readFile(singlePath, "utf8"),
    readFile(listPath, "utf8"),
  ]);
  const header = single.match(/<header class="post-header">([\s\S]*?)<\/header>/)?.[1];
  assert.ok(header);
  assert.doesNotMatch(header, /TagList|post-summary/);
  assert.doesNotMatch(single, /<p[^>]*post-summary/);
  assert.equal(single.match(/<TagList /g)?.length, 1);
  assert.match(single, /tags\.length > 0 && \(\s*<footer class="post-footer">\s*<TagList tags=\{tags\} \/>\s*<\/footer>\s*\)\}\s*<\/article>/);
  assert.ok(single.indexOf('<footer class="post-footer">') > single.indexOf('class="backlinks-section"'));
  assert.match(list, /item\.summary && <p class="writing-index-summary">\{item\.summary\}<\/p>/);
  assert.match(list, /item\.summary && <p class="post-summary">\{item\.summary\}<\/p>/);
});

test("single pages avoid duplicating a Markdown H1", async () => {
  const [publicPage, single] = await Promise.all([
    readFile(publicPagePath, "utf8"),
    readFile(singlePath, "utf8"),
  ]);

  assert.match(publicPage, /titleInBody=\{\/\^\\s\*#\\s\+\\S\/m\.test\(page\.bodyMarkdown \|\| ""\)\}/);
  assert.match(single, /\{!titleInBody && <h1 class="post-title"/);
});

test("public and admin pages share the site shell and keep author controls", async () => {
  const [layout, nav, publicPage] = await Promise.all([
    readFile(siteLayoutPath, "utf8"),
    readFile(new URL("../src/components/Nav.astro", import.meta.url), "utf8"),
    readFile(publicPagePath, "utf8"),
  ]);
  assert.match(layout, /const bodyClass = \["public-site"/);
  assert.equal((layout.match(/<Nav items=\{navigation\}/g) || []).length, 1);
  assert.match(layout, /<WanderingSnail \/>/);
  assert.doesNotMatch(layout, /!authorMode && <WanderingSnail|!authorMode && <button[^>]*search-toggle/);
  assert.match(layout, /data-author-action="add-notebook"/);
  assert.match(layout, /data-author-action="edit-home"/);
  assert.match(layout, /\/admin\/cv-links\//);
  assert.match(nav, /authorMode \? "\/admin\/archives\/" : "\/archives\/"/);
  assert.doesNotMatch(publicPage, /authorMode && <header class="page-header">/);
});

test("sidenote typography stays compact, rich, and wrappable", async () => {
  const css = await readFile(siteCssPath, "utf8");
  const italicRule = css.match(/\.sidenote-copy em\s*\{([^}]*)\}/)?.[1] || "";

  assert.match(css, /font-family:\s*"Doto";[\s\S]*?font-weight:\s*100 900;/);
  assert.match(css, /\.sidenote-copy\s*\{[\s\S]*?font-size:\s*11\.6px;[\s\S]*?font-weight:\s*700;/);
  assert.match(css, /\.sidenote-copy strong\s*\{[\s\S]*?font-weight:\s*900;/);
  assert.match(italicRule, /font-style:\s*oblique 10deg;/);
  assert.match(italicRule, /font-synthesis:\s*style;/);
  assert.doesNotMatch(italicRule, /display:\s*inline-block|transform:/);
  assert.match(css, /\.sidenote-tone--green\s*\{\s*color:\s*var\(--accent\);/);
  assert.match(css, /\.sidenote-tone--blue\s*\{\s*color:\s*#8fb8ff;/);
  assert.match(css, /\.sidenote-tone--amber\s*\{\s*color:\s*#f0c36e;/);
});

test("the production shell does not offer or restore raw article mode", async () => {
  const [layout, infrastructure] = await Promise.all([
    readFile(siteLayoutPath, "utf8"),
    readFile(infrastructurePath, "utf8"),
  ]);

  assert.doesNotMatch(layout, /id="infra-toggle"/);
  assert.doesNotMatch(infrastructure, /infra_mode_enabled|initMode/);
});

test("starts visible book covers promptly and contains mobile header controls", async () => {
  const [layout, css] = await Promise.all([
    readFile(siteLayoutPath, "utf8"),
    readFile(siteCssPath, "utf8"),
  ]);

  for (const origin of [
    "https://covers.openlibrary.org",
    "https://is1-ssl.mzstatic.com",
    "https://m.media-amazon.com",
    "https://images-na.ssl-images-amazon.com",
  ]) {
    assert.match(layout, new RegExp(origin.replaceAll(".", "\\.")));
  }
  assert.match(layout, /isBooks && bookCoverOrigins\.map[\s\S]*rel="dns-prefetch"[\s\S]*rel="preconnect"/);
  assert.ok(layout.indexOf('class="site-title"') < layout.indexOf('class="site-header-actions"'));
  assert.doesNotMatch(layout, /class="site-subtitle"/);
  assert.ok(layout.indexOf('class="site-header-actions"') < layout.indexOf('class="site-header-search"'));
  assert.match(css, /\.site-header-actions\s*\{[\s\S]*?position:\s*fixed;[\s\S]*?top:\s*22px;[\s\S]*?right:\s*32px;/);

  const mobileCss = css.slice(css.indexOf("@media (max-width: 1000px) {\n  .site-header {"));
  const mobileActions = mobileCss.match(/\.site-header-actions\s*\{([^}]*)\}/)?.[1] || "";
  assert.match(mobileCss, /grid-template-areas:\s*"title menu preferences" "search search search"/);
  assert.match(mobileActions, /position:\s*relative;/);
  assert.match(mobileActions, /width:\s*auto;/);
  assert.match(mobileActions, /margin:\s*0;/);
  assert.match(mobileActions, /transform:\s*none;/);
});

test("uses a pipette for grayscale and reveals search from the header", async () => {
  const [layout, css, search] = await Promise.all([
    readFile(siteLayoutPath, "utf8"),
    readFile(siteCssPath, "utf8"),
    readFile(searchPath, "utf8"),
  ]);

  assert.match(layout, /class="header-display-icon pipette-icon"[\s\S]*?m12 9-8\.414 8\.414[\s\S]*?m18 9 \.4\.4[\s\S]*?m2 22 \.414-\.414/);
  assert.match(layout, /class="header-display-icon theme-contrast-icon"[\s\S]*?<circle cx="12" cy="12" r="10"><\/circle><path d="M12 2a10 10 0 0 1 0 20V2z" fill="currentColor"><\/path>/);
  assert.doesNotMatch(layout, /palette-off-icon|theme-icon-wrapper|sun-icon|moon-icon/);
  assert.match(css, /\.header-display-icon\s*\{[\s\S]*?width:\s*17px;[\s\S]*?height:\s*17px;/);
  assert.match(css, /\.sound-icon\s*\{[\s\S]*?width:\s*20px;[\s\S]*?height:\s*20px;/);
  assert.match(css, /\.site-header-actions \.typo-toggle\s*\{[\s\S]*?font-size:\s*0\.82rem;[\s\S]*?line-height:\s*1;/);
  assert.doesNotMatch(css, /\.theme-icon-wrapper|\.sun-icon|\.moon-icon/);
  assert.match(layout, /data-label-enable="Enable grayscale"/);
  assert.match(layout, /data-label-dark="Change to dark theme"/);
  assert.match(layout, /grayscaleToggle\.setAttribute\("aria-pressed", enabled \? "true" : "false"\)/);
  assert.match(layout, /themeToggle\.setAttribute\("title", label\)/);
  assert.doesNotMatch(css, /html\.grayscale-mode\s*\{[^}]*filter:/s);
  assert.match(css, /html\.grayscale-mode body > :not\(\.site-header\),[\s\S]*?\.site-header > :not\(\.site-header-actions\)\s*\{[\s\S]*?filter:\s*grayscale\(100%\)/);
  assert.match(css, /\.sidebar-column\s*\{\s*top:\s*78px;/);
  const actionsStart = layout.indexOf('<details class="site-header-actions"');
  const actionsEnd = layout.indexOf("</details>", actionsStart);
  const searchStart = layout.indexOf('<div class="site-header-search" id="search">');
  assert.ok(actionsStart >= 0 && actionsEnd > actionsStart && searchStart > actionsEnd);
  assert.match(layout, /<form class="search-ui__form" role="search">/);
  assert.match(layout, /class="search-panel" id="site-search-panel" hidden/);
  assert.match(layout, /class="search-toggle"[^>]*aria-expanded="false"/);
  assert.match(search, /panel.hidden = false/);
  assert.match(layout, /<input class="search-ui__search-input" id="site-search-input" type="search"/);
  assert.match(layout, /placeholder="search the archive"/);
  assert.match(layout, /<svg class="search-command-icon"/);
  assert.match(layout, /<kbd class="search-kbd">Ctrl K<\/kbd>/);
  assert.match(layout, /<div class="search-ui__drawer" id="site-search-results" hidden>/);
  assert.doesNotMatch(layout, /search-trigger|search-modal/);
  assert.match(css, /\.site-header-search\s*\{[\s\S]*?justify-content:\s*center;[\s\S]*?width:\s*min\(20rem, 100%\);[\s\S]*?margin:\s*10px auto 0;/);
  assert.match(css, /\.search-ui__form\s*\{[\s\S]*?width:\s*100%;[\s\S]*?border-bottom:\s*1px solid var\(--line\);/);
  assert.match(css, /\.search-ui__search-input\s*\{[\s\S]*?border:\s*0;[\s\S]*?padding:\s*0;[\s\S]*?background:\s*transparent;/);
  assert.doesNotMatch(css, /\.search-ui__search-input\s*\{[^}]*border-left:/s);
  assert.match(css, /\.search-ui__drawer\s*\{[\s\S]*?position:\s*absolute;[\s\S]*?top:\s*calc\(100% \+ 8px\);/);
  assert.match(css, /\.search-kbd\s*\{[\s\S]*?border:\s*0;[\s\S]*?background:\s*transparent;/);
  assert.match(css, /@media \(max-width: 720px\)\s*\{[\s\S]*?\.search-kbd\s*\{\s*display:\s*none;/);
  assert.doesNotMatch(css, /search-modal|body\.search-active/);
  assert.doesNotMatch(search, /setupModal|search-trigger|search-modal/);
  assert.match(search, /root\.dataset\.searchEndpoint \|\| "\/api\/search"/);
  assert.doesNotMatch(search, /searchParams\.set\("lang"/);
  assert.match(search, /url\.searchParams\.set\("limit", "20"\)/);
  assert.match(search, /\(event\.ctrlKey \|\| event\.metaKey\).*event\.key\.toLowerCase\(\) === "k"/);
  assert.match(search, /event\.key === "Escape"[\s\S]*?clearSearch\(view, copy\)/);
});

test("keeps recorded interaction sounds opt-in and shared with admin", async () => {
  const [layout, css, search, sound, graph] = await Promise.all([
    readFile(siteLayoutPath, "utf8"),
    readFile(siteCssPath, "utf8"),
    readFile(searchPath, "utf8"),
    readFile(soundPath, "utf8"),
    readFile(graphPath, "utf8"),
  ]);

  assert.match(layout, /<button class="sound-toggle" id="sound-toggle"/);
  assert.doesNotMatch(layout, /!authorMode && \(\s*<button class="sound-toggle"/);
  assert.match(layout, /aria-pressed="false"[\s\S]*?data-label-enable="Enable sounds"/);
  assert.match(layout, /<script is:inline src="\/js\/sound\.js" defer><\/script>/);
  assert.doesNotMatch(layout, /!authorMode && <script is:inline src="\/js\/sound\.js"/);
  assert.match(css, /\.theme-toggle,\s*\.grayscale-toggle,\s*\.sound-toggle,[\s\S]*?width:\s*40px;[\s\S]*?height:\s*40px;/);
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.sound-toggle,[\s\S]*?width:\s*44px !important;[\s\S]*?height:\s*44px !important;/);
  assert.match(sound, /var enabled = false;/);
  assert.match(sound, /var gestureReady = false;/);
  assert.match(sound, /if \(!event\.isTrusted\) return;/);
  assert.match(sound, /button_up\.m4a/);
  assert.match(sound, /button_down\.m4a/);
  assert.match(sound, /var interactionTargets = \[[\s\S]*?"button"[\s\S]*?"a\[href\]"[\s\S]*?"summary"/);
  assert.doesNotMatch(sound, /sampleForTarget|interaction-(default|navigation|subcontrol)\.wav/);
  assert.match(sound, /document\.addEventListener\("pointerdown"/);
  assert.match(sound, /document\.addEventListener\("pointerup"/);
  assert.match(sound, /document\.addEventListener\("click",[\s\S]*?target === toggle[\s\S]*?playPair\(\)/);
  assert.match(sound, /document\.addEventListener\("submit",[\s\S]*?!event\.isTrusted \|\| !event\.target\.matches\("\.guestbook-form"\)[\s\S]*?!event\.submitter[\s\S]*?playPair\(\)/);
  assert.match(sound, /localStorage\.getItem\(STORAGE_KEY\) === "true"/);
  assert.match(sound, /window\.AudioContext \|\| window\.webkitAudioContext/);
  assert.match(sound, /var SAMPLE_GAIN = 0\.1;/);
  assert.match(sound, /fetch\(sample\.url, \{ cache: "force-cache" \}\)/);
  assert.match(sound, /context\.decodeAudioData\(data\.slice\(0\)\)/);
  assert.match(sound, /var source = context\.createBufferSource\(\)/);
  assert.match(sound, /gain\.gain\.value = SAMPLE_GAIN;/);
  assert.match(sound, /source\.connect\(gain\);\s*gain\.connect\(context\.destination\)/);
  assert.match(sound, /source\.start\(startedAt\)/);
  assert.doesNotMatch(sound, /createOscillator|exponentialRampToValueAtTime|new Audio\(/);
  assert.match(search, /CustomEvent\("site-sound", \{ detail: \{ tone: "searchResults" \} \}\)/);
  assert.match(graph, /CustomEvent\("site-sound", \{ detail: \{ tone: "navigation" \} \}\)[\s\S]*?window\.location\.assign\(node\.url\)/);
});

test("links to Quotes from the single notebook navigation", async () => {
  const source = await readFile(publicPagePath, "utf8");

  assert.doesNotMatch(source, /\/es\/lit\//);
  assert.match(source, /\["Quotes", "\/lit\/", "lit"\]/);
});

test("uses Projects in navigation and archives", async () => {
  const [publicPage, archives] = await Promise.all([
    readFile(publicPagePath, "utf8"),
    readFile(archivesPath, "utf8"),
  ]);

  assert.doesNotMatch(publicPage, /\/es\/proyectos-profesionales\//);
  assert.match(publicPage, /\["Projects", "\/proyectos-profesionales\/", "proyectos-profesionales"\]/);
  assert.doesNotMatch(publicPage, /proyectos-academicos|Academic|Académico/);
  assert.match(archives, /"proyectos-profesionales": "Projects"/);
  assert.doesNotMatch(archives, /proyectos-academicos|Academic|Académic/);
});

test("routes the quote notebook to its dedicated layout", () => {
  assert.equal(layoutForDocument({ kind: "section", section: "lit" }), "quotes");
  assert.equal(layoutForDocument({ kind: "section", section: "posts" }), "list");
});

test("keeps the quote archive inside the standard site shell", async () => {
  const [publicPage, layout, sidebar, css] = await Promise.all([
    readFile(publicPagePath, "utf8"),
    readFile(siteLayoutPath, "utf8"),
    readFile(sidebarPath, "utf8"),
    readFile(siteCssPath, "utf8"),
  ]);

  assert.match(layout, /<p class="site-title"><a href=\{homePath\}>\{siteTitle\}<\/a><\/p>/);
  assert.match(layout, /authorMode \? "author-mode" : ""/);
  assert.match(layout, /<header class="site-header">[\s\S]*?<Nav items=\{navigation\}[\s\S]*?authorMode=\{authorMode\}/);
  assert.doesNotMatch(layout, /<aside class="column nav-column">/);
  assert.doesNotMatch(layout, /quotes-header-navigation|friendlyArchiveLabels|\{!isQuotes/);
  assert.doesNotMatch(publicPage, /layout === "quotes" \? null|quoteNavigationSections/);
  assert.match(sidebar, />\{month\.key\}<\/a>/);

  for (const selector of [
    ".layout.layout--quotes-index",
    ".quotes-index-page .site-header",
    ".quotes-index-page .sidebar-column",
    ".quotes-index-page .site-footer",
    ".quotes-index-page .ssh-terminal-open-btn",
  ]) {
    assert.equal(css.includes(selector), false, `${selector} must not override the shared shell`);
  }
});

test("renders every complete quote in the central mosaic", async () => {
  const [quotes, css] = await Promise.all([
    readFile(quotesPath, "utf8"),
    readFile(siteCssPath, "utf8"),
  ]);

  assert.match(quotes, /<header class="quotes-page-header">[\s\S]*class="quotes-order"[\s\S]*<\/header>/);
  assert.match(quotes, /data-length=\{quote\.text\.length\}/);
  assert.match(quotes, /data-sequence=\{index\}/);
  assert.match(quotes, /<a class="quote-index-text" href=\{quote\.href\}>\{quote\.text\}<\/a>/);
  assert.match(quotes, /Number\(value\(left, "data-sequence"\)\) - Number\(value\(right, "data-sequence"\)\)/);
  assert.doesNotMatch(css, /\.quote-index-text\s*\{[^}]*?(?:line-clamp|text-overflow|overflow:\s*hidden)/s);
  assert.match(css, /\.quote-index-text\s*\{[^}]*white-space:\s*pre-line/s);
  assert.match(css, /\.content-column--quotes-index \.content-inner\s*\{[^}]*max-width:\s*none/s);
});

test("renders selected writing before the graph and restores Recent below it", async () => {
  const source = await readFile(publicPagePath, "utf8");
  const knowledgeGraph = await readFile(new URL("../src/components/KnowledgeGraph.astro", import.meta.url), "utf8");
  const css = await readFile(new URL("../../static/css/site.css", import.meta.url), "utf8");

  assert.match(source, /class="home-section home-feed"[\s\S]*?<KnowledgeGraph/);
  assert.doesNotMatch(source, /Latest essay|Último ensayo|"Pinned"|"Fijado"/);
  const selected = source.slice(source.indexOf('{items.length > 0 && ('), source.indexOf('<KnowledgeGraph'));
  assert.doesNotMatch(selected, /archive-badge--\$\{item\.section\}/);
  assert.match(source, /<KnowledgeGraph[\s\S]*?recentItems\.length > 0[\s\S]*?<h2>Recent<\/h2>/);
  assert.match(source, /contentHref\("\/archives\/"\)/);
  assert.match(source, /recentItems\.map[\s\S]*?archive-badge--\$\{item\.section\}/);
  assert.match(source, /item\.section === "fotografia" && Boolean\(item\.thumbnail \|\| item\.image\)/);
  assert.match(source, /class="post-card-image"/);
  assert.match(source, /class="photo-card-count"/);
  assert.match(css, /\.post-card-image\s*\{/);
  assert.match(css, /\.post-card-image img\s*\{/);
  assert.doesNotMatch(knowledgeGraph, /<h2>\{copy\.title\}<\/h2>/);
  assert.doesNotMatch(knowledgeGraph, /class:list=\{\["knowledge-graph-hint"/);
});

test("all tabs share the Books page column width and desktop track margins", async () => {
  const css = await readFile(siteCssPath, "utf8");
  assert.match(css, /\.content-inner\s*\{\s*width:\s*100%;\s*min-width:\s*0;\s*max-width:\s*none;\s*\}/);
  assert.match(css, /\.public-site \.layout\s*\{\s*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(0,\s*840px\)\s+minmax\(260px,\s*1fr\);/);
});

test("admin navigation preserves /admin prefix across routes, search, terminal, and internal links", async () => {
  assert.equal(adminPathForPublicRoute("/admin/"), "/admin/");
  assert.equal(adminPathForPublicRoute("/admin/books/"), "/admin/books/");
  assert.equal(adminPathForPublicRoute("/books/"), "/admin/books/");

  const [layout, search, infra, catalog, css] = await Promise.all([
    readFile(siteLayoutPath, "utf8"),
    readFile(searchPath, "utf8"),
    readFile(infrastructurePath, "utf8"),
    readFile(new URL("../src/components/ProjectCatalog.astro", import.meta.url), "utf8"),
    readFile(siteCssPath, "utf8"),
  ]);
  assert.match(layout, /link\.setAttribute\("href", raw === "\/" \? "\/admin\/" : "\/admin" \+ raw\)/);
  assert.match(search, /var inAdmin = location\.pathname === "\/admin"/);
  assert.match(infra, /targetUrl = targetUrl === "\/" \? "\/admin\/" : "\/admin" \+ targetUrl/);
  assert.doesNotMatch(catalog, /DOSSIER INDEX/);
  assert.doesNotMatch(css, /\.project-poster-pattern\s*\{[^}]*radial-gradient/s);
});
