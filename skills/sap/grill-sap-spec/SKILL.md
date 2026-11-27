---
name: grill-sap-spec
description: "Interviews a key user or SAP analyst until an SAP product proposal is shaped: fit-to-standard, delivery boundary, cited sources, typed open items, and a SPEC.md the SAPUI5 build chain starts from and later sessions resume."
disable-model-invocation: true
---

# Grill SAP spec

Interview the user relentlessly about the product they want on SAP until it is **shaped**: a proposal the user approves, written at the top of a **SPEC.md** that a different team could take forward without inventing product behaviour. Along the way, keep the project's language in `CONTEXT.md` and the hard decisions in ADRs. `SPEC.md` is the single record of the effort: the proposal, its decisions, its open items, and what is still fog. A later session resumes from it.

**Facts are yours; decisions are the user's.** Never ask for something a lookup, the repository, or the supplied material answers; never settle a product decision on the user's behalf. Every SAP claim in the record carries its source, or the label *agent knowledge, unverified*. Sources and how to query them: [SOURCES.md](SOURCES.md).

Converse in the user's language. Write the artifacts in that language too unless the user asks otherwise; SAP object names, services and apps keep their official English names. A developer drives every effort and owns every need and open item: record who *answers* an item when the material names them, and never ask who owns it.

## The delivery boundary

This skill feeds a build chain that delivers **SAPUI5 apps**: prototype (`prototype-ui5`), repository baseline (`ui5-repo-baseline`), TypeScript migration (`ui5-ts-migration`). The chain builds UI5 apps for the Fiori launchpad, their tests and CI, consuming OData services that already exist or are mocked from a `$metadata` contract. It does not build backend objects, and its tooling covers online launchpad apps: a Build need beyond that (offline use, an app hosted outside the launchpad, a native or MDK mobile app) says so in the spec and is a rabbit hole until a proof shows the chain can carry it. Classify every **need** the interview surfaces into exactly one class:

| Class | Meaning | What the spec records |
|---|---|---|
| **Standard** | A standard app, configuration or key-user extensibility covers it | The app ID or configuration, and the source |
| **Build** | UI5 app work inside the chain | The screens, rules and acceptance scenarios |
| **Dependency** | Work outside the chain: a new or changed OData service, CDS view, RAP business object, BAdI, workflow configuration, role or catalog, BTP service, integration | The contract the UI needs (entities, fields, actions) as a hypothesis the UI is mocked against |
| **Out** | Out of scope | One line of negative scope, so the next session does not reopen it |

Tag each Dependency with its **WRICEF** type, the vocabulary SAP teams estimate and assign work by: Workflow, Report, Interface, Conversion, Enhancement (a BAdI, custom logic, a new or extended service), Form; configuration that needs no development is tagged *Config*. A Build need that needs a service with no released or existing service behind it is two needs: the Build, and a Dependency for the service. A need whose class waits on an open item says so (*Standard if item 3 confirms, else Build*).

## Open items and fog

What the session cannot settle becomes an **open item** in `SPEC.md`, typed by what resolves it, with the needs and decisions it blocks:

- **Research**: a fact a source can show. Resolve it yourself in this session ([SOURCES.md](SOURCES.md)). It stays open only after the lookups ran, carrying what was searched and found, and then becomes an *ask*.
- **Ask**: an answer only a person outside the session has (the SAP analyst, another business area). Name who answers when the material says.
- **Prototype**: a question about how a screen should look or behave, settled by users reacting to something concrete. When the screen does not exist yet, resolve it with `prototype-ui5`, its frame filled from the spec; when a standard app already shows it, putting that app in front of the users is a *task* instead.
- **Task**: work that must happen before a decision can be made: trying the standard app in a sandbox, fetching a service `$metadata` with `sap:discover`, activating a configuration in a test client. The item states the work and the fact it will produce.

Write an item when its question is sharp, even if nobody can answer it yet. What you can tell is coming but cannot phrase sharply yet is **fog**: write it under *Not yet specified*, loosely, and turn it into items when an answer clears it. Fog is in scope; what lies beyond the proposal's bounds is *Out*.

## The shaped proposal

A proposal is **shaped** when it is, at once:

- **Rough**: it names the solution's elements and how the user works with them, and leaves screens, fields and layouts to `prototype-ui5` and the build.
- **Solved**: the elements are chosen and fit together end to end: what is configured (Standard), what is built (Build), what the backend must provide (Dependency), and the fallback with the finding that would trigger it. Every piece of information a persona needs reaches the screen through a named source, and the **outcome hypothesis** holds: the cause of the problem the proposal acts on, the levers that move the measure to the target, and where the before and after values are measured.
- **Bounded**: the **appetite** (how much the business is willing to invest in this problem) and the **no-gos** (the Out needs) fix its edges.

