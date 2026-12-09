#!/usr/bin/env node
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { startHarnessServer } from "./editor_harness.mjs";

const evidence = "/tmp/posts-block-editor";
await mkdir(evidence, { recursive: true });
const byteSource = '\n\n# Exact body title\r\n\r\nFirst **paragraph**.  \r\n\r\n```python\r\nx = 1\r\n\r\nprint(x)\r\n```\r\n\r\n[^note-1]: A note.\r\n\r\n';
const technicalSource = 'Inline $x^2$.\n\n$$\n\\sum_{i=1}^n i\n$$\n\n```python\ndef square(x):\n    return x ** 2\n```\n\n```mermaid\nflowchart LR\nA[Input] --> B[Output]\n```';
const fixtures = {};
for (const lang of ["en", "es"]) for (const kind of ["post", "notebook"]) {
  const path = `content_${lang}/posts/${kind === "notebook" ? "_index" : "exact-block-fixture"}.md`;
  fixtures[path] = { path, url: `/${lang === "es" ? "es/" : ""}posts/`, frontMatter: { title: "Exact body title", description: "Keep metadata", summary: "Keep metadata", date: "2026-09-23", custom_field: "untouched" }, body: byteSource };
}
const saved = [];
const { server, origin } = await startHarnessServer(saved, { fixtures });
const runtime = process.env.BLOCK_EDITOR_RUNTIME_ORIGIN;
const editorOrigin = runtime ? runtime + "/admin" : origin;
let browser;
const inspect = (page) => page.evaluate(() => {
  const { view } = window.fixtureEditor;
  const selection = view.state.selection.main;
  return { doc: view.state.sliceDoc(), anchor: selection.anchor, head: selection.head };
});
async function select(page, from, to = from) {
  await page.evaluate(({ from, to }) => {
    const { view } = window.fixtureEditor;
    view.dispatch({ selection: { anchor: from, head: to }, scrollIntoView: true }); view.focus();
  }, { from, to });
  await page.waitForTimeout(70);
}
async function fill(page, text) {
  await page.locator(".cm-content").fill(text);
  await page.waitForFunction(value => document.querySelector("#body").value === value, text);
}
async function setDocument(page, text) {
  await page.evaluate(value => window.fixtureEditor.setDocument(value), text);
  assert.equal(await page.locator("#body").inputValue(), text);
}
async function holdPreviewResponse(route, pending) {
  const response = await route.fetch({ url: origin + "/api/preview" });
  const payload = await response.json();
  payload.html = payload.html.replaceAll(origin, new URL(route.request().url()).origin);
  await pending;
  await route.fulfill({ response, body: JSON.stringify(payload) });
}
async function selectView(page, width, view) {
  if (width <= 900) {
    await page.locator("#view-menu-button").click();
    await page.locator(`#view-menu [data-view="${view}"]`).click();
  } else await page.locator(`#view-${view}`).click();
}
async function toggleRaw(page, width) {
  const raw = await page.locator("#block-editor").evaluate(node => node.classList.contains("block-raw"));
  await selectView(page, width, raw ? "render" : "markdown");
}
async function openBlock(page, width) {
  await page.locator(width <= 900 ? ".block-mobile-actions" : ".block-gutter").click();
  await page.locator(".block-menu[open]").waitFor();
}
async function openInsertMenu(page) {
  // Desktop inserts through the gutter plus on an empty line; mobile uses the dock.
  if (await page.locator(".block-add").isVisible()) await page.locator(".block-add").click();
  else await page.keyboard.press("ControlOrMeta+Shift+Enter");
  await page.locator(".block-search").waitFor();
}
async function insert(page, label) {
  await openInsertMenu(page);
  await page.locator(".block-search").fill(label);
  await page.locator(".block-command-list button:visible").first().click();
}

