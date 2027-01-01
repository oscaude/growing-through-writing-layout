// Ordering and tags. Nothing here touches astro:content, so the tests can load it with plain Node.
import type { Post } from "./content";

/** "Slow reading" becomes "slow-reading", for the address of a tag page. */
export const slug = (tag: string) =>
  tag.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-");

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
      page.name = name; // the spelling in the last post that uses the tag
      page.posts.push(post);
      pages.set(key, page);
    }
  }
  return pages;
}
