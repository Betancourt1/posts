import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { graphPostPayload } from "../src/lib/graph-payload.mjs";

test("projects D1 rows into the established interactive graph payload", () => {
  assert.deepEqual(graphPostPayload([
    {
      title: "Connected note",
      path: "/posts/connected-note/",
      tags: [
        { label: "design", path: "/tags/design/" },
        { label: "systems", path: "/tags/systems/" },
      ],
    },
    {
      title: "Ignored empty note",
      path: "/posts/empty/",
      tags: [],
    },
  ]), {
    posts: [{
      title: "Connected note",
      permalink: "/posts/connected-note/",
      tags: ["design", "systems"],
    }],
    tagLinks: {
      design: "/tags/design/",
      systems: "/tags/systems/",
    },
  });
});

test("the edge build ships the mature graph client as its source of truth", async () => {
  const prepareScript = await readFile(new URL("../scripts/prepare-public.mjs", import.meta.url), "utf8");
  const graphClient = await readFile(new URL("../../static/js/knowledge-graph.js", import.meta.url), "utf8");

  assert.match(prepareScript, /"js\/knowledge-graph\.js"/);
  assert.match(graphClient, /filterGraphToEgoNetwork/);
  assert.match(graphClient, /filterGraphToRepeatedTags/);
  assert.match(graphClient, /node\.count > 1/);
  assert.match(graphClient, /url\.searchParams\.set\("format", "posts"\)/);
  assert.doesNotMatch(graphClient, /toggleMaximize|graph-maximized/);
  assert.match(graphClient, /return url === "\/" \? "\/admin\/" : "\/admin" \+ url/);
});

test("the sidebar stays monochrome and the home graph reads colors from its theme", async () => {
  const [stylesheet, graphClient] = await Promise.all([
    readFile(new URL("../../static/css/site.css", import.meta.url), "utf8"),
    readFile(new URL("../../static/js/knowledge-graph.js", import.meta.url), "utf8"),
  ]);
  const graphRule = stylesheet.match(/\.knowledge-graph\s*\{(?<body>[^}]*)\}/)?.groups?.body || "";

  for (const [token, value] of [
    ["--graph-bg", "#000000"],
    ["--graph-node", "#f5f5f5"],
    ["--graph-node-hover", "#ffffff"],
    ["--graph-link", "#f5f5f5"],
    ["--graph-link-active", "#ffffff"],
    ["--graph-label", "#ffffff"],
    ["--graph-label-dim", "#d8d8d8"],
  ]) {
    const declaration = `${token}: ${value};`;
    assert.equal(stylesheet.match(new RegExp(`${token}\\s*:`, "g"))?.length, 2);
    assert.match(graphRule, new RegExp(declaration.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }

  const ambientLightRule = stylesheet.match(/:root\[data-theme="light"\] \.graph-ambient\s*\{([^}]*)\}/)?.[1] || "";
  assert.match(ambientLightRule, /--graph-node: #495562;/);
  assert.match(ambientLightRule, /--graph-link: #495562;/);
  assert.match(ambientLightRule, /--graph-bg: var\(--bg\);/);
  assert.doesNotMatch(ambientLightRule, /--accent/);

  assert.doesNotMatch(stylesheet, /:root(?:\[data-theme="light"\])?\s*\{[^}]*--graph-/s);
  assert.doesNotMatch(stylesheet, /\.sidebar-graph[^{]*\{[^}]*--graph-/s);
  assert.match(graphClient, /getComputedStyle\(container\)/);
  assert.doesNotMatch(graphClient, /getComputedStyle\(document\.documentElement\)/);
  assert.doesNotMatch(graphClient, /readVar\("--graph-[^"]+",\s*"#[0-9a-f]+"/i);
  assert.doesNotMatch(graphClient, /#[0-9a-f]{3,8}/i);
});

test("the sidebar still renders weighted edges", async () => {
  const graphClient = await readFile(new URL("../../static/js/knowledge-graph.js", import.meta.url), "utf8");

  assert.match(graphClient, /link\.weight \+= 1/);
  assert.match(graphClient, /Math\.pow\(Math\.max\(0, count - 1\), 0\.8\) \* 1\.7/);
  assert.match(graphClient, /Math\.log2\(link\.weight \+ 1\)/);
  assert.match(graphClient, /ctx\.lineWidth = 0\.35 \+ Math\.min\(1\.65, weightScale \* 0\.32\)/);
});

test("the pixel graph reserves mint and slate highlights for the homepage", async () => {
  const css = await readFile(new URL("../../static/css/site.css", import.meta.url), "utf8");
  const dark = css.match(/\.knowledge-graph\.graph-ambient\s*\{([^}]*)\}/)[1];
  const light = css.match(/:root\[data-theme="light"\] \.graph-ambient\s*\{([^}]*)\}/)[1];
  assert.match(dark, /--graph-direct: #2bbe91 #50efc0 #c1fff1;/);
  assert.match(dark, /--graph-indirect: #42586c #738ea3 #99b1c2;/);
  assert.match(light, /--graph-direct: #2a846a #08765a #004834;/);
  assert.match(light, /--graph-indirect: #b5c7d4 #819bad #5b7c93;/);
  assert.match(css, /\.graph-ambient \.graph-rendering \.graph-exterior\s*\{[^}]*filter: blur\(5px\);[^}]*opacity: 0\.896;/);
});
