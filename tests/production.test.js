import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { build } from "astro";
import { setupWriting } from "./fixtures.js";

test("production excludes drafts and omits unlisted posts from tag pages", async (t) => {
  const root = await setupWriting(t);
  const outDir = join(root, "dist");
  await build({ outDir, cacheDir: join(root, "cache"), logLevel: "error" });

  assert.equal(existsSync(join(outDir, "writing/test-unlisted/index.html")), true);
  assert.equal(existsSync(join(outDir, "writing/test-draft/index.html")), false);
  assert.equal(existsSync(join(outDir, "tags/draft-only/index.html")), false);
  const page = path => readFile(join(outDir, path, "index.html"), "utf8");
  for (const path of ["", "tags/shared-test"]) {
    const html = await page(path);
    assert.match(html, /test-published/);
    assert.doesNotMatch(html, /test-draft|test-unlisted/);
  }
  const published = await page("writing/test-published");
  assert.doesNotMatch(published, /test-draft/);
  assert.match(published, /shared-test<\/a>(?:&nbsp;|\s)*\(1\)/);
});
