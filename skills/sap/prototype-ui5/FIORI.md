# Fiori guidelines research

`fiori/` holds a vendored snapshot of SAP's Fiori design guidelines in Markdown (source, upstream commit and fetch date in `fiori/SOURCE.md`; Apache-2.0). `fiori/INDEX.md` lists every topic with its file and start line; `fiori/PATHS.md` lists the website paths for citation links. The snapshot works offline; the guidelines website refuses automated access.

## Researching a decision

For each floorplan, component or interaction the design touches:

1. **Find the topics** in `fiori/INDEX.md`: the floorplan, every component on the screen, and the cross-cutting foundations the decision involves (action placement, message handling, states, keyboard, UX writing). Component ids ending in `-web-component` belong to UI5 Web Components, a different library; use the SAPUI5 entry.
2. **Read each section** from its start line to the next topic start (read with offset and limit, never a whole file). Take the "when to use / do not use" rules, the structure, the behaviour and the responsive rules.
3. **Confirm the implementation** in the SAPUI5 API reference and samples at https://ui5.sap.com for the target version: the control exists, the properties and events used, and no deprecation.
4. **Fill gaps** when a topic is absent from the snapshot: the SAPUI5 documentation in Markdown at https://github.com/SAP-docs/sapui5 (`docs/`), or the UI5 MCP server's `get_guidelines` when connected. Record in `DESIGN.md` that the topic is missing from the vendored guidelines.

Done when every decision in `DESIGN.md` cites the sections actually read, in the citation format below, or a documentation URL, and every decision without a source says so.

## Citations

The evidence is the snapshot section you read; the website links are shortcuts for the human reader, who opens them in a browser. Cite as:

`fiori/<file>:<line> — <topic>` · [v1-<minor>](https://www.sap.com/design-system/fiori-design-web/v1-<minor>/<path>) · [latest](https://www.sap.com/design-system/fiori-design-web/<path>)

- `<path>` comes from `fiori/PATHS.md`, the site paths the snapshot itself links to. A topic with no path there is cited by its snapshot section alone; invent no path.
- `<minor>` is the target SAPUI5 minor version (1.148.x → `v1-148`). With the target version unknown, give the `latest` link only. The site has no guideline edition for every release, so the versioned link may not exist; the `latest` link always resolves.
- A `-web-component` topic links to its SAPUI5 path without the suffix (`button-web-component` → `button`): the site deprecated the web-component pages in favour of the SAPUI5 ones.

These links are written, never fetched: the website returns 403 to agents and serves its content only to browsers. Inside the vendored files, treat a link as the name of a related topic and look that topic up in `INDEX.md`.

## Freshness

`fiori/SOURCE.md` records the guidelines version and the fetch date. Tell the user when the guidelines version is behind the target SAPUI5 minor version by more than ten releases, or when the fetch date is more than six months old, and suggest they refresh the snapshot with `python scripts/refresh_fiori.py`. The skill's files stay unchanged during a run.
