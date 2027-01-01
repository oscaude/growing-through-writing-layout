@AGENTS.md

Use the `astro-docs` MCP server in `.mcp.json` for Astro questions. If the Modern Web Guidance skill is unavailable, run these commands from the repository root, replacing the query and guide ID with the relevant topic and search result.

```sh
npx -y modern-web-guidance@1.0.5 search "responsive data table" --telemetry=false
npx -y modern-web-guidance@1.0.5 retrieve responsive-table --telemetry=false
```
