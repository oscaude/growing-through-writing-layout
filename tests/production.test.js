import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { build } from "astro";

test("production excludes drafts from pages, links, tags and counts", async (t) => {
  const root = await mkdtemp(join(process.cwd(), "writing-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const content = join(root, "content");
  const outDir = join(root, "dist");
  await cp("sample", content, { recursive: true });
  for (const draft of [true, false]) {
    const id = draft ? "test-draft" : "test-published";
    await writeFile(join(content, "posts", id + ".md"), `---
title: ${id}
description: Test post
date: 2030-01-01
draft: ${draft}
tags: ${draft ? "[shared-test, draft-only]" : "[shared-test]"}
---
Test post
`);
  }

  process.env.CONTENT = content;
  await build({ outDir, cacheDir: join(root, "cache"), logLevel: "error" });

  assert.equal(existsSync(join(outDir, "writing/test-draft/index.html")), false);
  assert.equal(existsSync(join(outDir, "tags/draft-only/index.html")), false);
  const page = path => readFile(join(outDir, path, "index.html"), "utf8");
  for (const path of ["", "tags/shared-test"]) {
    const html = await page(path);
    assert.match(html, /test-published/);
    assert.doesNotMatch(html, /test-draft/);
  }
  const published = await page("writing/test-published");
  assert.doesNotMatch(published, /test-draft/);
  assert.match(published, /shared-test<\/a>(?:&nbsp;|\s)*\(1\)/);
});
