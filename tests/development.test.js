import assert from "node:assert/strict";
import { join } from "node:path";
import test from "node:test";
import { dev } from "astro";
import { setupWriting, tagCount } from "./fixtures.js";

test("development counts drafts and omits unlisted posts from tag pages", async (t) => {
  const root = await setupWriting(t);
  const server = await dev({
    server: { host: "127.0.0.1", port: 0 },
    cacheDir: join(root, "dev-cache"),
    logLevel: "error",
  });
  t.after(() => server.stop());
  async function page(path) {
    const response = await fetch(`http://127.0.0.1:${server.address.port}/${path}/`);
    assert.equal(response.status, 200, path);
    return response.text();
  }

  const tag = await page("tags/shared-test");
  assert.match(tag, /href="\/writing\/2030\/01\/test-published\/"/);
  assert.match(tag, /href="\/writing\/test-draft\/"/);
  assert.doesNotMatch(tag, /test-unlisted/);
  const published = await page("writing/2030/01/test-published");
  assert.match(published, tagCount(2));
});
