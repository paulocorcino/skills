---
name: "ui5-ts-migration"
description: "Evaluates a SAPUI5 JavaScript repository for TypeScript readiness and plans or executes an incremental tracer-bullets JS-to-TS migration epic."
disable-model-invocation: true
---

# SAPUI5 JS → TypeScript Migration (Tracer Bullets)

Optional, on-demand migration workflow for SAPUI5 JavaScript repositories. Combines **expand–contract** (JS+TS coexistence → incremental migration → remove JS) with **tracer bullets** (narrow, verifiable vertical slices, each one domain and small enough for a single fresh context window) so `main` stays deployable after every PR.

**Precondition:** `npm run lint`, `npm run build`, and a headless test command (`npm test`, or a script such as `test:ci` when `npm test` opens a browser) exist and pass; below, `npm test` means that command. When any is missing, recommend running `/ui5-repo-baseline` first and stop.

## 1. Eligibility and inventory (before creating tickets or editing files)

Inspect the repository and summarize:

- Target UI5 runtime: `framework.name`/`framework.version` in `ui5.yaml` / `ui5-*.yaml`, or, without a `framework` block, the `fiori-tools-proxy` `ui5.version` (and its CDN URL for SAPUI5 vs OpenUI5); `sap.ui5.dependencies.minUI5Version` in `webapp/manifest.json`.
- `package.json`, `tsconfig.json`, and any existing ADRs (`docs/adr/`).
- Test path: how `npm test` serves `webapp/`. A runner that goes through `ui5 serve` / `fiori run` gets the transpile middleware; a custom runner that reads files straight from `webapp/` (its own HTTP server, a static file server) would load `.ts` untranspiled.
- Custom controls (`Control.extend`, `renderer`), which need `@ui5/ts-interface-generator` for their generated typings.
- `.js` source inventory under `webapp/` grouped by domain/role (utils/formatters, models/services, controllers, `Component.js`), excluding vendored libraries (`webapp/lib/`, `thirdparty/`, folders in `builder.componentPreload.excludes`) and mock data (`localService/`), plus obvious prefactoring opportunities ("make the change easy, then make the easy change").

Eligibility and runtime rules:

- **TypeScript is supported productively from UI5 `1.116`.** If the target runtime is `< 1.116`, report the blocker (e.g. requires upgrading to a runtime such as S/4HANA 2023 PCE / `SAP_UI 7.58` → SAPUI5 `1.120` LTS) and stop unless the user explicitly overrides.
- **Runtime-pinned types:** pin `@sapui5/types@~<runtime-major.minor>.x` (`@openui5/types` for OpenUI5) matching the target runtime, e.g. `@sapui5/types@~1.120.x` on S/4HANA 2023 PCE. Never use `latest`, which lets `tsc` accept APIs absent in production.
- **Transpile & deploy:** `ui5-tooling-transpile` emits standard JS during `npm run build`, so `fiori deploy` / `deploy-to-abap` publishes transparently to the ABAP repository; its middleware serves `.ts` as JS to `ui5 serve` / `fiori run`.

**Completion criterion:** every bullet above has a found/absent value in the summary, ending in one verdict: eligible, blocked (with the blocker), or eligible with conditions (e.g. "the test runner must move behind the transpile middleware").

## 2. Draft vertical slices and blocking edges

Design the migration as an **expand–contract** sequence of **tracer bullet** tickets, numbered `01`, `02`, … in dependency order, where each ticket:

- Delivers an independently verifiable outcome, stays within one domain, and fits in a single fresh context window.
- Declares its **blocking edges** (`Blocked by`) so work can proceed along the **frontier** (any ticket whose blockers are done; independent domain slices can run in parallel once the toolchain is live).
- Focuses on behavior, target scope, and checkable acceptance criteria rather than brittle code snippets that go stale.

Standard sequence:

