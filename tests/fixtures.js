import { cp, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

// One post sits in folders, as posts/2030/01/test-published.md, and the others directly in posts/.
const posts = [
  { id: "2030/01/test-published", tags: "[shared-test]" },
  { id: "test-draft", draft: true, tags: "[shared-test, draft-only]" },
  { id: "test-unlisted", unlisted: true, tags: "[shared-test]" },
];

/** Matches the shared-test tag on a post page when it shows this count. */
export const tagCount = (count) => new RegExp(String.raw`shared-test</a>(?:&nbsp;|\s)*\(${count}\)`);

// Each test file runs in its own Node process so Astro starts in the right mode.
export async function setupWriting(t) {
  const root = await mkdtemp(join(process.cwd(), "writing-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const content = join(root, "content");
  await cp("sample", content, { recursive: true });
  for (const { id, draft = false, unlisted = false, tags } of posts) {
    const file = join(content, "posts", id + ".md");
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, `---
title: ${id}
description: Test post
date: 2030-01-01
draft: ${draft}
unlisted: ${unlisted}
tags: ${tags}
---
Test post
`);
  }

  process.env.CONTENT = content;
  return root;
}