Its **rabbit holes** are the unknowns that could break it: the standard app failing a rule, a service that does not exist, a configuration the release lacks. Patch each one in the interview with a decision, or leave it as an open item that says what it would change in the proposal. A proposal conditional on its rabbit holes is still a proposal: write it from the first draft on, recommend it, and let the user approve or reshape it. Recommending is yours; approving is the user's.

`SPEC.md` opens with its **status**: *ready* when the user approved the proposal and no open item is a rabbit hole, otherwise *draft*, with the rabbit holes still open.

## Steps

1. **Ground.** Read what exists before asking: `SPEC.md`, `CONTEXT.md`, `docs/adr/`, `DESIGN.md`, `AGENTS.md` / `CLAUDE.md`, and in an existing UI5 repo the `manifest.json` data sources and the UI5 version in `ui5*.yaml`, plus any material the user supplies. When `SPEC.md` already exists, this is a **resumption**: go to step 6. Otherwise ask the opening question: who is answering, a **key user** (business process owner), an **SAP analyst or consultant**, or both. With a key user, ask in process language, translate into SAP terms yourself in the ledger, and turn technical themes the key user cannot answer into *ask* items for the analyst instead of guessing. **Done when** the known facts are listed with their sources, the profile is set, and the outcome is drafted in one sentence for the user to correct.
2. **Grill in rounds.** Map the themes below as a **design tree**: each decision branches into the decisions that depend on it. The **frontier** is every open decision whose prerequisites are settled. Before each round, run the **evidence pass**: run the lookups for every frontier question a source could settle ([SOURCES.md](SOURCES.md)); a settled fact leaves the round and is announced as established with its source. Run lookups in a sub-agent where available, and hold back only the questions that depend on a lookup still running. When the user names a process or business object, read [DOMAINS.md](DOMAINS.md) for its objects, organizational units and usual questions. Ask the whole remaining frontier in one round, ordered by effect on scope, then wait:

    ```
    ❓ **Q1 - <short title>**: <what is unknown and why it matters; the options and their concrete trade-off; a concrete scenario when the wording is ambiguous>
    🔎 <evidence: the lookup run and what it showed, or "searched <where>, nothing found">
    ➡️ <recommended answer, or "No recommendation: <why the evidence is split>">
    ```

    Word each question so "yes" accepts the recommendation; a bare "yes" accepts only the question it answers. After each round, show the **ledger**'s new entries so the user can correct them while fresh:

    - **Terms**: the user's word, its meaning, the SAP object and technical name, the source.
    - **Needs**: each need with its class.
    - **Open items**: each with its type and what it blocks.
    - **Proposal**: the shaped proposal as it stands, once fit-to-standard has given it elements; say what this round changed in it.
    - **ADR candidates**: decisions that are hard to reverse, surprising without context, and a real trade-off.
    - **Inconsistencies**: the user, the documents, the system and SAP's sources disagreeing.

    Then recompute the frontier. When an answer is vague, sharpen it with a concrete case ("the busiest Monday morning", "a requisition over the approval limit with two cost centres"). An "I decide later" from the person present is an *ask* item for that person. **Done when** no question the people in the session can answer remains unasked, every research item has had its lookups run, every theme is closed (read back what it produced) or stated out of scope in one line, every need is classified, every item of the information matrix has a source or an open item, every Build need has its OData contract, every remaining unknown is a typed open item or fog, and the proposal is shaped: rough, solved and bounded, with each rabbit hole patched or open as an item that says what it would change.
3. **Confirm.** Read back the shaped proposal, the outcome and appetite it serves, the needs by class, and the rabbit holes still open, with the status this gives the spec. Ask the user to approve the proposal or reshape it. **Done when** the user approves it; a reshaping reopens the frontier.
4. **Write the batch.** Propose all writes at once, laid out per [SPEC.md](SPEC.md): `SPEC.md`, the `CONTEXT.md` entries, any ADRs, and the pointer in the agent instructions file when it is absent. Write only after the user approves the batch, then re-read the files. **Done when** every ledger entry has landed in its file, every need in the needs register carries a class and a source, every open item carries a type and what it blocks, the proposal at the top matches the needs register, and the status line matches the open rabbit holes.
5. **Hand off.** Name the next move from the open rabbit holes:
    - a *prototype* item: offer `prototype-ui5` with its frame filled from the spec (the design question, the role and task, the business object, the SAPUI5 version);
    - *ask* and *task* items: list them grouped by who answers, ready for the developer to take to them;
    - a *ready* spec: offer `prototype-ui5` for the Build needs with screens.

    Leave the files uncommitted unless asked.
