# prototype-ui5

Agent skill for designing SAP Fiori screens by conversation: the agent builds runnable SAPUI5 mockups with synthetic data, compares structural variants, checks them in a browser against Fiori guidelines, and records the decisions in `DESIGN.md` for the build team.

Install by copying this folder into the agent's skills directory (for example `.claude/skills/prototype-ui5`).

Optional, recommended:

- UI5 MCP server: https://github.com/UI5/mcp-server
- Playwright or a browser tool, so the agent can verify the running app.

`template/` is a minimal SAPUI5 app (CDN bootstrap, no npm install) used when the workspace has no UI5 app: a routed list report and object page, plus a prototype bar to jump between screens and switch variants. It was verified in Chromium against SAPUI5 1.148.13: row navigation, breadcrumb back, the screen menu, variant switching, deep links to screens and variants, and narrow-viewport popin.

`fiori/` is an unmodified snapshot of SAP's Fiori design guidelines in Markdown (Apache-2.0, see `fiori/LICENSE` and `fiori/SOURCE.md`), bundled because the guidelines website refuses automated access. `fiori/INDEX.md` maps every topic to its file and line, and `fiori/PATHS.md` lists the site paths used to build browser links in citations. Refresh the snapshot, index and paths with `python scripts/refresh_fiori.py` (standard library only).

Example prompt: "Use prototype-ui5. Help me design the approval screen for purchase orders. Don't connect to SAP."