1. **`01` Expand: TS toolchain, JS+TS coexistence, and first leaf module** _(Blocked by: None)_
    - Install pinned `typescript`, `@sapui5/types@~<major.minor>.x`, `ui5-tooling-transpile`, and `typescript-eslint` (plus `@ui5/ts-interface-generator` when step 1 found custom controls). Pin `typescript` to the newest version inside `npm view typescript-eslint peerDependencies.typescript`: the latest `typescript` can sit outside that range.
    - Keep Dependabot from proposing type definitions above the runtime: ignore minor and major updates of `@sapui5/types` / `@openui5/types` in `.github/dependabot.yml`.
    - Add `tsconfig.json` (`allowJs: true`, `checkJs: false` during transition) and `ui5-tooling-transpile` (task and middleware) in every `ui5*.yaml` that builds or serves the app.
    - Wire `tsc --noEmit` and `typescript-eslint` into `npm run lint`; route the test runner through the transpile middleware when step 1 found it reading `webapp/` directly.
    - Convert **1 small leaf module** (pure util/formatter) to `.ts` with a QUnit test (**seen red**).
    - Done when `npm run lint && npm test && npm run build` passes, `npm test` exercises the converted `.ts` module (a mutation in the `.ts` source turns it red), and the build emits deployable JS.
2. **`02` First vertical feature slice** _(Blocked by: 01)_
    - Convert **1 small end-to-end slice** (service/model + controller + test) to prove UI5 control/event typing, OData typing, and `ui5lint` in a real flow.
3. **`03`…`NN` Migrate: incremental domain slices (1 ticket / 1 small PR per slice)** _(Blocked by: 02, plus any shared-module ticket it depends on)_
    - Group remaining JS code into cohesive vertical slices (services/models → controllers → `Component.ts`), tightening types per slice without `@ts-ignore` / `@ts-nocheck`.
4. **Last ticket, Contract: strict mode and JS cleanup** _(Blocked by: every migrate ticket)_
    - Enable `strict: true`, remove `allowJs`, confirm 0 `.js` source files remain under `webapp/` outside vendored libraries and mock data, and verify `npm run lint && npm test && npm run build` passes cleanly.

**Completion criterion:** every `.js` file in the step 1 inventory is assigned to exactly one ticket, and every `Blocked by` names a ticket earlier in the numbering.

## 3. Review breakdown and confirm target (one round, iterate until approved)

Present the step 1 eligibility summary and the proposed ticket breakdown as a numbered list showing **Title**, **Blocked by**, **What it delivers**, and the files it converts for each ticket. Then ask the user (using your harness's interactive structured-question tool, e.g. `AskUserQuestion` / `ask_question`, with concrete options and `(Recommended)` first — or plain text if unavailable):

1. **Approach:** full migration with the breakdown below `(Recommended)` / types for the JavaScript only (JSDoc + `checkJs`, no `.ts` files: SAP's lighter path when switching languages is not wanted) / adjust the breakdown (merge, split, or reorder tickets).
2. **Deliverable:** publish GitHub epic + child issues (`gh issue create`) `(Recommended)` / write local ticket files (`docs/ts-migration/<NN>-<slug>.md`, one file per ticket) / publish + start ticket `01` now.
3. **Target UI5 minor/patch** _(ask only if step 1 could not infer it)_: e.g. `1.120.x` (S/4HANA 2023 PCE) or custom server version.

**Completion criterion:** iterate on the breakdown until the user approves before creating issues or modifying files.

## 4. Publish tickets (in dependency order) or execute

Publish **blockers first** so every ticket's `Blocked by` references real issue numbers or filenames:

- **GitHub epic + issues:** verify `gh auth status` succeeds, create the epic issue, then create child issues in dependency order linking the epic and blocking issues (use native blocking links if available, otherwise list them under `## Blocked by`). Report all created URLs.
- **Local ticket files:** write `docs/ts-migration/00-epic.md` (overview + checklist) and one file per ticket under `docs/ts-migration/<NN>-<slug>.md`.

Ticket template (both GitHub issues and local files):

```markdown
## Epic

<Epic reference or link>

## What to build

<End-to-end verifiable outcome this slice delivers>

## Files

- <Files this slice converts>

## Acceptance criteria

- [ ] <Checkable criterion>
- [ ] `npm run lint && npm test && npm run build` passes

## Blocked by

- <Blocking ticket reference(s), or "None (can start immediately)">
```

**Completion criterion:** every approved ticket exists as an issue or file, and every `Blocked by` resolves to one of them.

- **Execute a slice (only if confirmed in step 3):** implement only the requested frontier slice (starting with ticket `01`), validate `npm run lint && npm test && npm run build`, record the **seen red** mutation for any new/converted test, and leave the working tree uncommitted until asked.
