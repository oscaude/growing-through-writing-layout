# Growing Through Writing

- Use the Astro Docs MCP server (`astro-docs`) for framework decisions, including content collections, MDX and image handling. Check advice against the Astro version in the lockfile.
- Consult Modern Web Guidance for HTML, CSS, accessibility, performance and client-side JavaScript. Check browser support and provide fallbacks for newer features.
- Prefer semantic HTML, native CSS and progressive enhancement. Keep client-side JavaScript small and preserve readability across screen sizes.
- Use the bundled samples by default. Preserve the external writing folder contract described in README.md, including frontmatter, components and Markdown extensions.
- Run `npm run build` after changes. For layout or styling changes, run `npm run dev` and check `/writing/formatting/` at narrow and wide widths, especially tables, images and code blocks.
- `npm run test:visual` compares screenshots of the samples with `visual/snapshots/`. The pictures only match in the Playwright container described in README.md. Update them only for an intended change in appearance, and look at each changed picture first.

## Modern Web Guidance

Run `npm ci` if the development dependencies are missing. From the repository root, search for a focused topic, then retrieve the relevant guide by its returned ID. For example,

```sh
npm run guidance -- search "responsive data table"
npm run guidance -- retrieve responsive-table
```

Use the repository's locked version and check browser support before applying a recommendation.
