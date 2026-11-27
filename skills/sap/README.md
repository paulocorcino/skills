# SAP skills

Ask a coding agent for an SAP Fiori screen and you get something that looks like Fiori: a table, a few buttons, maybe a green "Approve". What you do not get is the work a Fiori designer does first:

- Who is the user, and what is the one task this screen serves?
- Which floorplan fits that task: a worklist, a list report, an object page?
- Where does the primary action go, and what happens when it fails?
- Which of these choices did the guidelines decide, and which did someone guess?

The agent also cannot read SAP's Fiori design guidelines: the website refuses automated access. So it guesses, and cites pages it never read.

Before any screen, there is a product to decide. Asked for "an approval app", an agent writes one, even when a standard SAP app already does the job, the service it needs is not released, or the delay it should fix has another cause.

The same gap shows up in the repository itself. An agent working on a SAPUI5 app needs a lint gate it cannot talk its way around, tests that run without a browser window, a backend it can call without the SAP system, and a trusted answer to "is this OData service still released?". Without those, it writes code nobody can check.

| Skill | Use it when | What you get |
|---|---|---|
| **[grill-sap-spec](./grill-sap-spec/SKILL.md)** | A team wants to build something on SAP and needs to decide what | A shaped product proposal on top of a `SPEC.md`: standard first, every need classified (Standard, Build, Dependency by WRICEF type, Out), the data each screen needs mapped to released sources, every SAP fact cited, and the open items that could change it |
| **[prototype-ui5](./prototype-ui5/SKILL.md)** | A team needs to design SAP Fiori screens before building them | A clickable SAPUI5 prototype with fake data, checked in a browser, and a `DESIGN.md` where every decision cites the guideline section it came from |
| **[ui5-repo-baseline](./ui5-repo-baseline/SKILL.md)** | A SAPUI5 / Fiori / CAP repo is about to get agent-written code | Strict linters, pinned CI, secret scanning, a headless `npm test`, an OData mock server with data, a service-discovery script, methodology docs and `AGENTS.md`, merged into what the repo already has |
| **[ui5-ts-migration](./ui5-ts-migration/SKILL.md)** | A JavaScript SAPUI5 app should move to TypeScript | An eligibility verdict and an epic of tracer-bullet tickets, with every JavaScript file assigned to one ticket and the blocking order explicit |

---

## grill-sap-spec: shape the product before the screens

The agent interviews the key user or the SAP analyst in rounds, and looks up every fact it can before asking.

- **Standard first.** It searches the SAP Fiori Apps Library for the standard apps of the step and release, the SAP Business Accelerator Hub for the release state of each API in both S/4HANA editions, and the SAP Help Portal, through a bundled read-only script with no login. A gap below clean core level A earns an ADR.
- **A shaped proposal.** Rough (no screens yet), solved (what is configured, built and provided by the backend, with a fallback and the finding that triggers it) and bounded (the appetite and the no-gos). You approve it or reshape it.
- **The data behind the screen.** What each persona must see is mapped to the SAP object, field and OData service, with the clean core level of every source a custom app would consume.
- **Will it reach the outcome?** The proposal names the cause it acts on and where the before and after values are measured.
- **Honest drafts, resumed later.** What the session cannot settle becomes a typed open item (research, ask, prototype, task); the next session applies the answers and reshapes the proposal.

It writes files only after you approve the batch and never commits. When a screen question is open, it hands off to `prototype-ui5`.

### What it needs

- Node.js 18 or later and network access to the three SAP catalogues.
- Optional: a repository set up by `ui5-repo-baseline`, whose `sap:discover` reads the customer system's catalog and `$metadata`.

---

## prototype-ui5: design Fiori screens by conversation

A prototype is throwaway code that answers a design question. The code is thrown away; the answers, written in `DESIGN.md`, are what the team keeps.

