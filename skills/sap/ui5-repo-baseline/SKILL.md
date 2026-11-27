---
name: "ui5-repo-baseline"
description: "Applies a quality, security, governance, methodology documentation, and AI agent baseline to SAPUI5/Fiori/CAP repositories."
disable-model-invocation: true
---

# SAPUI5 / Fiori / CAP Repository Baseline

Principles (apply to every step):

- **Additive (merge-first):** read every existing file before touching it and merge while preserving what already works. When an existing file diverges significantly from the template, show the proposed diff and wait for confirmation.
- **Pinned versions:** resolve and pin exact versions (package semver, GitHub Actions commit SHA + tag comment, exact Docker image tag) in step 3.
- **Real gate (no loose `warn`):** every rule with 0 findings enters as `error` (`--max-warnings 0`). Existing legacy debt is isolated per file/ceiling in `docs/LINT-DEBT.md` so new code starts under the gate.
- **Staged-only formatting:** Prettier reaches existing code only through `lint-staged` on future commits. During this run, format only the files the baseline creates (`npx prettier --write <file>…`); app files you edit keep their current formatting, so the baseline diff shows only real changes.
- **Confirmation for GitHub:** remote configuration changes (Ruleset, Settings, labels) and `git commit`/`push` require explicit user approval.
- **Single source of truth for docs:** `docs/TESTING.md`, `docs/CODING.md`, `changelog.d/README.md`, and `docs/adr/` define the methodology; `AGENTS.md` points to them by trigger instead of repeating their content. Write generated docs in the repository's primary documentation language (default: English).

## 1. Diagnosis (before editing any file)

Inspect the repository and prepare a short summary:

- `ui5.yaml` / `ui5-*.yaml` (local, mock, qas, deploy): existence, `specVersion`, and the UI5 version, read from `framework.version` or, without a `framework` block, from the `fiori-tools-proxy` `ui5.version`.
- Fiori tools: `@sap/ux-ui5-tooling` in `package.json` or `fiori-tools-*` middlewares; backend hosts in `fiori-tools-proxy` `backend[].url`; `deploy*`/`undeploy` scripts and `ui5-deploy.yaml`.
- Vendored libraries: `webapp/lib/`, `webapp/thirdparty/`, or folders in `builder.componentPreload.excludes`, plus any existing script that tracks their versions.
- `test` script: headless, or opens a browser (`--open`, `fiori run`/`ui5 serve` with a test page).
- OData mocking: per manifest OData `dataSource`, whether its `localUri` metadata exists and whether `localService/<service>/data/` holds JSON; the mock mechanism in use (`sap-fe-mockserver` in a `ui5*.yaml`, classic `sap/ui/core/util/MockServer`, mock inside the app such as `?mock=true`, or none).
- Service status: the Business Accelerator Hub state of every OData dataSource (`hub` command in [`templates/discovery.md`](templates/discovery.md)), and whether SAP credentials for discovery are configured (`.env.sap`, environment, or a system saved in Fiori tools).
- `webapp/manifest.json`: `_version`, `sap.ui5.dependencies.minUI5Version`, and app type (`sap.fe.*` = Fiori elements; otherwise freestyle).
- Language: `tsconfig.json` or `webapp/**/*.ts` (TypeScript vs JavaScript).
- CAP: `@sap/cds` in `package.json`, `.cdsrc.json`, `srv/` and `db/` folders.
- Existing files: `.github/workflows/*`, `eslint.config.*` or `.eslintrc*`, `.jscpd.json`, `.husky/`, `.nvmrc`, `CODEOWNERS`, `AGENTS.md`, `CLAUDE.md`, `.mcp.json`, `opencode.json`.
- Existing tests and docs: `webapp/test/` (QUnit/OPA5), configured runner, `test/` (`cds.test`), `CHANGELOG.md`, `changelog.d/`, `docs/`, `docs/adr/`, and prototype design records (`DESIGN.md`, `HANDOFF.md`).
- Git remote (`git remote -v`) to identify `owner/repo` and repo layout (single-app vs monorepo under `app/*/` or workspaces).

**Completion criterion:** every bullet above has a found/absent value in the summary, and the summary names the matching rows of the mode table below.

## 2. Minimal questions (one round only)

Present the step 1 diagnosis (including everything already inferred), then ask only the open gaps: skip any checklist item already settled unambiguously by step 1, and add extra questions only for genuine repo-specific ambiguities uncovered in step 1 (e.g. monorepo scope or conflicting existing config). When your harness provides an interactive structured-question tool (e.g. `AskUserQuestion`, `ask_question`), use it to ask each open gap with concrete options and the diagnosis-backed choice first as `(Recommended)` (respecting any per-call question limit); otherwise, present the same options and recommendation in plain text.

