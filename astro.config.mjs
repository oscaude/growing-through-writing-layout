import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { satteri } from "@astrojs/markdown-satteri";
import { blocks, codeOptions, codeTheme, pictures, tableHeadings } from "./src/markdown.js";
import { fileTree } from "./src/tree.js";
import { folder } from "./src/folder.js";

export default defineConfig({
  // .mdx posts can use the <Figure> and <Table> components.
  integrations: [mdx()],
  // Phones get smaller copies of the pictures in posts.
  image: { layout: "constrained" },
  markdown: {
    processor: satteri({ features: { directive: true }, mdastPlugins: [blocks], hastPlugins: [tableHeadings, pictures] }),
    shikiConfig: { theme: codeTheme, transformers: [codeOptions, fileTree], langAlias: { tree: "text" } },
  },
  // The writing can live outside this folder, so the preview needs permission to read it.
  vite: { server: { fs: { allow: [".", folder] } } },
});
