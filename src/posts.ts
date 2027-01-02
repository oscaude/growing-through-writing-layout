// Ordering and tags. Nothing here touches astro:content, so the tests can load it with plain Node.
import type { Post } from "./content";

/** "Slow reading" becomes "slow-reading", for the address of a tag page. Punctuation at either end is dropped. */
export const slug = (tag: string) =>
  tag.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");

// "Slow Reading" and "slow-reading" are one tag. "C++" and "C#" are two, although both have the address "c".
const spelling = (tag: string) => tag.toLowerCase().replace(/[\s-]+/g, "");

/** Listed posts only: drafts first, then published posts, newest first within each group. */
export function orderListedPosts(posts: Post[]) {
  return posts.filter(({ data }) => !data.unlisted).sort((a, b) => {
    if (a.data.draft !== b.data.draft) return a.data.draft ? -1 : 1;
    return b.data.date.valueOf() - a.data.date.valueOf();
  });
}

/** One entry for each tag page, by slug: the tag's name and the listed posts that use it, each once. */
export function tagPages(listed: Post[]) {
  const pages = new Map<string, { name: string; posts: Post[] }>();
  for (const post of listed) {
    for (const [key, name] of new Map(post.data.tags.map((tag) => [slug(tag), tag]))) {
      const page = pages.get(key) ?? { name, posts: [] };
      if (spelling(page.name) !== spelling(name)) {
        throw new Error(
          `The tags "${page.name}" (in ${page.posts.at(-1)?.id}) and "${name}" (in ${post.id}) would share the page ` +
            `/tags/${key}/. Spell them the same way, or rename one.`,
        );
      }
      page.name = name; // the spelling in the last post that uses the tag
      page.posts.push(post);
      pages.set(key, page);
    }
  }
  return pages;
}
