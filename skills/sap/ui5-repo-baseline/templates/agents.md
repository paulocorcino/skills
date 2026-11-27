# Templates: AI Agent Configuration

Replace `<version>` with the pinned versions from step 3, `<sap-hosts>` with the hosts from question 2, and `<commit>` in `AGENTS.md` with the current commit of `SAP/ai-skills-library` (`git ls-remote https://github.com/SAP/ai-skills-library HEAD | cut -f1`); confirm the resulting URL answers HTTP 200. Keep credentials out of `env`/`environment`.

## `.mcp.json` (Claude Code, Cline, VS Code, etc.)

```json
{
    "mcpServers": {
        "ui5": {
            "type": "stdio",
            "command": "npx",
            "args": ["-y", "@ui5/mcp-server@<version>"],
            "env": { "UI5_MCP_SERVER_ALLOWED_DOMAINS": "localhost,<sap-hosts>" }
        },
        "fiori": {
            "type": "stdio",
            "timeout": 600,
            "command": "npx",
            "args": ["--yes", "@sap-ux/fiori-mcp-server@<version>", "fiori-mcp"]
        },
        "cds": {
            "type": "stdio",
            "command": "npx",
            "args": ["-y", "@cap-js/mcp-server@<version>"]
        }
    }
}
```

- Include `cds` only when CAP was detected.
- In a 100% freestyle app without annotations, `fiori` may be omitted.

## `opencode.json` (only if the team uses opencode)

```json
{
    "$schema": "https://opencode.ai/config.json",
    "mcp": {
        "ui5": {
            "type": "local",
            "command": ["npx", "-y", "@ui5/mcp-server@<version>"],
            "environment": { "UI5_MCP_SERVER_ALLOWED_DOMAINS": "localhost,<sap-hosts>" },
            "enabled": true
        },
        "fiori": {
            "type": "local",
            "command": ["npx", "--yes", "@sap-ux/fiori-mcp-server@<version>", "fiori-mcp"],
            "enabled": true
        }
    }
}
```

Include `cds` if CAP is present. If `opencode.json` already exists, merge only the `mcp` key (adjust to the current opencode schema if validation reports differences).

## `AGENTS.md`

Fill only what is not a trivial single-file lookup (minimum UI5 version lives in `webapp/manifest.json`; Node version lives in `.nvmrc`). If `AGENTS.md` or `CLAUDE.md` already exists, merge missing sections.

```markdown
# Instructions for AI Agents

## Project Target

- App: <name> — <Fiori elements | freestyle>
- Backend: <CAP | S/4 OData (RAP/SEGW)> — <on-premise | Private Cloud | Public Cloud>

## Methodology Docs (read by trigger)

- When choosing an API, OData service, extension point, or structuring code → read `docs/CODING.md` (Clean Core Level A; exceptions require an ADR in `docs/adr/`).
- When creating or modifying tests → read `docs/TESTING.md` (definition of done and **seen red**); before touching an area with known traps, read `docs/TESTING-TRAPS.md`.
- When preparing a user-visible PR → read `changelog.d/README.md`.
- When choosing a floorplan, control, action placement, message pattern, or UI text → read the SAP Fiori design guidelines at `https://raw.githubusercontent.com/SAP/ai-skills-library/<commit>/skills/sap-fiori-guidelines/SKILL.md`: its reference table names the one file under `references/` for the topic. Fetch that file raw and read only the section whose heading matches the topic (some files exceed 270 KB). The sap.com guideline site refuses automated access.
- When implementing a screen designed in a prototype → read the accepted decisions in `<path>/DESIGN.md` (and `HANDOFF.md`) first; entries marked assumed or hypothesis stay open questions for the team. _(include only if step 1 found them)_

## MCP Tools & Official Docs

- Query the **ui5** MCP before using any UI5 control, module, or API.
- Use the **fiori** MCP to create or update Fiori elements pages, annotations, and manifest. _(omit in pure freestyle)_
- When choosing or changing an OData service → check it with `npm run sap:discover -- hub <SERVICE>` (Hub state, deprecation, successor) and, once a human has configured SAP credentials, `catalog <text>` / `metadata <dataSource>` against the target system. The contract is the `$metadata` under `webapp/localService/`: use only entity sets, properties, and function imports it declares. _(include when the manifest declares OData dataSources)_
- Use the **cds** MCP to inspect the actual CDS model before changing services or annotations. _(include only if CAP is present)_
- When checking official CAP/CDS guides, syntax, or runtime behavior not answered by the **cds** MCP → fetch `https://cap.cloud.sap/docs/llms.txt` as an index to locate the exact doc page. _(include only if CAP is present)_

## Before Completing a Task

- For every new behavior or fixed bug, verify the test with **seen red** and record in the commit body: `red: <file> <mutation> fails <test>`.
- Add a fragment under `changelog.d/` for any user-visible change.
- Run `npm run lint && npm test && npm run build` and fix every error before reporting done.

## Changes Requiring Explicit Approval

Propose the diff in chat and wait for approval before:

- Editing `.github/`, `.gitleaksignore`, `package.json`, `package-lock.json`, `ui5*.yaml`, `mta.yaml`, `.mcp.json`, `opencode.json`, `docs/CODING.md`, `docs/TESTING.md`, or this file.
- Adding new dependencies.
- Running anything that writes to an SAP system: `npm run deploy`, `undeploy`, `deploy-test`, `fiori deploy`/`fiori undeploy`, or transport commands. _(list the repo's actual `deploy*` scripts)_
- Pushing directly to `main` or using `--no-verify`.
- Reading, creating, or editing `.env`, `default-env.json`, or any credential file (ask the human to configure it locally).
```