Baseline input checklist (ask only if still open):

1. Owner(s) for `CODEOWNERS`: a GitHub user (`@user`) or team (`@org/team`). A bare organization (`@org`) is invalid there, so when the remote owner is an organization, ask for the team.
2. SAP host(s) allowed in the UI5 MCP (e.g. `s4dev.company.com`; empty = `localhost` only). When `fiori-tools-proxy` lists backends, offer those hosts as the recommended answer.
3. AI agent client(s) used by the team: `.mcp.json` (Claude Code / Cline / VS Code), `opencode.json`, or both.
4. Include Prettier + Commitlint? (default: yes).
5. Target backend (S/4HANA on-premise / Private Cloud / Public Cloud, CAP on BTP) and identifier naming language (EN or PT; default: whatever predominates in the codebase).
6. Existing testing or changelog convention from another repository to mirror? (if yes, read the indicated files and adapt the templates; the user's convention takes precedence).
7. Only when the existing `test` script opens a browser: make `npm test` headless and keep the interactive run as `test:open`? (default: yes; CI and agents need a `npm test` that ends on its own).
8. Only when the manifest declares OData `dataSources`: OData mock server? Options follow the mechanism found: none → add `sap-fe-mockserver` and populate data (recommended); classic MockServer → keep, or migrate to `sap-fe-mockserver`; mock inside the app → keep it as demo mode and add `sap-fe-mockserver` beside it (recommended); `sap-fe-mockserver` present → keep and fill the gaps.
9. Only when the manifest declares OData `dataSources`: where will SAP credentials for `sap:discover` come from? A system saved in SAP Fiori tools (adds `@sap-ux/store`), a `.env.sap` a person fills locally, or none for now (Hub checks only; recommended until someone has access).

**Completion criterion:** deliver the diagnosis + open questions and wait for the user's answers before step 3. Use defaults (remote owner, with a `# TODO: confirm owner (user or @org/team)` line in `CODEOWNERS`; `localhost` plus the `fiori-tools-proxy` backend hosts; both clients, headless `npm test` with `test:open`, the recommended mock server option, no discovery credentials, Prettier + Commitlint yes, predominant code language, this skill's templates) only when the user explicitly authorized autonomous execution, and list every assumption in the final report.

## 3. Resolve pinned versions

Run and record the actual versions before generating files (if the network is blocked, use the last known version and mark `# TODO: confirm version` in both the file and the final report):

```bash
for p in @ui5/cli @ui5/linter @sap/ux-ui5-tooling @sap-ux/create @sap-ux/ui5-middleware-fe-mockserver @sap-ux/store eslint @eslint/js eslint-plugin-security globals jscpd husky lint-staged prettier @commitlint/cli @commitlint/config-conventional ui5-test-runner playwright typescript-eslint @ui5/mcp-server @sap-ux/fiori-mcp-server @cap-js/mcp-server; do echo "$p $(npm view $p version) node:$(npm view $p engines.node)"; done
# Latest release tag; for annotated tags the peeled "^{}" line carries the commit SHA to pin
for a in actions/checkout actions/setup-node gitleaks/gitleaks; do
  t=$(git ls-remote --tags --refs https://github.com/$a | sed 's#.*refs/tags/##' | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -1)
  echo "$a $t $(git ls-remote https://github.com/$a "refs/tags/$t^{}" "refs/tags/$t" | sort -k2 -r | head -1 | cut -f1)"
done
```

In workflows, use `uses: actions/checkout@<SHA> # vX.Y.Z`. Check each package's `node:` engine against `.nvmrc`: when the latest major requires a newer Node, pin the newest version whose engine accepts the `.nvmrc` major and record the reason in the final report. Install devDependencies with `npm install --save-exact`, so `package.json` holds exact versions.

## Mode variations (consult according to diagnosis)

