# Growing Through Writing: layout

The templates and styles of the blog, built with [Astro](https://astro.build). None of the real writing is in here. The `sample/` folder holds made-up posts to work on, and `sample/posts/formatting.mdx` shows everything a post can contain.

## Run it

You need [Node](https://nodejs.org) 22.23.4 or newer.

```sh
npm install      # once
npm test         # check post ordering, tag counts and a temporary production build
npm run test:visual  # compare screenshots of the samples with the ones in visual/snapshots/
npm run dev      # see the samples at http://localhost:4321, updating as you work
npm run build    # make the finished site in dist/
npm run preview  # look at the finished site
```

To use the real writing instead of the samples, say where it is:

```sh
CONTENT=../writing npm run dev
CONTENT=../writing npm run build
```

`dist/` is plain HTML, CSS and pictures, so any web host can serve it. It has to sit at the top of a domain.

Nothing is published from here. The writing repository fetches the `main` branch of this one each time it publishes.

## Preview a draft

Keep the file where it is in `posts/` and add `draft: true` between the `---` lines alongside the title, description and date. Run `CONTENT=../writing npm run dev` to see it labelled **Draft** locally.

The production build skips draft pages, list entries, tags used only by drafts and links in previous/next navigation. Remove `draft: true` or set it to `false` to publish on the next build.

With `unlisted: true`, a post stays off lists but anyone with the link can read it. If both settings are true, the link works only in development.

## Visual tests

`npm run test:visual` builds the samples, opens the home page, a tag page, a post and `/writing/formatting/` at a narrow and a wide width, and compares each with a picture in `visual/snapshots/`. The formatting page is compared one section at a time. When something differs, `test-results/` holds the expected picture, the actual one and the difference.

Type is drawn slightly differently on every operating system, so the pictures are only right for the [Playwright container](https://playwright.dev/docs/docker) on Linux. The **Test** workflow on GitHub runs them there. To run them the same way on your own computer:

```sh
docker run --rm --ipc=host -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.63.0-noble \
  sh -c "npm ci && npm run test:visual"
```

After a change that is meant to alter how a page looks, make new pictures by adding `-- --update-snapshots` to that command, or run the **Test** workflow by hand with "update-snapshots" ticked and download `visual-snapshots` from the run. Look at each changed picture before committing it. The container's version has to match `@playwright/test` in `package.json`, so change both together and make new pictures afterwards.

## What the two folders agree on

The layout expects a writing folder to contain:

- `site.yaml`, with `author`, `description` and, if wanted, `email`
- `intro.md`, `about.md` and `bio.md`
- `posts/`, with one `.md` or `.mdx` file for each post, directly inside it or in folders of any depth

A post's address follows its place in `posts/`. `posts/hello.md` is read at `/writing/hello/` and `posts/2027/01/hello.md` at `/writing/2027/01/hello/`. The folders are only for keeping things in order: the date shown on a post still comes from its `date`, and moving a file changes its address, so links to the old one stop working.

Posts rely on the settings in `src/content.config.ts`, the `<Figure>` and `<Table>` components, the `note`, `pair` and `large` classes, and the code options, tabs, admonitions and steps in `src/markdown.js`. Renaming or removing any of these breaks posts that already use them. Adding new ones is safe.

## Where things are

| To change | Edit |
| --- | --- |
| Menu, footer and blog name | `src/layouts/Page.astro` |
| Home page | `src/pages/index.astro` |
| Layout of a post | `src/pages/writing/[...id].astro` |
| Tag pages | `src/pages/tags/[tag].astro` |
| Type, colour and spacing | `src/styles/global.css` |
| Code colours and options, kinds of admonition, steps | `src/markdown.js` |
| Folder diagrams | `src/tree.js` |
| Reading speed | `src/content.ts` |
| Order of posts, tag pages and their addresses | `src/posts.ts` |
| What the top of a post can contain | `src/content.config.ts` |

## Someday, maybe

- Refine the visual regression testing workflow.
- Consolidate the automated tests.
- Add checks of test quality for tests written with an LLM, such as readability for humans and MC/DC coverage.
- What about post series?
- More stuff inspired by https://simonwillison.net/ - like smaller things or other types of content like links and quotes
- Find broken links in public posts
- ???

## Updating Astro

`npx @astrojs/upgrade` updates Astro and its add-ons together. Read the upgrade guide it links to when the first number of the version changes.

## Claude Code and Codex

Start either client in the repository root. Both use [AGENTS.md](AGENTS.md) for project guidance. Claude Code imports it through `CLAUDE.md`.

The [Astro Docs MCP server](https://docs.astro.build/en/guides/build-with-ai/) is configured in `.mcp.json` for Claude Code and `.codex/config.toml` for Codex. Review the project trust prompt and approve `astro-docs` when prompted. Check the configuration with `claude mcp get astro-docs` or `codex mcp get astro-docs`. To verify connectivity, ask the client to search Astro Docs for content collections using that server. It needs HTTPS access to `mcp.docs.astro.build`.

Run `npm ci` from the repository root to install [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) as a development dependency. Codex discovers the skill under `.agents/skills/` and Claude Code under `.claude/skills/`. Both follow the examples in [AGENTS.md](AGENTS.md#modern-web-guidance) and use the same local package. The project disables guidance telemetry in `.mwgrc`.

These tools are optional for building the site.
