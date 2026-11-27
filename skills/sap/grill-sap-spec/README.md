# grill-sap-spec

Agent skill that interviews a key user or an SAP analyst until a product on SAP is **shaped**: a proposal that is rough (no screens yet), solved (configured, built and backend elements fit together, with a fallback and its trigger) and bounded (the appetite and the no-gos). The proposal sits on top of a `SPEC.md` the SAPUI5 build chain starts from, and a later session resumes from it when the answers come back.

Install by copying this folder into the agent's skills directory (for example `.claude/skills/grill-sap-spec`). It is user-invoked: start it with `/grill-sap-spec`.

- **Facts are the agent's, decisions are yours.** Before each round it looks up what a source can answer, and it asks you only what a source cannot: the standard apps for the step and release (SAP Fiori Apps Library), the release state of each API in both S/4HANA editions (SAP Business Accelerator Hub), and SAP's documentation (SAP Help Portal), through a bundled read-only script with no login. Every SAP claim in the spec carries its source, or the label *agent knowledge, unverified*.
- **Standard first.** Each need is classified as Standard (an app or configuration covers it), Build (a SAPUI5 app), Dependency (work for the backend, tagged by WRICEF type) or Out. A gap below clean core level A earns an ADR.
- **The data behind the screen.** What each persona must see to decide is mapped to the SAP object, field and OData service that delivers it, with the clean core level of every source a custom app would consume (`DATA.md`, read only when something is built). Field verification against `$metadata` stays an open item until the real contract is at hand.
- **Will it reach the outcome?** The proposal states the cause it acts on, the levers, and where the before and after values are measured, and says so when the target is not guaranteed.
- **Honest drafts.** What the session cannot settle becomes a typed open item (research, ask, prototype, task) that says what it would change in the proposal, and the spec opens with its status.
- **It adapts to who answers.** A key user gets process language; technical themes go to the analyst as open items instead of guesses.

It writes `SPEC.md`, `CONTEXT.md` and ADRs only after you approve the batch, and never commits. When a screen question is open, it hands off to `prototype-ui5` with the frame filled from the spec.

## What it needs

- Node.js 18 or later, for `scripts/sap-lookup.mjs` (no dependencies).
- Network access to `fioriappslibrary.hana.ondemand.com`, `api.sap.com` and `help.sap.com`.
- Optional: a repository set up by `ui5-repo-baseline`, whose `sap:discover` reads the customer system's service catalog and `$metadata` once a person configures credentials.

Example prompt: `/grill-sap-spec I want managers to approve purchase requisitions on their phones.`