| Detected mode                                      | Required adjustments                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Legacy UI5 (`minUI5Version < 1.136`)**           | In `ui5lint.config.mjs`, ignore `webapp/manifest.json` and document in README which UI5 version removes the ignore; convert bootstrap attributes in `webapp/index.html` to kebab-case. |
| **TypeScript**                                     | Pin `@sapui5/types@~<server-major.minor>.x` matching the target UI5 runtime (never `latest`); add `typescript-eslint` to `devDependencies`; wrap `eslint.config.mjs` with `tseslint.config(...)` and `...tseslint.configs.recommended` for `webapp/**/*.ts`; include `tsc --noEmit` in the `lint` script.                                                                                   |
| **S/4HANA 2023 PCE (`SAP_UI 7.58` / UI5 `1.120`)** | Only when the user confirms this target backend: apply `minUI5Version: "1.120.0"`, `framework.version` matching server `1.120.x` patch, the Legacy UI5 row, and Clean Core A/B/C (Level A default for new code). An existing JS repo stays in JS (JS-eligible row); TypeScript is the default only for a repo with no app code yet (`@sapui5/types@~1.120.x`). |
| **JS eligible for TS (`UI5 >= 1.116`)**            | Keep the baseline PR in JS; the eligibility goes in the final report (step 8). |
| **CAP**                                            | Include `@cap-js/mcp-server` in MCP configs; include `srv db` in `lint:dup`; keep the `cds.test` (`@cap-js/sqlite` in-memory) layer in `docs/TESTING.md` and `AGENTS.md`; use `sourceType: "commonjs"` in ESLint's `srv/**/*.js` block if `srv/` uses CommonJS.                                                                                                                             |
| **Monorepo**                                       | Apply `lint`/`ui5lint`/`jscpd` per app with adjusted paths; use `working-directory` or a per-app matrix in `.github/workflows/ci.yml`.                                                                                                                                                                                                                                                      |
| **Pure freestyle (no annotations)**                | Optionally omit `@sap-ux/fiori-mcp-server` from MCP configs.                                                                                                                                                                                                                                                                                                                                |
| **Fiori tools (`@sap/ux-ui5-tooling`)**            | Without a `framework` block, UI5 reaches `ui5 serve`/`fiori run` only through `fiori-tools-proxy` from the CDN: keep `@sap/ux-ui5-tooling` (pinned exactly), and CI needs access to the CDN host in `ui5.url`. The proxy's backend is unreachable in CI, so unit tests use mocks only. Keep the `start*`, `deploy*`, and `undeploy` scripts and the existing `build` flags as they are; CI runs lint, test, and build only. Apply `specVersion` and lint ignores consistently to every `ui5-*.yaml`. Read the UI5 version for the Legacy/PCE rows from the proxy, and keep the comment that explains a pinned CDN version. |
| **Vendored libraries**                             | Add each vendored folder to the ESLint `ignores`, `.jscpd.json` `ignore`, `ui5lint.config.mjs` `ignores`, and `.prettierignore`. They sit outside `npm audit` and Dependabot: chain an existing version check (e.g. `check:libs`) into `lint`, and list each library with its version in the final report. |

## 4. Apply baseline files

Read each template file on demand:

- **Lint, complexity, duplication, hooks, and environment** (`.nvmrc`, `package.json`, `eslint.config.mjs`, `ui5lint.config.mjs`, `.jscpd.json`, `scripts/check-xml-size.mjs`, `.prettierrc.json`, `.prettierignore`, `.husky/`, `commitlint.config.mjs`, `.gitignore`): read [`templates/lint-hooks.md`](templates/lint-hooks.md).
- **CI, security, and governance** (`.github/workflows/ci.yml`, `security.yml`, `changelog.yml`, `.gitleaksignore`, `.github/dependabot.yml`, `.github/CODEOWNERS`, `.github/pull_request_template.md`): read [`templates/github.md`](templates/github.md).
- **Testing** (`docs/TESTING.md`, `docs/TESTING-TRAPS.md`, and QUnit/CAP test setup): read [`templates/TESTING.md`](templates/TESTING.md). Remove the CAP layer if CAP is absent. If the user pointed to an existing convention (question 6), adapt the template to it.
- **SAP service discovery** (`scripts/sap-discover.mjs`, `sap:discover`), when the manifest declares OData `dataSources`: read [`templates/discovery.md`](templates/discovery.md).
- **OData mock server and mock data** (`ui5-mock.yaml`, `start-mockserver`, `localService/<service>/data/`), per question 8: read [`templates/mockserver.md`](templates/mockserver.md).
- **Changelog & SemVer** (`changelog.d/README.md`, `scripts/changelog.mjs`): read [`templates/changelog.md`](templates/changelog.md). If the user pointed to an existing convention, follow it instead.
- **Clean Core, Clean Code, and ADRs** (`docs/CODING.md`, `docs/adr/0000-template.md`): read [`templates/CODING.md`](templates/CODING.md). Adjust Clean Core levels to the target backend (on S/4HANA Public Cloud, only Level A applies) and fill in the naming language.

