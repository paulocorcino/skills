# Template: `docs/CODING.md` and `docs/adr/0000-template.md`

Fill `<EN|PT>` with the identifier language from question 5 and adjust section 1 to the target backend (on S/4HANA Public Cloud, only Level A applies).

## `docs/CODING.md`

```markdown
# CODING.md: Clean Core and Clean Code

## 1. Clean Core (SAP)

Core principle: **decouple extensions from standard**. Target for all new code: **Level A**.

| Level | Definition                                                                 | Repository policy                   |
| ----- | -------------------------------------------------------------------------- | ----------------------------------- |
| A     | Released APIs and objects only, ABAP Cloud, key user, side-by-side on BTP  | Default. No extra approval needed.  |
| B     | Classic documented, stable APIs and technologies                           | Allowed with ADR.                   |
| C     | Unreleased internal SAP objects                                            | Exception: ADR + exit plan + owner. |
| D     | Standard modifications, direct writes to SAP tables, implicit enhancements | Prohibited.                         |

Practical rules for front-end and BTP:

- Consume only **released** OData services or custom services (RAP on ABAP Cloud, CAP) encapsulating access. Check every service with `npm run sap:discover -- hub <SERVICE>` before using it:
    - `ACTIVE` → Level A.
    - `DEPRECATED` → still released until decommissioned. Existing use stays, with an ADR naming the successor and the exit trigger ("migrate when `<successor>` is available on our release"); new code prefers the successor when `npm run sap:discover -- catalog` lists it on our system.
    - Not in the Hub → not a published released API (SAP-internal or custom): Level B or C, ADR required.
    - Read the line for the target backend's edition: the Hub lists Public Cloud APIs and on-premise / Private Cloud APIs (`OP_<service>_0001`) separately, and their state can differ. The system's catalog and `$metadata` decide what is installed on our system.
- For ABAP extensions, check object release state per release in SAP's Cloudification Repository (`github.com/SAP/abap-atc-cr-cv-s4hc`, `src/objectReleaseInfo_<release>.json`).
- **Never copy and modify a standard app.** Extend via adaptation projects, key user adaptation, or Fiori elements extension points (flexible programming model, building blocks, controller extensions).
- New business logic and integrations live **side-by-side** (CAP/BTP) or on-stack in ABAP Cloud, never in the front-end.
- URLs and systems come strictly from destinations and `manifest.json` `dataSources`; nothing hardcoded.
- Every exception to Level A requires an ADR in `docs/adr/` with: level, rationale, object/API used, upgrade risk, and exit trigger (e.g. "switch once SAP releases API X").
- UI5: **public API only**. No `_private` members, `sap.ui.getCore()`, deprecated APIs, or implicit globals. Enforced by `ui5lint` in CI.

## 2. App Architecture

- **Fiori elements first**; freestyle only when no floorplan fits, justified in the PR.
- **Thin controller**: controllers only translate UI events into calls. Business rules, formatting, and validation live in pure, testable modules (`webapp/model/`, `webapp/util/`; see `TESTING.md`).
- **Manifest-first**: declare models, routes, dataSources, and dependencies in `manifest.json`.
- Declarative binding in XML views before imperative control manipulation.
- Authorization belongs in the backend (CAP `@restrict`, RAP authorization). Hiding elements in the UI is convenience, not security.
- `i18n` for all user-facing text; accessibility (labels, `ariaLabelledBy`) and Fiori Design Guidelines.

## 3. Clean Code

Reference: SAP Clean JavaScript and Clean ABAP (`github.com/SAP/styleguides`).

- **Intention-revealing names**: `calculateAvailableBalance`, not `calc2`; booleans phrased as questions (`isEditable`, `hasPendingItems`). Naming language: `<EN|PT>`, applied consistently.
- **Small functions** with a single abstraction level and responsibility. At most 4 parameters; above that, accept an options object. The `sap.ui.define` factory is the one exception: its parameters mirror the dependency array, and a factory above 4 carries `// eslint-disable-next-line max-params -- AMD factory mirrors sap.ui.define dependencies`.
- **Early returns** (guard clauses) instead of nested `if` blocks.
- **No magic numbers or strings**: use named constants or enum objects (`OrderStatus.APPROVED`).
- **Handle errors explicitly**: empty `catch` blocks are forbidden. Surface errors to the user (`MessageBox` or message model) and log with `sap/base/Log`.
- **Comments explain why**, never what. Commented-out code does not enter the repository.
- **Avoid duplication**: extract a function on the third occurrence.
- **Boy Scout rule**: leave touched files slightly cleaner, without mixing broad refactors into feature PRs.
- Limits enforced by the CI gate (ESLint + `jscpd`): complexity ≤ 10 (`variant: "modified"`), nesting depth ≤ 3, parameters ≤ 4, file size ≤ 500 non-blank lines (JS/TS and XML views), no new duplication (`jscpd`).

## 4. Commits and PRs

- Conventional Commits; one topic per PR; small PRs (under ~400 changed lines when practical).
- Fragment in `changelog.d/` and releases versioned with [Semantic Versioning](https://semver.org/) (see `changelog.d/README.md`).
- Every new test records in the commit body the mutation that made it fail (**seen red**).
```

## `docs/adr/0000-template.md`

```markdown
# ADR-NNNN: <title>

- Status: proposed | accepted | superseded by ADR-XXXX
- Date: YYYY-MM-DD
- Clean Core level: A | B | C

## Context

## Decision

## Consequences (upgrade risk, owner)

## Exit trigger
```

If the project already uses another ADR folder or format, keep the existing structure and only add `Clean Core level` and the `Exit trigger` section.