6. **Resume.** Load `SPEC.md` (status, decisions, open items, fog) and whatever the user brings: answers to *ask* items, a *task* result, prototype feedback or a `DESIGN.md` from `prototype-ui5`. Apply each answer to the items it resolves, then run steps 2 to 5 on what changed: reclassify the needs the answers unblock, reshape the proposal where an answer patched or broke a rabbit hole (taking the fallback when its trigger fired), turn fog that is now sharp into items, rule out what now lies beyond the proposal's bounds, and update the status. Write into the existing files in place, so each decision keeps one entry. **Done when** every answer brought has landed in the record and the proposal and the status reflect them.

## The themes

Walk them in dependency order: outcome before process, process before fit-to-standard, fit-to-standard before everything it closes.

- **Outcome**: the problem, who has it and the moment it hurts; the measurable outcome with today's baseline, and the system data the baseline and the later measure come from (a standard analytics app, change documents, a report); the cause: where the time, cost or error is lost today; why now; what happens if nothing is built; the **appetite**: how much the business will invest to solve it (configure what exists, a small app, a project), which bounds the proposal.
- **Process & domain**: the end-to-end process and the step inside it; the line of business; the business objects touched; the organizational units that scope the data (company code, plant, purchasing organization, sales area…). See [DOMAINS.md](DOMAINS.md). Write the **TO-BE flow** as steps: who acts, in which app or transaction, and which need each step realizes, so every need hangs on a step and every step names its system. Today's flow enters only where it explains the cause in the Outcome theme.
- **Fit-to-standard**: the standard apps for this step in the target release, standard configuration (flexible workflow, output, approval rules), and key-user extensibility (custom fields, custom logic, adapt UI). Name concretely what standard does not do. A gap that standard closes becomes a Standard need; a remaining gap is placed on the clean core extension level (A released APIs and extension points, B classic APIs, C internal objects, D not recommended), and anything below A earns an ADR.
- **Users & roles**: the personas and how many users; the business roles and catalogs; what each role may see and do, restricted by which organizational units; segregation of duties.
- **Landscape**: the product and release (S/4HANA Public Cloud, Private Cloud, on-premise; the `SAP_UI` level, which fixes the SAPUI5 version); where the app runs (embedded launchpad, SAP Build Work Zone); devices; a new app, or an existing app to extend.
- **Information needs**: for each persona, the **information matrix**: every piece of information they must see to decide, and every action they take, in their words ("the supplier's quote", "who already approved"). Ask what they look at today and what they would refuse to decide without; separate the essential from the nice to have.
- **Data & services**: the evidence pass maps each matrix line, as it surfaces, to its SAP source; this is research, never a question to a key user: the business object and field (the field often sits outside the main object: account assignment, texts, attachments, workflow history; see [DOMAINS.md](DOMAINS.md)), and the OData service, entity and property that delivers it. A Standard need consumes its standard app's own services, which SAP owns. A Build need gets its **OData contract**: the services it consumes, their OData version (V2 or V4, which fixes the UI5 model and whether Fiori elements is an option), and the entities, properties, navigation and actions it uses, each from one source:
    - a released API (Hub *ACTIVE*): clean core level A;
    - a deprecated API: usable, with an ADR naming the successor;
    - an existing service that is not released, such as the one a standard app uses: level B or C, with an ADR and a rabbit hole if the proposal depends on it;
    - a released API extended with key-user custom fields;
    - a new service the backend builds: a Dependency, preferably OData V4 on released objects, with the contract written as a `$metadata` hypothesis.
  
  The contract is what the prototype and the mock server serve until the real service exists. Verify each property against the real `$metadata` ([SOURCES.md](SOURCES.md)); until then it is a *task* item. Also: master data ownership and volumes.
- **States & rules**: statuses and their transitions, approvals, validations, exceptions, notifications, and two users acting on one object at once.
- **Experience**: the floorplan family (list report and object page, worklist, overview, wizard, freestyle; the chain's default is freestyle), the key screens, navigation in and out (launchpad intents), mobile or offline use.
- **Non-functional & compliance**: performance at the stated volumes, languages, accessibility, audit trail, retention. Personal data (LGPD/GDPR) is a question only where the product creates new processing: personal data SAP does not hold yet (location, photos), data leaving SAP (an e-mail carrying the document's details, a messenger), a new store outside SAP, or a new purpose. Otherwise record the assumption *no new personal data processing: access through SAP roles and the company's existing policy*, and open no item, also when an answer or a document routes the topic to someone ("that is for legal"): reply with the assumption and the reason it holds.
- **Acceptance & rollout**: acceptance scenarios as given/when/then, one per primary flow; test data (synthetic, or mocked from the service `$metadata`); the transport path (development, quality, production); cutover, training, and how the outcome will be measured after go-live.

Deliberately outside the tree: code structure, component design, backend implementation. The build chain and the backend teams decide those.