**Completion criterion:** every file the applicable templates list exists or has been merged, or is set aside for the final report with the reason it was skipped.

## 5. Configure AI agents

Read [`templates/agents.md`](templates/agents.md) and apply it to:

- `.mcp.json` (if the team uses Claude Code / Cline / VS Code).
- `opencode.json` (only if the team uses opencode; merge only the `mcp` key).
- `AGENTS.md` (or merge missing sections into an existing `AGENTS.md`/`CLAUDE.md`).

## 6. Local validation and debt assessment

Run every check below before reporting completion:

```bash
npm install
npx playwright install chromium   # when npm test uses the Playwright driver
npx husky
npm run lint
npm test
npm run build
npm run audit:deps
```

Completion criteria:

- **Zero debt:** fix real lint/duplication/size errors until `npm run lint` passes clean (`--max-warnings 0`, `jscpd` with `threshold: 0`).
- **Legacy debt > 0:** when there are voluminous offenders (complexity, god files, `jscpd` clones, flow/style rules), read [`templates/lint-debt.md`](templates/lint-debt.md) to measure the debt, keep every 0-site rule at `error`, isolate offenders via `overrides` / ratchets (`jscpd` and `check-xml-size`), and generate `docs/LINT-DEBT.md` with the remediation plan. When the debt spans several stacks and needs automated ratchets beyond `jscpd` and `check-xml-size`, list that as a manual follow-up in the final report.
- `high`/`critical` audit vulnerabilities: try `npm update` or upgrading the package; for transitive tooling dependencies, use `overrides`, then prove the tooling still works by running `npm run build` with an empty UI5 framework cache (`UI5_DATA_DIR=.artifacts/ui5-data`). `package.json` holds no comments, so the override's reason goes into the final report. When a `high` finding reaches only devDependencies and npm reports no fix (no override clears it), keep the gate strict where it can be: `"audit:deps": "npm audit --omit=dev --audit-level=high && npm audit --audit-level=critical"`, list each advisory with the package that brings it in the final report, and leave the weekly Dependabot run to surface the fix.
- Validate every created/edited JSON and YAML file (e.g. `node -e "JSON.parse(require('fs').readFileSync('.mcp.json'))"`).
- **Example test (if created in step 4):** apply a mutation in production code, confirm **seen red**, revert the mutation, confirm green, and record the mutation for the report.
- **Changelog script (if created in step 4):** test `scripts/changelog.mjs` once with a temporary fragment in a scratch directory and clean up the scratch directory afterward.
- The working tree stays uncommitted (see principles). If the user asks to commit: create branch `chore/repo-baseline`, add `changelog.d/repo-baseline.added.md`, and commit with `chore: apply quality, security, methodology, and agent baseline`.

## 7. GitHub configuration (only with confirmation)

Read [`templates/github-ruleset.md`](templates/github-ruleset.md), present the checklist to the user, and offer to apply via `gh` **only if** they confirm and `gh auth status` succeeds. Remind the user that required status checks only appear for selection after running once on a PR.

## 8. Final report

Concise, in the user's language, covering every item:

- Detected mode (UI5 x.y, legacy/current, JS/TS, CAP yes/no, Fiori elements/freestyle, target backend).
- Created and merged files (flat list).
- Pinned versions and any items marked `TODO: confirm version`.
- Results of lint (ESLint, ui5lint, jscpd, XML size), tests, build, and audit (errors, isolated debt, vulnerabilities).
- Technical debt: summary of measured offenders and link to `docs/LINT-DEBT.md` (if generated).
- Tests: infrastructure found/created, example test, and the mutation used for **seen red**.
- Methodology docs created and adaptations made (target backend, naming language, user convention).
- Assumptions made without user input (if any).
- TypeScript eligibility: if JS on `UI5 >= 1.116`, note that the repo is eligible and can optionally run `/ui5-ts-migration` at any time to plan or execute a **tracer bullets** migration.
- Vendored libraries (name, version, how they are tracked) and scripts kept untouched (`start*`, `deploy*`).
- Service status: each OData service's Hub state (`DEPRECATED` with successor, not in the Hub), and whether the system catalog was checked.
- OData mocking: mechanism kept, added, or migrated; services mocked with JSON data, services left on generated data, services without metadata, and function imports left unmocked.
- Manual follow-ups: Ruleset, Settings, `no-changelog` label, local `gitleaks` installation, and any missing OPA5 journeys.
