import type { Post } from "./content";

/** "Slow reading" becomes "slow-reading", for the address of a tag page. */
export const slug = (tag: string) =>
  tag.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-");

/** Drafts first, then published posts, newest first within each group. */
export function orderListedPosts(posts: Post[]) {
  return posts.filter(({ data }) => !data.unlisted).sort((a, b) => {
    if (a.data.draft !== b.data.draft) return a.data.draft ? -1 : 1;
    return b.data.date.valueOf() - a.data.date.valueOf();
  });
}

/** Count each listed post once per tag page. */
export function countTags(listed: Post[]) {
  const counts = new Map<string, number>();
  for (const post of listed) {
    for (const key of new Set(post.data.tags.map(slug))) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return counts;
}
