import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { folder } from "./folder.js";

// What goes between the --- lines at the top of each post.
// A missing title or a mistyped date stops the build and says which post it is in.
const posts = defineCollection({
  loader: glob({ base: `${folder}/posts`, pattern: "*.{md,mdx}" }),
  schema: z.strictObject({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    contents: z.boolean().default(false), // show a table of contents
    draft: z.boolean().default(false), // preview only in the development server
    unlisted: z.boolean().default(false), // keep the page, but leave it out of every list
  }),
});

// The short texts that are not posts: intro.md, about.md and bio.md.
const texts = defineCollection({
  loader: glob({ base: folder, pattern: "{intro,about,bio}.md" }),
});

// site.yaml
const site = defineCollection({
  loader: glob({ base: folder, pattern: "site.yaml" }),
  schema: z.strictObject({
    author: z.string(),
    description: z.string(),
    email: z.email().optional(),
  }),
});

export const collections = { posts, texts, site };
