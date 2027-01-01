# Growing Through Writing

- Use the Astro Docs MCP server (`astro-docs`) for framework decisions, including content collections, MDX and image handling. Check advice against the Astro version in the lockfile.
- Consult Modern Web Guidance for HTML, CSS, accessibility, performance and client-side JavaScript. Check browser support and provide fallbacks for newer features.
- Prefer semantic HTML, native CSS and progressive enhancement. Keep client-side JavaScript small and preserve readability across screen sizes.
- Use the bundled samples by default. Preserve the external writing folder contract described in README.md, including frontmatter, components and Markdown extensions.
- Run `npm run build` after changes. For layout or styling changes, run `npm run dev` and check `/writing/formatting/` at narrow and wide widths, especially tables, images and code blocks.