try {
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
  for (const lang of ["en", "es"]) for (const width of [1280, 390]) {
    const theme = lang === "en" && width === 1280 ? "dark" : "light";
    const context = await browser.newContext({ viewport: { width, height: 900 }, isMobile: width < 500, hasTouch: width < 500 });
    if (runtime) {
      // Exercise built admin HTML/assets with isolated APIs; never call real save/upload services.
      await context.route(runtime + "/admin/api/**", async route => {
        const target = route.request().url().replace(runtime + "/admin/api/", origin + "/api/");
        const response = await route.fetch({ url: target });
        if (target.endsWith("/api/preview")) {
          const payload = await response.json();
          payload.html = payload.html.replaceAll(origin, runtime);
          await route.fulfill({ response, body: JSON.stringify(payload) });
        } else await route.fulfill({ response });
      });
      await context.route(runtime + "/admin/*posts/", route => route.fulfill({ contentType: "text/html", body: "<h1>Notebook</h1>" }));
    }
    await context.addInitScript(() => {
      Object.defineProperty(window, "BlockMarkdownEditor", { configurable: true, set(api) {
        const create = api.create;
        api.create = options => (window.fixtureEditor = create(options));
        Object.defineProperty(window, "BlockMarkdownEditor", { value: api, configurable: true });
      }});
    });
    const page = await context.newPage();
    page.on("dialog", dialog => dialog.accept());
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    try {
      for (const kind of ["post", "notebook"]) {
        const path = `content_${lang}/posts/${kind === "notebook" ? "_index" : "exact-block-fixture"}.md`;
        await page.goto(`${editorOrigin}/${kind}-editor?mode=edit&path=${encodeURIComponent(path)}&theme=${theme}`);
        await page.locator(".cm-content").waitFor();
        assert.equal((await inspect(page)).doc, byteSource);
        await toggleRaw(page, width); await toggleRaw(page, width);
        assert.equal((await inspect(page)).doc, byteSource, "mode toggles preserve all original source bytes");
        const start = saved.length;
        await page.locator("#save").click();
        await page.waitForURL(/\/admin\/(es\/)?posts\/$/);
        const request = saved.slice(start).find(item => item.path === "/api/save-page");
        assert.equal(request.payload.body, byteSource, `${kind} no-op save preserves CRLF, blanks, fences and matching title`);
        assert.equal(request.payload.frontMatter.custom_field, "untouched");
      }
      await page.goto(`${editorOrigin}/post-editor?notebook=content_${lang}/posts&theme=${theme}`);
      await page.locator(".cm-content").waitFor();
      await page.locator("#title").fill(lang === "es" ? "Sobre los datos públicos: un manifiesto" : "On public data: a manifesto");
      assert.equal(await page.locator(".formatbar").isVisible(), false);
      assert.equal(await page.locator(".block-selection-toolbar").isVisible(), false);
      await fill(page, "Before SELECTED after\n\nSecond paragraph.\n\nThird paragraph.");
      await select(page, 7, 15);
      await page.locator(`.block-selection-toolbar button[aria-label="Bold"]`).click();
      assert.equal((await inspect(page)).doc.split("\n")[0], "Before **SELECTED** after");
      const beforeToggle = await inspect(page);
      await toggleRaw(page, width);
      assert.deepEqual(await inspect(page), beforeToggle, "raw toggle preserves document and selection");
      await page.keyboard.press("ControlOrMeta+z");
      assert.ok((await inspect(page)).doc.startsWith("Before SELECTED after"), "undo works across raw toggle");
      await page.keyboard.press("ControlOrMeta+Shift+z");
      assert.equal((await inspect(page)).doc, beforeToggle.doc);
      await select(page, beforeToggle.anchor, beforeToggle.head);
      await toggleRaw(page, width);
      await page.screenshot({ path: `${evidence}/${lang}-${width}-selection.png` });
      // Colors are inline in the selection toolbar; no modal and no collapse control.
      assert.equal(await page.locator(".block-selection-toolbar .block-tone").count(), 3);
      assert.equal(await page.locator(`.block-selection-toolbar [aria-label="Hide formatting"]`).count(), 0);
      await page.locator('.block-selection-toolbar .block-tone[data-tone="blue"]').click();
      assert.equal(await page.locator(".block-menu[open]").count(), 0, "color applies without opening a menu");
      assert.ok((await inspect(page)).doc.startsWith("Before **{{blue|SELECTED}}** after"));
      await page.keyboard.press("ControlOrMeta+z");
      assert.equal((await inspect(page)).doc, beforeToggle.doc);
      await select(page, (await inspect(page)).doc.indexOf("Second"));
      await openBlock(page, width);
      if (width > 900) {
        assert.equal(await page.locator(".block-menu").evaluate(node => node.classList.contains("is-popover") && !node.matches(":modal")), true, "desktop block menu is an anchored popover");
      } else assert.equal(await page.locator(".block-menu").evaluate(node => node.matches(":modal")), true, "mobile block menu stays a sheet");
      await page.getByRole("button", { name: "Move up", exact: true }).click();
      assert.ok((await inspect(page)).doc.startsWith("Second paragraph.\n\nBefore"));
      assert.equal(await page.locator(".block-menu[open]").count(), 1, "moving keeps the block menu open");
      assert.equal(await page.getByRole("button", { name: "Move up", exact: true }).isDisabled(), true);
      await page.keyboard.press("Escape");
      assert.equal(await page.locator(".block-menu[open]").count(), 0);
      await page.keyboard.press("ControlOrMeta+z");
      assert.equal((await inspect(page)).doc, beforeToggle.doc, "moving a block is one undoable transaction");
      await select(page, (await inspect(page)).doc.indexOf("Second") + 3);
      await page.keyboard.press("Alt+ArrowUp");
      assert.ok((await inspect(page)).doc.startsWith("Second paragraph.\n\nBefore"), "Alt+Up moves the current block");
      assert.equal((await inspect(page)).head, 3, "the caret travels with the moved block");
      await page.keyboard.press("Alt+ArrowDown");
      assert.equal((await inspect(page)).doc, beforeToggle.doc, "Alt+Down moves it back");
      for (const action of ["Duplicate", "Delete block"]) {
        await select(page, (await inspect(page)).doc.indexOf("Second"));
        await openBlock(page, width);
        await page.getByRole("button", { name: action, exact: true }).click();
        const count = (await inspect(page)).doc.split("Second paragraph.").length - 1;
        assert.equal(count, action === "Duplicate" || action === "Duplicar" ? 2 : 0);
        await page.keyboard.press("ControlOrMeta+z");
        assert.equal((await inspect(page)).doc, beforeToggle.doc, `${action} restores original source in one undo`);
      }
      await select(page, 0);
      await openBlock(page, width);
      assert.equal(await page.locator('.block-convert [data-convert="paragraph"]').getAttribute("aria-pressed"), "true");
      await page.locator('.block-convert [data-convert="quote"]').click();
      assert.ok((await inspect(page)).doc.startsWith("> Before"));
      await page.keyboard.press("ControlOrMeta+z");
      await fill(page, "");
      await page.locator(".cm-content").press("/");
      await page.locator(".block-slash").waitFor();
      assert.equal(await page.evaluate(() => document.activeElement.classList.contains("cm-content")), true, "slash list keeps focus in the editor");
      assert.equal(await page.locator(".block-slash .block-group-title").count(), 3, "slash items are grouped");
      await page.keyboard.type("code");
      assert.equal((await page.locator('.block-slash-option[aria-selected="true"]').textContent()).trim(), "Code block");
      await page.keyboard.press("Enter");
      assert.equal(await page.locator(".block-slash").isVisible(), false);
      assert.ok((await inspect(page)).doc.startsWith("```python"), "slash trigger is replaced: " + JSON.stringify(await inspect(page)));
      assert.ok(!(await inspect(page)).doc.startsWith("/"));
      assert.ok(await page.locator(".block-flash").count(), "inserted block is briefly highlighted");
      await page.keyboard.press("ControlOrMeta+z");
      await page.keyboard.press("ControlOrMeta+z");
      await fill(page, "");
      await page.locator(".cm-content").press("/");
      await page.keyboard.type("zzz");
      assert.ok(await page.locator(".block-slash .block-no-results").isVisible());
      await page.keyboard.press("Escape");
      assert.equal(await page.locator(".block-slash").isVisible(), false);
      assert.equal((await inspect(page)).doc, "/zzz", "Escape closes the slash list without changing text");
      await fill(page, "");
      await page.locator(".cm-content").press("/");
      await page.keyboard.type("cod");
      await page.keyboard.press("Tab");
      assert.ok((await inspect(page)).doc.startsWith("```python"), "Tab applies the highlighted slash item");
      await select(page, 12);
      await openBlock(page, width);
      await page.locator(".block-menu select").selectOption("sql");
      assert.ok((await inspect(page)).doc.startsWith("```sql"));
      await page.keyboard.press("ControlOrMeta+z");
      assert.ok((await inspect(page)).doc.startsWith("```python"));
      for (const term of ["formula", "equation", "mermaid", "svg", "video", "interactive", "note"]) {
        await select(page, (await inspect(page)).doc.length);
        const before = (await inspect(page)).doc;
        await insert(page, term);
        assert.notEqual((await inspect(page)).doc, before, `${term} inserts content`);
        await page.keyboard.press("ControlOrMeta+z");
        assert.equal((await inspect(page)).doc, before, `${term} is undoable`);
      }
      // Margin notes and verbatim blocks: definitions keep single blank-line spacing, and
      // inserts inside fenced/math content continue right after the block.
      const noteText = "Margin note.";
      const insertNoteFromMenu = async () => {
        await openInsertMenu(page);
        await page.locator(".block-search").fill("note");
        await page.locator(".block-command-list button:visible").first().click();
      };
      await fill(page, "Paragraph one.\n\n```python\nx = 1\n```\n\nParagraph two ends");
      await select(page, (await inspect(page)).doc.indexOf("x = 1") + 1);
      await insertNoteFromMenu();
      assert.equal((await inspect(page)).doc, `Paragraph one.\n\n\`\`\`python\nx = 1\n\`\`\`\n\n[^note-1]\n\nParagraph two ends\n\n[^note-1]: ${noteText}\n`, "note from inside a fence lands right after it");
      await page.keyboard.press("ControlOrMeta+z");
      assert.equal((await inspect(page)).doc, "Paragraph one.\n\n```python\nx = 1\n```\n\nParagraph two ends", "fence note insert is one undo");
      await fill(page, "First.\n\n```python\nx = 1\n```");
      await select(page, (await inspect(page)).doc.length);
      await insertNoteFromMenu();
      assert.equal((await inspect(page)).doc, `First.\n\n\`\`\`python\nx = 1\n\`\`\`\n\n[^note-1]\n\n[^note-1]: ${noteText}\n`, "note at a closing fence redirects with blank-line gaps");
      await page.keyboard.press("ControlOrMeta+z");
      await fill(page, "Text.\n\n$$\na = b\n$$\n\nAfter.");
      await select(page, (await inspect(page)).doc.indexOf("a = b") + 5);
      await page.keyboard.press("Enter");
      await page.keyboard.type("/note");
      await page.locator(".block-slash").waitFor();
      await page.keyboard.press("Enter");
      assert.equal((await inspect(page)).doc, `Text.\n\n$$\na = b\n\n$$\n\n[^note-1]\n\nAfter.\n\n[^note-1]: ${noteText}\n`, "slash inside math consumes the query and redirects");
      assert.equal((await inspect(page)).head, (await inspect(page)).doc.indexOf("[^note-1]") + "[^note-1]".length, "redirected slash note leaves the caret after its reference");
      await page.keyboard.press("ControlOrMeta+z");
      await fill(page, "$$\na\n$$");
      await select(page, 4);
      await page.keyboard.press("Enter");
      await page.keyboard.type("/heading");
      await page.locator(".block-slash").waitFor();
      await page.keyboard.press("Enter");
      const heading = `## Heading`;
      assert.equal((await inspect(page)).doc, `$$\na\n\n$$\n\n${heading}\n\n`, "slash heading at the last math block continues after it");
      assert.equal((await inspect(page)).head, (await inspect(page)).doc.indexOf(heading) + heading.length, "redirected slash block leaves the caret after the inserted text");
      await page.keyboard.press("ControlOrMeta+z");
      assert.equal((await inspect(page)).doc, "$$\na\n/heading\n$$", "redirected slash insertion is undone in one step");
      await fill(page, "First paragraph.");
      await select(page, 16);
      await page.keyboard.press("Enter");
      assert.equal((await inspect(page)).doc, "First paragraph.\n");
      await select(page, 16);
      await insertNoteFromMenu();
      assert.equal((await inspect(page)).doc, `First paragraph.[^note-1]\n\n[^note-1]: ${noteText}\n`, "definition takes one blank line after a doc ending in newline");
      await select(page, (await inspect(page)).doc.length);
      await insertNoteFromMenu();
      assert.equal((await inspect(page)).doc, `First paragraph.[^note-1]\n\n[^note-1]: ${noteText}\n[^note-2]\n\n[^note-2]: ${noteText}\n`, "repeated notes keep single-blank spacing and unique ids");
      await fill(page, "Line one\nLine two");
      await select(page, 8);
      await openInsertMenu(page);
      await page.locator(".block-search").fill("heading");
      await page.locator(".block-command-list button:visible").first().click();
      assert.equal((await inspect(page)).doc, `Line one\n\n## Heading\n\nLine two`, "block inserts reuse a single following newline");
      await page.keyboard.press("ControlOrMeta+z");
      await fill(page, "Before.\n\n```python\nx = 1\n```\n\nAfter.");
      await select(page, 9, 9 + "```python\nx = 1\n```".length);
      await openInsertMenu(page);
      await page.locator(".block-search").fill("code");
      await page.locator(".block-command-list button:visible").first().click();
      assert.equal((await inspect(page)).doc, "Before.\n\n```python\ndef square(x):\n    return x ** 2\n```\n\nAfter.", "an exact fence selection is replaced by a fresh block, not nested");
      await fill(page, '![Original](/fixture.png "Caption")');
      await select(page, 4); await openBlock(page, width);
      await page.getByRole("button", { name: "Edit image", exact: true }).click();
      await page.locator(".block-field input").nth(1).fill("Accessible description");
      await page.getByRole("button", { name: "Apply", exact: true }).click();
      assert.equal((await inspect(page)).doc, '![Accessible description](</fixture.png> "Caption")');
      // Uploads use the existing endpoint and insert at the remembered body selection.
      await page.route('**/api/upload-image', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ url: '/fixture.png', markdown: '![Uploaded](/fixture.png)' }) }));
      await fill(page, "Before image after"); await select(page, 7, 12);
      await page.keyboard.press("ControlOrMeta+Shift+Enter");
      const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.getByRole("button", { name: "Upload image", exact: true }).click()]);
      await chooser.setFiles({ name: "sample.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64") });
      await page.waitForFunction(() => document.querySelector("#body").value.includes("![Uploaded]"));
      assert.match((await inspect(page)).doc, /^Before [\s\S]*!\[Uploaded\]\(\/fixture.png\)[\s\S]* after$/);
      await page.keyboard.press("ControlOrMeta+z");
      assert.equal((await inspect(page)).doc, "Before image after");
      await page.unroute('**/api/upload-image');
      // Pasting an image via clipboard uploads with a normalized filename, inserts at selection, and is undoable.
      const pastedPayloads = [];
      await page.route('**/api/upload-image', async route => {
        pastedPayloads.push(route.request().postDataJSON());
        await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ url: '/pasted.png', markdown: '![Pasted](/pasted.png)' }) });
      });
      await fill(page, "Before paste after"); await select(page, 7, 12);
      await page.evaluate(() => {
        const bytes = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="), c => c.charCodeAt(0));
        const file = new File([bytes], "", { type: "image/png" });
        const dt = new DataTransfer();
        dt.items.add(file);
        document.querySelector(".cm-content").dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
      });
      await page.waitForFunction(() => document.querySelector("#body").value.includes("![Pasted](/pasted.png)"));
      assert.equal(pastedPayloads.length, 1, "pasting a clipboard image triggers one upload request");
      assert.equal(pastedPayloads[0].name, "pasted-image.png", "nameless clipboard PNG gets normalized filename");
      assert.match(pastedPayloads[0].data, /^data:image\/png;base64,/);
      assert.match((await inspect(page)).doc, /^Before [\s\S]*!\[Pasted\]\(\/pasted\.png\)[\s\S]* after$/);
      await page.keyboard.press("ControlOrMeta+z");
      assert.equal((await inspect(page)).doc, "Before paste after", "pasted image is undoable in one step");
      // Pasting an image also works in Markdown (raw) mode, and plain-text paste does not trigger upload.
      await toggleRaw(page, width);
      await select(page, (await inspect(page)).doc.length);
      await page.evaluate(() => {
        const dt = new DataTransfer();
        dt.setData("text/plain", " plain");
        document.querySelector(".cm-content").dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
      });
      assert.equal(pastedPayloads.length, 1, "plain-text paste does not call upload-image");
      await page.evaluate(() => {
        const bytes = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="), c => c.charCodeAt(0));
        const file = new File([bytes], "スクリーンショット.webp", { type: "image/png" });
        const dt = new DataTransfer();
        dt.items.add(file);
        document.querySelector(".cm-content").dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
      });
      await page.waitForFunction(() => document.querySelector("#body").value.includes("![Pasted](/pasted.png)"));
      assert.equal(pastedPayloads.length, 2);
      assert.equal(pastedPayloads[1].name, "pasted-image.png", "non-Latin stem and mismatched extension normalize to MIME");
      await toggleRaw(page, width);
      await page.unroute('**/api/upload-image');
      // Exercise the browser composition path rather than only synthetic input events.
      await fill(page, "IME: "); await select(page, 5);
      const cdp = await context.newCDPSession(page);
      await cdp.send("Input.imeSetComposition", { text: "数学", selectionStart: 2, selectionEnd: 2 });
      await cdp.send("Input.insertText", { text: "数学" });
      await cdp.detach();
      assert.equal((await inspect(page)).doc, "IME: 数学");
      await fill(page, technicalSource);
      await page.waitForFunction(value => JSON.parse(localStorage.getItem("authorWritingDraftV1") || "null")?.body === value, technicalSource);
      await page.reload();
      await page.locator(".cm-content").waitFor();
      await page.locator("#draft-restore-accept").click();
      assert.equal((await inspect(page)).doc, technicalSource, "draft restoration hydrates CodeMirror");
      await page.locator("#top-settings-button").click();
      assert.equal(await page.locator("#settings .block-settings-tools").count(), 0, "properties no longer duplicate view and history tools");
      await page.locator("#settings-close").click();
      await select(page, 10);
      await selectView(page, width, "preview");
      assert.equal(await page.locator("#technical-preview").evaluate(node => node.open), false, "document preview is inline");
      assert.equal(await page.locator(".paper").isVisible(), false);
      const preview = page.frameLocator("#preview-frame");
      await preview.locator(".katex-display").waitFor();
      await preview.locator(".technical-diagram-image svg").waitFor();
      assert.ok(await preview.locator(".hljs-keyword").count());
      await page.screenshot({ path: `${evidence}/${lang}-${width}-preview.png` });
      await page.locator("#preview-html").click();
      assert.match(await page.locator("#preview-html-source").textContent(), /class="katex/);
      assert.equal(await page.locator("#preview-html-source script").count(), 0, "HTML view is escaped text");
      await page.locator("#preview-rendered").click();
      await selectView(page, width, "render");
      assert.equal(await page.locator("#preview-pane").isVisible(), false);
      assert.equal(await page.evaluate(() => document.activeElement.classList.contains("cm-content")), true, "returning from preview refocuses the editor");
      assert.equal((await inspect(page)).head, 10, "returning from preview keeps the caret");
      assert.equal((await inspect(page)).doc, technicalSource);
      if (width >= 1280) {
        await selectView(page, width, "preview");
        await preview.locator(".katex-display").waitFor();
        await page.locator("#preview-split").click();
        assert.equal(await page.locator(".paper").isVisible(), true, "split view shows editor and preview");
        assert.equal(await page.locator("#view-render").getAttribute("aria-pressed"), "true");
        await select(page, 0);
        let previewRequests = 0;
        const countPreview = request => { if (request.url().endsWith("/api/preview")) previewRequests += 1; };
        page.on("request", countPreview);
        try {
          await page.keyboard.type("Live ", { delay: 850 });
          assert.equal(previewRequests, 0, "paced typing does not refresh the preview between characters");
          await preview.getByText(/^Live Inline/).waitFor({ timeout: 5000 });
          assert.equal(previewRequests, 1, "one refresh includes the complete typing burst");
        } finally {
          page.off("request", countPreview);
        }
        assert.equal(await page.locator('[id="preview-frame"]').count(), 1, "double-buffer promotion keeps exactly one active frame");
        await page.screenshot({ path: `${evidence}/${lang}-${width}-split.png` });
        let pendingImage = null;
        await page.route("**/scroll-image-*.svg", async route => {
          const name = new URL(route.request().url()).pathname;
          if (name.endsWith("pending.svg")) await pendingImage;
          const number = Number(name.match(/(\d+)\.svg$/)?.[1] || 0);
          const late = name.endsWith("late.svg");
          if (late) await new Promise(resolve => setTimeout(resolve, 250));
          const imageHeight = late ? 3000 : number % 2 ? 1800 : 240;
          await route.fulfill({ contentType: "image/svg+xml", body:
            `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${imageHeight}"><rect width="800" height="${imageHeight}" fill="#c7e8dd"/><text x="30" y="70" font-size="40">Chart ${number || "late"}</text></svg>` });
        });
        const scrollSource = Array.from({ length: 14 }, (_, index) =>
          `## Scroll section ${index + 1}\n\n${"A paragraph that wraps differently in the editor and preview. ".repeat(4)}\n\n![Chart ${index + 1}](/scroll-image-${index + 1}.svg)` +
          (index === 5 ? "\n\n![Consecutive chart](/scroll-image-3.svg)" : "")
        ).join("\n\n");
        await fill(page, scrollSource);
        await preview.getByRole("heading", { name: "Scroll section 14", exact: true }).waitFor();
        const outline = preview.locator(".article-outline");
        assert.equal(await outline.isVisible(), true, "unsaved blog drafts receive an automatic outline");
        assert.equal(await outline.locator("a").count(), 14, "outline reflects the draft headings");
        if (!await outline.evaluate(node => node.open)) await outline.locator("summary").click();
        const previewUrl = await preview.locator("body").evaluate(() => location.href);
        await outline.locator("a").last().click();
        await page.waitForTimeout(100);
        assert.equal(await preview.locator("body").evaluate(() => location.href), previewUrl, "draft outline links stay inside the preview despite its canonical base URL");
        assert.ok(await preview.locator("body").evaluate(() => scrollY > 500), "draft outline link scrolls to its section");
        await outline.locator("summary").click();
        for (const top of [0, 1, 10, 1, 0]) {
          await page.evaluate(top => window.scrollTo(0, top), top);
          await page.waitForTimeout(50);
          assert.ok(await preview.locator("body").evaluate(() => scrollY <= 20), "small scrolls at the start do not jump the preview");
        }
        const assertAligned = async (label, edge = "top") => {
          await page.waitForFunction(({ label, edge }) => {
            const frame = document.querySelector("#preview-frame");
            const source = Array.from(document.querySelectorAll(".cm-line")).find(line => line.textContent === label);
            const target = label.startsWith("## ")
              ? Array.from(frame.contentDocument.querySelectorAll("h2")).find(heading => heading.textContent === label.slice(3))
              : Array.from(frame.contentDocument.querySelectorAll(".post-body img")).find(img => img.alt === label.match(/!\[([^\]]+)/)?.[1]);
            return source && target && Math.abs(source.getBoundingClientRect()[edge] -
              (frame.getBoundingClientRect().top + target.getBoundingClientRect()[edge])) < 4;
          }, { label, edge });
        };
        const positionAnchor = async (label, edge = "top") => {
          await select(page, (await inspect(page)).doc.indexOf(label));
          for (let pass = 0; pass < 2; pass++) {
            await page.evaluate(({ label, edge }) => {
              const source = Array.from(document.querySelectorAll(".cm-line")).find(line => line.textContent === label);
              const delta = source.getBoundingClientRect()[edge] - document.querySelector("#preview-frame").getBoundingClientRect().top;
              window.scrollBy(0, edge === "bottom" ? Math.ceil(delta) : Math.floor(delta));
            }, { label, edge });
            await page.waitForTimeout(80);
          }
          await assertAligned(label, edge);
        };
        for (const mode of ["render", "markdown"]) {
          await selectView(page, width, mode);
          for (const label of ["## Scroll section 2", "## Scroll section 7", "## Scroll section 12",
            "![Chart 5](/scroll-image-5.svg)", "![Consecutive chart](/scroll-image-3.svg)"]) {
            await positionAnchor(label);
          }
          await positionAnchor("![Chart 5](/scroll-image-5.svg)", "bottom");
        }
        await selectView(page, width, "render");
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForFunction(() => document.querySelector("#preview-frame").contentWindow.scrollY === 0);
        await page.screenshot({ path: `${evidence}/${lang}-${width}-scroll-top.png` });
        await page.mouse.move(300, 500);
        await page.mouse.wheel(0, 1200);
        await page.waitForFunction(() => scrollY > 500 && document.querySelector("#preview-frame").contentWindow.scrollY > 500);
        await positionAnchor("## Scroll section 7");
        await page.screenshot({ path: `${evidence}/${lang}-${width}-scroll-follow.png` });
        for (const mode of ["render", "markdown"]) {
          await selectView(page, width, mode);
          await positionAnchor("## Scroll section 7");
          await select(page, (await inspect(page)).doc.indexOf("## Scroll section 7") + "## Scroll section 7".length);
          const visibleBody = await page.locator("#preview-frame").evaluate(frame => frame.previewBody);
          let releaseResponse;
          const pendingResponse = new Promise(resolve => { releaseResponse = resolve; });
          await page.route("**/api/preview", route => holdPreviewResponse(route, pendingResponse), { times: 1 });
          const requested = page.waitForRequest("**/api/preview");
          await page.keyboard.type(" first");
          const staleBody = (await inspect(page)).doc;
          await requested;
          assert.equal(await page.locator("#preview-status").textContent(), "", "background rendering leaves the ready preview steady");
          // Move while the response is pending: use the visible position at promotion.
          await preview.locator("body").evaluate(() => window.scrollBy(0, 160));
          const heldTop = await preview.locator("body").evaluate(() => scrollY);
          await page.evaluate(() => {
            window.previewScrollSamples = [];
            function sample() {
              window.previewScrollSamples.push(document.querySelector("#preview-frame").contentWindow.scrollY);
              window.previewScrollSampleFrame = requestAnimationFrame(sample);
            }
            sample();
          });
          try {
            await page.keyboard.type(" second");
            const staleResponse = page.waitForResponse(response => response.url().endsWith("/api/preview") && response.request().postDataJSON().body === staleBody);
            releaseResponse();
            await staleResponse;
            await page.waitForTimeout(150);
            assert.equal(await page.locator("#preview-frame").evaluate(frame => frame.previewBody), visibleBody, "an outdated response never replaces the visible preview");
            assert.equal(await preview.locator("body").evaluate(() => scrollY), heldTop, "typing preserves the current visible preview position");
            await page.screenshot({ path: `${evidence}/${lang}-${width}-typing-${mode}.png` });
            await page.keyboard.type(" continued", { delay: 80 });
            assert.equal(await preview.locator("body").evaluate(() => scrollY), heldTop, "preview stays steady while typing continues");
            const currentBody = (await inspect(page)).doc;
            await page.waitForFunction(body => document.querySelector("#preview-frame").previewBody === body, currentBody);
            assert.ok(await page.evaluate(() => Math.min(...window.previewScrollSamples) > 500), "no displayed animation frame jumps to the start while typing or refreshing");
          } finally {
            releaseResponse();
            await page.evaluate(() => cancelAnimationFrame(window.previewScrollSampleFrame));
          }
          await fill(page, scrollSource);
          await page.waitForFunction(body => document.querySelector("#preview-frame").previewBody === body, scrollSource);
          await positionAnchor("## Scroll section 7");
        }
        await selectView(page, width, "render");
        // Change an earlier image after the frame has loaded, without another editor scroll.
        await preview.locator('img[alt="Chart 3"]').evaluate(img => {
          img.srcset = "/scroll-image-late.svg 1x";
        });
        await page.waitForFunction(() => document.querySelector("#preview-frame").contentDocument.querySelector('img[alt="Chart 3"]').naturalHeight === 3000);
        await assertAligned("## Scroll section 7");
        await page.screenshot({ path: `${evidence}/${lang}-${width}-scroll-image-loaded.png` });
        await page.locator("#preview-html").click();
        const assertHtmlScroll = () => page.waitForFunction(() => {
          const html = document.querySelector("#preview-html-source");
          return Math.abs(scrollY / (document.documentElement.scrollHeight - innerHeight) - html.scrollTop / (html.scrollHeight - html.clientHeight)) < 0.01;
        });
        await assertHtmlScroll();
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await assertHtmlScroll();
        await page.locator("#preview-rendered").click();
        // CodeMirror measures previously offscreen lines after the format switch.
        for (let pass = 0; pass < 3; pass++) {
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
          await page.waitForTimeout(80);
        }
        await page.waitForFunction(() => {
          const win = document.querySelector("#preview-frame").contentWindow;
          return Math.abs(win.scrollY - (win.document.documentElement.scrollHeight - win.innerHeight)) < 2;
        });
        await positionAnchor("## Scroll section 7");
        await page.evaluate(() => {
          const { view } = window.fixtureEditor;
          view.dispatch({ changes: { from: view.state.doc.length, insert: "\n\nRefreshed scroll marker." } });
        });
        await preview.getByText("Refreshed scroll marker.", { exact: true }).waitFor();
        await page.waitForTimeout(450);
        await assertAligned("## Scroll section 7");
        assert.equal((await inspect(page)).doc, scrollSource + "\n\nRefreshed scroll marker.", "scrolling preserves document content");
        await page.setViewportSize({ width: 1000, height: 900 });
        await page.locator(".paper").waitFor({ state: "hidden" });
        assert.equal(await page.locator(".paper").isVisible(), false, "below the breakpoint preview remains single-pane");
        await page.setViewportSize({ width, height: 900 });
        await page.locator(".paper").waitFor({ state: "visible" });
        await positionAnchor("## Scroll section 7");
        // An identical response during a slow image load still belongs to the hidden buffer.
        let releaseImage;
        pendingImage = new Promise(resolve => { releaseImage = resolve; });
        const requested = page.waitForRequest("**/scroll-image-pending.svg");
        const previousBody = (await inspect(page)).doc;
        const previousHtml = await page.locator("#preview-html-source").textContent();
        const pendingBody = "## Pending preview\n\n![Pending chart](/scroll-image-pending.svg)\n\n" + previousBody;
        let imageLoadTop;
        try {
          await page.evaluate(text => window.fixtureEditor.setDocument(text), pendingBody);
          await requested;
          const repeated = page.waitForResponse(response => response.url().endsWith("/api/preview"));
          await page.locator("#title").dispatchEvent("input");
          await repeated;
          await page.waitForFunction(() => document.querySelector("#preview-status").textContent === "");
          assert.equal(await page.locator("#preview-frame").evaluate(frame => frame.previewBody), previousBody, "pending refresh does not relabel the visible old frame");
          assert.equal(await page.locator("#preview-html-source").textContent(), previousHtml, "HTML and rendered output keep showing the same draft");
          const previousScroll = await preview.locator("body").evaluate(() => scrollY);
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
          await page.waitForTimeout(100);
          assert.equal(await preview.locator("body").evaluate(() => scrollY), previousScroll, "old preview waits for matching content");
          await select(page, pendingBody.indexOf("## Scroll section 7") + "## Scroll section 7".length);
          await page.keyboard.type(" continued");
          imageLoadTop = await preview.locator("body").evaluate(() => scrollY);
        } finally { releaseImage(); }
        await page.waitForFunction(() => Array.from(document.querySelectorAll(".preview-frame")).some(frame =>
          frame.contentDocument.querySelector('img[alt="Pending chart"]')?.naturalWidth > 0));
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
        assert.equal(await page.locator("#preview-frame").evaluate(frame => frame.previewBody), previousBody, "a buffer that finishes loading during a newer edit stays hidden");
        assert.equal(await preview.locator("body").evaluate(() => scrollY), imageLoadTop, "image load during an edit preserves preview position");
        const latestBody = (await inspect(page)).doc;
        await page.waitForFunction(body => document.querySelector("#preview-frame").previewBody === body, latestBody);
        await preview.getByRole("heading", { name: "Pending preview", exact: true }).waitFor();
        assert.match(await page.locator("#preview-html-source").textContent(), /Scroll section 7 continued/);
        await page.locator("#preview-split").click();
        await preview.locator("body").evaluate(() => window.scrollTo(0, 400));
        const independentTop = await preview.locator("body").evaluate(() => scrollY);
        await page.evaluate(() => { window.dispatchEvent(new Event("scroll")); window.dispatchEvent(new Event("resize")); });
        await page.waitForTimeout(450);
        assert.equal(await preview.locator("body").evaluate(() => scrollY), independentTop, "full preview keeps independent scrolling");
        await selectView(page, width, "render");
        await page.evaluate(text => {
          const { view } = window.fixtureEditor;
          view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text }, selection: { anchor: 0 }, scrollIntoView: true });
        }, technicalSource);
        await page.waitForFunction(value => document.querySelector("#body").value === value, technicalSource);
      }
      await page.evaluate(() => localStorage.removeItem("authorEditorPreviewSplit"));
      if (lang === "es") {
        const concept = "Amo los datos.\n\nLos datos públicos son una forma de confianza colectiva. Cuando la información circula, las personas pueden entender mejor su entorno, cuestionar, proponer y participar. Los datos públicos nos recuerdan que lo común también puede ser una fuente de posibilidades.\n\nEste manifiesto es una invitación a valorar, usar y mejorar los datos públicos. Se trata de una cultura de apertura, colaboración y responsabilidad compartida.\n\nUn futuro más justo y creativo es posible cuando más información está al alcance de las personas.\n\nEscribamos, construyamos y cuidemos juntos un ecosistema de datos públicos para una sociedad más abierta.";
        await fill(page, concept);
        const at = concept.indexOf("datos públicos");
        await select(page, at, at + "datos públicos".length);
        await page.screenshot({ path: `${evidence}/concept-${width}.png` });
        await page.setViewportSize({ width: width === 1280 ? 1060 : 372, height: 878 });
        await select(page, at, at + "datos públicos".length);
        await page.screenshot({ path: `${evidence}/concept-reference-${width === 1280 ? "desktop" : "mobile"}.png` });
        await page.setViewportSize({ width, height: 900 });
      }
      // A visible caret must stay put on Enter, including a short mobile viewport.
      for (const height of width < 500 ? [480, 330] : [900]) {
        await page.setViewportSize({ width, height });
        const lines = Array.from({ length: 75 }, (_, i) => `Paragraph ${i}. A line of text for the writing viewport.`).join("\n\n");
        await setDocument(page, lines); await select(page, lines.indexOf("Paragraph 30") + 12);
        await page.evaluate(() => {
          const { view } = window.fixtureEditor;
          const rect = view.coordsAtPos(view.state.selection.main.head);
          window.scrollBy(0, rect.top - innerHeight / 2);
        });
        await page.waitForTimeout(100);
        const scroll = await page.evaluate(() => scrollY);
        await page.keyboard.press("Enter"); await page.waitForTimeout(100);
        assert.ok(Math.abs((await page.evaluate(() => scrollY)) - scroll) <= 2, `Enter preserves visible caret viewport at ${width}x${height}`);
      }
      if (width < 500) {
        for (const narrow of [320, 390, 768]) {
          await page.setViewportSize({ width: narrow, height: 480 });
          await select(page, 0); await openInsertMenu(page);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
          assert.equal(await page.locator(".block-menu").evaluate(node => {
            const rect = node.getBoundingClientRect(); return rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight;
          }), true);
          assert.equal(await page.locator(".block-command-list button").evaluateAll(nodes => nodes.every(node => node.getBoundingClientRect().height >= 44)), true);
          await page.screenshot({ path: `${evidence}/${lang}-${narrow}-insert.png` });
          await page.keyboard.press("Escape");
        }
      }
      await page.setViewportSize({ width, height: 900 });
      if (width < 500) {
        let releaseResponse;
        const pendingResponse = new Promise(resolve => { releaseResponse = resolve; });
        await page.route("**/api/preview", route => holdPreviewResponse(route, pendingResponse), { times: 1 });
        try {
          const requested = page.waitForRequest("**/api/preview");
          await selectView(page, width, "preview");
          await requested;
          // An upload can finish after the single-pane preview has opened.
          await page.evaluate(() => window.fixtureEditor.insertMarkdown("Async preview marker.\n"));
        } finally { releaseResponse(); }
        await preview.getByText("Async preview marker.", { exact: true }).waitFor({ timeout: 5000 });
        const mobileBody = (await inspect(page)).doc;
        await selectView(page, width, "render");
        await page.keyboard.type("x");
        assert.notEqual((await inspect(page)).doc, mobileBody, "closing the mobile preview returns to the writable editor");
      }
      await setDocument(page, "A new block document.\n\nSource stays intact.");
      await page.locator("#title").fill("New block writing");
      await page.locator("#top-settings-button").click();
      await page.locator("#settings-advanced > summary").click();
      await page.locator("#arena-enabled").check();
      await page.locator("#arena-channel").selectOption("1");
      assert.equal(await page.locator("#advanced-arena-badge").isVisible(), true);
      await page.locator("#settings-close").click();
      // Saving while the inline preview is open still persists the editor document.
      await selectView(page, width, "preview");
      await preview.getByText("Source stays intact.", { exact: true }).waitFor();
      const createStart = saved.length;
      await page.locator("#save").click();
      await page.waitForURL(/\/admin\/(es\/)?posts\/$/);
      const creation = saved.slice(createStart);
      assert.deepEqual(creation.map(item => item.path), ["/api/create-post", "/api/sync-arena"], "new CM post persists, synchronizes selected Are.na, then redirects");
      assert.equal(creation[0].payload.body, "A new block document.\n\nSource stays intact.");
      assert.equal(creation[0].payload.title, "New block writing");
      assert.deepEqual(errors, []);
      console.log(`PASS ${lang} ${width}: Post+Notebook byte-exact save, formatting, shared undo, raw mode, block move/convert, slash, technical insertion, image metadata, drafts, preview, Enter, mobile layouts`);
    } finally { await context.close(); }
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
