import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";

const script = new URL("./normalize-quote-metadata.mjs", import.meta.url);

test("quote normalization preserves intra-line spaces and line breaks", async () => {
  const quotesRoot = await mkdtemp(path.join(tmpdir(), "quote-normalizer-"));
  const quotePath = path.join(quotesRoot, "example.md");
  const markdown = `---
title: "Example Author — Example Source"
quotes:
  - text: "abbreviated"
    author: "Example Author"
    source: "Example Source"
---

> First  line
> second line
`;

  await writeFile(quotePath, markdown, "utf8");

  try {
    for (const args of [[script.pathname, "--write"], [script.pathname]]) {
      const result = spawnSync(process.execPath, args, {
        encoding: "utf8",
        env: { ...process.env, QUOTE_NORMALIZER_ROOT: quotesRoot },
      });
      assert.equal(result.status, 0, result.stderr || result.stdout);
    }

    const normalized = await readFile(quotePath, "utf8");
    assert.match(normalized, /text: "First  line\\nsecond line"/);
  } finally {
    await rm(quotesRoot, { recursive: true, force: true });
  }
});
