---
name: grill-sap-spec
description: "Interviews a key user or SAP analyst until an SAP product proposal is shaped: fit-to-standard, delivery boundary, cited sources, typed open items, and a SPEC.md the SAPUI5 build chain starts from and later sessions resume."
disable-model-invocation: true
---

# Grill SAP spec

Grill the user relentlessly until the product they want on SAP is **shaped**, and the user approves it at the top of a `SPEC.md` that a different team can take forward without inventing behaviour. `SPEC.md` is the single record: proposal, decisions, open items, fog. `CONTEXT.md` keeps the language, ADRs the hard decisions, and a later session resumes from the record.

**Facts are yours; decisions are the user's.** Look up before you ask ([SOURCES.md](SOURCES.md)); every SAP claim carries its source or the label *agent knowledge, unverified*. Recommend; the user decides.

Converse in the user's language and write in it; SAP objects, services and apps keep their English names. A developer drives the effort and owns every item; record who *answers* an item when the material names them.

## The delivery boundary

The build chain (`prototype-ui5`, `ui5-repo-baseline`, `ui5-ts-migration`) delivers online SAPUI5 apps for the Fiori launchpad, with tests and CI, on OData services that exist or are mocked from `$metadata`. Every **need** gets one class:

- **Standard**: a standard app, configuration or key-user extensibility covers it. Record the app ID or configuration and its source.
- **Build**: a UI5 app inside the chain. Record screens, rules and acceptance scenarios. A Build beyond the chain's reach (offline, hosted outside the launchpad, native or MDK) says so and is a rabbit hole until a proof shows the chain carries it.
- **Dependency**: backend work (an OData service, CDS view, RAP object, UI annotations in a CDS metadata extension, BAdI, workflow configuration, role, BTP service, integration), tagged by **WRICEF** type, or *Config* when no development is needed. Record the contract the UI needs as a hypothesis.
- **Out**: one line of negative scope.

A Build with no service behind it is two needs: the Build and its Dependency. A class that waits on an open item says so (*Standard if O3 confirms, else Build*).

## Open items and fog

What the session cannot settle becomes an **open item**, typed by what resolves it and naming what it blocks:

- **Research**: a source can show it. Run the lookups now; it stays open only with what was searched, as an *ask*.
- **Ask**: only a person outside the session knows.
- **Prototype**: users must react to a screen that does not exist yet; `prototype-ui5` builds it. Putting an existing standard app in front of them is a *task*.
- **Task**: work that produces a fact a decision waits on (a sandbox test, a `$metadata` download); state the fact.

A sharp question is an item even when nobody can answer it yet. What you see coming but cannot phrase yet is **fog**, written under *Not yet specified*.

## The shaped proposal

**Shaped** means, at once:

- **Rough**: elements and how the user works with them; screens and fields are left to `prototype-ui5`.
- **Solved**: the elements fit end to end (Standard, Build, Dependency), with a fallback and the finding that triggers it; every line of the **information matrix** has a source; the **outcome hypothesis** names the cause it acts on, the levers that reach the target, and where the before and after values are measured.
- **Bounded**: the **appetite** and the **no-gos**.

Its **rabbit holes** are the unknowns that could break it. Patch each with a decision, or keep it as an open item that says what it would change. Write the proposal from the first draft, conditional on its rabbit holes. `SPEC.md` opens with its **status**: *ready* once the user approved it and no rabbit hole is open, else *draft* listing them.

## Steps

1. **Ground.** Read `SPEC.md`, `CONTEXT.md`, `docs/adr/`, `DESIGN.md`, `AGENTS.md`, an existing app's `manifest.json` and `ui5*.yaml`, and whatever the user supplies. An existing `SPEC.md` means **resume**: go to step 6. Ask who is answering: a **key user**, an **SAP analyst**, or both. With a key user, speak process language, translate into SAP terms yourself, and route technical themes to the analyst as *ask* items. **Done when** the known facts are listed with sources, the profile is set, and the outcome is drafted in one sentence for the user to correct.
2. **Grill in rounds.** Map the themes as a **design tree**; the **frontier** is every open decision whose prerequisites are settled. Before each round run the **evidence pass**: the lookups for every frontier question a source can settle, in a sub-agent where available; a settled fact is announced with its source and leaves the round, and only questions waiting on a running lookup are held back. Read [DOMAINS.md](DOMAINS.md) when the user names a process or object. Ask the whole frontier at once, ordered by effect on scope, then wait:

    ```
    ❓ **Q1 - <title>**: <what is unknown, why it matters, the options and their trade-off; a concrete case when ambiguous>
    🔎 <the lookup and what it showed, or "searched <where>, nothing found">
    ➡️ <recommendation, or "No recommendation: <why>">
    ```

    "Yes" accepts the recommendation of the question it answers. After each round, show the **ledger**'s new entries: terms (user's word → SAP object → technical name → source), needs with class, open items with type, the proposal and what changed in it, ADR candidates, inconsistencies. Sharpen a vague answer with a concrete case ("the busiest Monday morning"); an "I decide later" is an *ask* for that person. **Done when** the frontier is empty (each theme read back or ruled out, each need classified, each remaining unknown a typed item or fog, none answerable by the people present or by a lookup not yet run) and the proposal is shaped.
