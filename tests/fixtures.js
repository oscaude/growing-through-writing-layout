import { cp, mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Each test file runs in its own Node process so Astro starts in the right mode.
export async function setupWriting(t) {
  const root = await mkdtemp(join(process.cwd(), "writing-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const content = join(root, "content");
  await cp("sample", content, { recursive: true });
  for (const id of ["test-published", "test-draft", "test-unlisted"]) {
    const draft = id === "test-draft";
    await writeFile(join(content, "posts", id + ".md"), `---
title: ${id}
description: Test post
date: 2030-01-01
draft: ${draft}
unlisted: ${id === "test-unlisted"}
tags: ${draft ? "[shared-test, draft-only]" : "[shared-test]"}
---
Test post
`);
  }

  process.env.CONTENT = content;
  return root;
}