- **It asks before it builds.** The agent pins down the user role, the task and the decision the prototype must settle. It asks only the questions whose answer changes the design, and writes everything else down as an assumption.
- **Every decision has a source.** The skill ships SAP's Fiori design guidelines as Markdown (an unmodified Apache-2.0 snapshot) with an index of 113 topics. The agent reads the section it needs and cites it as `fiori/<file>:<line>`, plus a link you can open in your browser. A decision with no source says so.
- **It runs in a real browser.** The agent builds the screens with real SAPUI5 controls and fake data, then opens the app with Playwright and walks the flow: every navigation path, a deep link to each screen, a narrow screen, keyboard only, the empty and error states. What it could not check, it reports as not checked.
- **You click through it.** The prototype is a real flow (list, row, object page, back), with a floating bar to jump to any screen and to switch between design variants. Each screen and each variant has its own link.
- **Variants only when they answer a question.** By default the agent builds one design. It builds two or three only when a real design question is open, and they must differ in structure, not in color. When you pick one, it becomes the screen's only design.
- **Your approval is precise.** "Approved" accepts the design decisions. Each assumption stays an assumption until you answer it.
- **A handoff the team can build from.** Screens, navigation, fields, rules, error cases, acceptance scenarios and candidate OData entities, each marked confirmed, assumed or proposed. When the target is CAP or Fiori Elements, the agent reads SAP's current CAP and Fiori tools docs (their `llms.txt` indexes) for the annotation and service hypotheses.

It never connects to an SAP system and never uses credentials. The prototype is a reference for the build team, not a start for production code.

### What it needs

- Node.js (for `npx http-server`) or Python, to serve the prototype. The SAPUI5 runtime loads from SAP's CDN, so there is no `npm install`.
- Playwright or another browser tool, so the agent can check the running app. Without one, it asks you to check and says what it could not verify.
- Optional: the [UI5 MCP server](https://github.com/UI5/mcp-server) for live API lookups.

To refresh the bundled guidelines, run `python scripts/refresh_fiori.py` from the skill folder (standard library only).

---

## ui5-repo-baseline: a repo an agent can work in safely

The skill reads the repo first and merges into what is there: an existing CI workflow is completed, not duplicated; the team's own test runner is kept; `start*` and `deploy*` scripts, vendored libraries and demo modes stay as they are.

- **A gate, not a suggestion.** Every lint rule with zero findings enters as an error. Legacy debt is measured and isolated per file in `docs/LINT-DEBT.md`, so new code starts under the gate.
- **Pinned everything.** Exact package versions, GitHub Actions by commit SHA (the peeled commit for annotated tags), the newest tool versions whose Node engine matches `.nvmrc`.
- **Tests an agent can run.** `npm test` ends on its own; the interactive run moves to `test:open`. Every example test is seen failing under a named mutation before it counts.
- **A backend without the backend.** An OData mock server (`sap-fe-mockserver`) next to any existing mock, generated with SAP's tool and corrected where the tool gets an existing project wrong, then populated with fictitious data for the entity sets and function imports the app actually uses.
- **Trusted sources for services.** `scripts/sap-discover.mjs` checks each OData service in the SAP Business Accelerator Hub in both S/4HANA editions (state, deprecation date, successor) and, once a person configures credentials (environment, a git-ignored `.env.sap`, or a system saved in SAP Fiori tools), reads the system's service catalog and `$metadata`. It never reads business data.
- **Rules for the next agent.** `AGENTS.md` points to `TESTING.md`, `CODING.md` (Clean Core levels, the policy for deprecated APIs), the Fiori design guidelines, and any prototype `DESIGN.md`, and lists what needs approval: dependencies, CI, credentials, and anything that writes to an SAP system.

It asks one round of questions and waits for the answers, unless you authorize it to run on its defaults. It never commits, pushes, deploys, or changes GitHub settings without your approval.

### What it needs

- Node.js 22 or newer, npm and git, with access to the npm registry and GitHub.
- Optional: `gh` for the GitHub ruleset, `gitleaks` for local secret scans, SAP credentials for the system side of `sap-discover.mjs`.

---

## ui5-ts-migration: TypeScript in slices that keep main deployable

The migration is planned as expand–contract: JavaScript and TypeScript live side by side, the code moves one slice at a time, and JavaScript leaves only at the end.

- **Eligibility with evidence.** The target runtime comes from `ui5.yaml` or `fiori-tools-proxy`; below UI5 1.116 the skill stops. Type definitions are pinned to the runtime, and a test runner that would load `.ts` untranspiled is flagged before the first ticket.
- **Tracer-bullet tickets.** Ticket `01` installs the toolchain and converts one leaf module, proven by a test that turns red when the `.ts` source is mutated. Each later ticket converts one domain, and each names the tickets that block it.
- **Nothing left out.** Every JavaScript file under `webapp/` (outside vendored libraries and mock data) is assigned to exactly one ticket.
- **You decide the deliverable.** After you approve the plan: GitHub issues, local ticket files in `docs/ts-migration/`, or the first ticket executed. JSDoc types with `checkJs` is offered as the lighter path.

It expects lint, build and a headless test command; when they are missing, it recommends `ui5-repo-baseline` first.
