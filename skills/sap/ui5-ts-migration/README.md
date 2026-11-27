# ui5-ts-migration

Agent skill that checks whether a SAPUI5 JavaScript repository can move to TypeScript and plans the move as an epic of small tickets. Each ticket is a vertical slice that keeps `main` deployable: first the toolchain and one leaf module, then one end-to-end slice, then one domain per ticket, and last strict mode and the removal of the JavaScript.

Install by copying this folder into the agent's skills directory (for example `.claude/skills/ui5-ts-migration`). It is user-invoked: start it with `/ui5-ts-migration`.

- **Eligibility first.** It reads the target UI5 runtime (from `framework` or from `fiori-tools-proxy`), stops below 1.116, pins `@sapui5/types` to the runtime, and checks whether the test runner goes through the transpile middleware.
- **Every file is planned.** Each JavaScript file under `webapp/` (outside vendored libraries and mock data) belongs to exactly one ticket, and each ticket names the tickets that block it.
- **You approve before anything is written.** It shows the plan and asks for the approach (full migration, or JSDoc types with `checkJs`) and the deliverable: GitHub issues, local ticket files in `docs/ts-migration/`, or the first ticket executed.

It expects lint, build, and a headless test command to exist; when they do not, it recommends running `ui5-repo-baseline` first.

Example prompt: `/ui5-ts-migration Assess this repository and plan the TypeScript migration.`
