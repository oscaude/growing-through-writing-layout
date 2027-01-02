import assert from "node:assert/strict";
import test from "node:test";
import { orderListedPosts, slug, tagPages } from "../src/posts.ts";

// How many posts each tag page lists.
function countTags(listed) {
  return new Map([...tagPages(listed)].map(([key, { posts }]) => [key, posts.length]));
}

function post(id, date, options = {}) {
  return { id, data: { date: new Date(date), draft: false, unlisted: false, tags: [], ...options } };
}

test("two posts sharing a tag each contribute to its count", () => {
  const counts = countTags([
    post("one", "2026-01-01", { tags: ["writing", "reading"] }),
    post("two", "2026-02-01", { tags: ["writing"] }),
  ]);
  assert.deepEqual(Object.fromEntries(counts), { writing: 2, reading: 1 });
});

test("repeated tags count only once per post", () => {
  const counts = countTags([post("one", "2026-01-01", { tags: ["writing", "writing"] })]);
  assert.equal(counts.get("writing"), 1);
});

test("capitalisation and punctuation share the same tag page", () => {
  const counts = countTags([
    post("one", "2026-01-01", { tags: ["Slow Reading", "slow reading"] }),
    post("two", "2026-02-01", { tags: ["slow-reading"] }),
  ]);
  assert.deepEqual(Object.fromEntries(counts), { "slow-reading": 2 });
});

test("unlisted posts stay out of lists and tag counts", () => {
  const listed = orderListedPosts([
    post("public", "2026-01-01", { tags: ["writing"] }),
    post("hidden", "2026-02-01", { tags: ["writing", "private"], unlisted: true }),
  ]);
  assert.deepEqual(listed.map(p => p.id), ["public"]);
  assert.deepEqual(Object.fromEntries(countTags(listed)), { writing: 1 });
});

test("older drafts precede newer published posts", () => {
  const published = post("published", "2026-02-01");
  const draft = post("draft", "2026-01-01", { draft: true });
  assert.deepEqual(orderListedPosts([published, draft]), [draft, published]);
});

for (const draft of [true, false]) {
  test(`${draft ? "drafts" : "published posts"} appear newest first`, () => {
    const older = post("older", "2026-01-01", { draft });
    const newer = post("newer", "2026-02-01", { draft });
    assert.deepEqual(orderListedPosts([older, newer]), [newer, older]);
  });
}

test("punctuation at the ends of a tag stays out of its address", () => {
  assert.equal(slug("Reading!"), "reading");
  assert.equal(slug(" (slow) reading "), "slow-reading");
  assert.equal(slug("!!!"), "");
});

test("different tags that would share a page stop the build", () => {
  const posts = [post("one", "2026-01-01", { tags: ["C++"] }), post("two", "2026-02-01", { tags: ["C#"] })];
  assert.throws(() => tagPages(posts), /"C\+\+" \(in one\) and "C#" \(in two\) would share the page \/tags\/c\//);
});
