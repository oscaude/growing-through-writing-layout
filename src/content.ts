import { getCollection, getEntry, render, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"posts">;

/** Posts with a page, including unlisted posts. Drafts only get a page in development. */
export function visiblePosts() {
  return getCollection("posts", ({ data }) => import.meta.env.DEV || !data.draft);
}

/** Drafts first, then published posts, newest first within each group. */
export async function listedPosts() {
  const posts = (await visiblePosts()).filter(({ data }) => !data.unlisted);
  return posts.sort((a, b) => {
    if (a.data.draft !== b.data.draft) return a.data.draft ? -1 : 1;
    return b.data.date.valueOf() - a.data.date.valueOf();
  });
}

/** What site.yaml says. */
export async function site() {
  return (await getEntry("site", "site"))!.data;
}

/** One of the short texts, ready to put on a page. */
export async function text(name: "intro" | "about" | "bio") {
  const entry = await getEntry("texts", name);
  if (!entry) throw new Error(`${name}.md is missing from the writing folder.`);
  return (await render(entry)).Content;
}

/** Minutes to read, at about 230 words a minute. Code blocks, tables, HTML tags and link addresses don't count. */
export function minutes({ body = "" }: Post) {
  const text = body.replace(/^```.*?^```|^\|[^\n]*$|<[^>]+>|\]\([^)]*\)|&\w+;/gms, " ");
  const words = text.match(/[\p{L}\p{N}][\p{L}\p{N}’',.-]*/gu) ?? [];
  return Math.max(1, Math.round(words.length / 230));
}

/** "Slow reading" becomes "slow-reading", for the address of a tag page. */
export const slug = (tag: string) =>
  tag.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-");