3. **Confirm.** Read back the proposal, the outcome and appetite it serves, the needs by class, the open rabbit holes and the resulting status; the user approves or reshapes it. **Done when** approved; a reshape reopens the frontier.
4. **Write the batch** per [SPEC.md](SPEC.md): `SPEC.md`, `CONTEXT.md` entries, ADRs, and the `AGENTS.md` pointer when absent, only after the user approves the batch; then re-read. **Done when** every ledger entry has landed, and the proposal, the needs register and the status line agree.
5. **Hand off** from the open rabbit holes: a *prototype* item → `prototype-ui5`, its frame filled from the spec (design question, role and task, business object, SAPUI5 version); *ask* and *task* items → grouped by who answers; a *ready* spec → `prototype-ui5` for the Build screens. Leave files uncommitted.
6. **Resume.** Load the record and what the user brings (answers, a task result, prototype feedback, a `DESIGN.md`). Apply each answer where it lands, then run steps 2 to 5 on what changed: reclassify, reshape the proposal (taking the fallback when its trigger fired), turn sharpened fog into items, and update the status, editing the files in place so each decision keeps one entry. **Done when** every answer brought is in the record and the proposal and status reflect it.

## The themes

Walk them in dependency order; fit-to-standard settles what the later themes still need.

- **Outcome**: the problem, who has it, the moment it hurts; the target and today's baseline, with the system data both come from; the cause, where time, cost or error is lost today; why now, and what happens if nothing is built; the **appetite**: how much the business will invest (configure, a small app, a project).
- **Process & domain**: the end-to-end process and the step; the business objects; the organizational units that scope the data ([DOMAINS.md](DOMAINS.md)). Write the **TO-BE flow**: step → who → app or transaction → need, so every need hangs on a step. Today's flow enters only to explain the cause.
- **Fit-to-standard**: the standard apps for the step and release, standard configuration, key-user extensibility; name concretely what standard does not do. A remaining gap sits on a **clean core** level (A released APIs and extension points, B classic APIs, C internal objects, D not recommended); below A earns an ADR.
- **Users & roles**: personas and counts, business roles, what each may see and do, scoped by which organizational units, segregation of duties.
- **Landscape**: product and release (Public Cloud, Private Cloud, on-premise; `SAP_UI` fixes SAPUI5), where the app runs, devices, new or extending.
- **Information needs**: the **information matrix**: per persona, what they must see to decide and each action they take, in their words; what they would refuse to decide without; essential or nice to have.
- **Data & services**: the evidence pass maps each matrix line to its SAP object, field and OData service, entity and property; this is research, never a question. The field often sits outside the main object (account assignment, texts, attachments, workflow history). Build needs get their **OData contract** per [DATA.md](DATA.md). Also master data ownership and volumes.
- **States & rules**: statuses and transitions, approvals, validations, exceptions, notifications, concurrent users.
- **Experience**: floorplan family (freestyle by default), key screens, navigation in and out, mobile or offline use. A Fiori elements floorplan on RAP draws its layout from backend `@UI` annotations: that layer is a Dependency, and local annotations are a Build only as deliberate overrides.
- **Non-functional & compliance**: volumes and performance, languages, accessibility, audit, retention. Personal data (LGPD/GDPR) is a question only for **new processing**: data SAP does not hold yet (location, photos), data leaving SAP (an e-mail carrying details, a messenger), a new store, a new purpose. Otherwise record *no new personal data processing: access through SAP roles and the company's existing policy*, and keep that assumption even when someone routes the topic elsewhere ("that is for legal").
- **Acceptance & rollout**: given/when/then per primary flow; test data (synthetic or mocked from `$metadata`); transport path; cutover, training, and how the outcome is measured after go-live.

Code structure, component design and backend implementation belong to the build chain and the backend teams.
