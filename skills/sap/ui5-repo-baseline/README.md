# ui5-repo-baseline

Agent skill that brings a SAPUI5 / Fiori / CAP repository to a quality, security, governance, and agent baseline: strict linters, CI with pinned actions, secret scanning, Dependabot, hooks, a headless `npm test`, methodology docs (`TESTING.md`, `CODING.md`, `changelog.d/`), `AGENTS.md`, and MCP configs. It merges into what the repo already has instead of replacing it.

Install by copying this folder into the agent's skills directory (for example `.claude/skills/ui5-repo-baseline`). It is user-invoked: start it with `/ui5-repo-baseline`.

The skill diagnoses the repo, asks one round of questions (or uses its defaults when you authorize it to run alone), then applies the templates in `templates/`:

- `lint-hooks.md`, `github.md`, `github-ruleset.md`: linters, hooks, CI, security, and GitHub settings.
- `TESTING.md`: test methodology and a headless runner (`ui5-test-runner` with Playwright, or the repo's own runner).
- `CODING.md`, `changelog.md`, `agents.md`: Clean Core and Clean Code rules, changelog fragments, `AGENTS.md` and MCP configs.
- `mockserver.md`: an OData mock server (`sap-fe-mockserver`) beside any existing mock, with fictitious data for the entity sets and function imports the app uses.
- `discovery.md` and `sap-discover.mjs`: a read-only script that checks services against the SAP Business Accelerator Hub (state, deprecation, successor) and, with credentials a person configures, reads the target system's service catalog and `$metadata`.
- `lint-debt.md`: measures legacy lint debt and isolates it, so new code starts under the gate.

It handles UI5 tooling and Fiori tools projects (UI5 from the CDN through `fiori-tools-proxy`), legacy runtimes below 1.136, vendored libraries, CAP, monorepos, and TypeScript. It never commits, pushes, deploys, or changes GitHub settings without your approval.

What it needs: Node.js 22 or newer, npm, git, and network access to the npm registry and GitHub. Optional: `gh` for GitHub settings, `gitleaks` for local secret scans, SAP system credentials for `sap-discover.mjs`.

Example prompt: `/ui5-repo-baseline Apply the baseline to this repository.`
