# The batch

Step 4 writes three kinds of files. Follow the repository's existing locations when it has them; otherwise use `SPEC.md` at the root, `CONTEXT.md` at the root, and `docs/adr/NNNN-<slug>.md`.

## SPEC.md

Mark every statement *confirmed* (the user said it, or a rung-1 source shows it) or *assumed*. Cite sources inline.

```markdown
# <Product name>

Status: <ready (proposal approved on <date>, no rabbit hole open) | draft: rabbit holes open: <item ids>>

## Proposal
<The shaped proposal, readable on its own by the business and the developer.>
- **Solution**: <one paragraph: what the users get and how they work with it, in their language.>
- **Elements**: <configured (Standard), built (Build), provided by the backend (Dependency), each pointing to its needs.>
- **Fallback**: <the alternative, and the finding that triggers it.>
- **Outcome hypothesis**: <the cause the proposal acts on, the levers that move the measure to the target, and where the before and after values are measured.>
- **Appetite**: <how much the business will invest, as the user put it.>
- **No-gos**: <the Out needs, one line each.>
- **Rabbit holes**: <each open item that could break the proposal, and what it would change.>

## Outcome
<Problem, who has it, the measurable outcome with today's baseline, why now.>

## Users and roles
| Persona | Users (count) | Business role | May see | May do | Restricted by |

## Process and scope
<End-to-end process and the step this product changes.>

| Step (TO-BE) | Who | App or transaction | Need |
<One line per step of the future flow; every need appears on a step.>

<In scope. Non-goals: what was ruled out, one line each.>

## Landscape
<Product and release, SAP_UI and SAPUI5 version, where the app runs, devices, new or extending an existing app.>

## Fit-to-standard
<Standard apps and configuration considered for this step, with their IDs and sources; what each covers; the gap that remains, named concretely; its clean core level.>

## Needs register
| # | Need | Class | WRICEF | Evidence | Acceptance |
<Class is Standard, Build, Dependency or Out, or conditional on an open item ("Standard if O3 confirms, else Build"). Acceptance names the scenario below that proves a Build need.>

## Information matrix
| Persona | Information or action (their words) | Essential? | SAP object and field | Service, entity, property | Verified by |
<One line per piece of information and per action. Verified by: $metadata from the system or a downloaded EDMX, a standard app test, or an open item.>

## OData contract
| Service | Version | Entities, properties, actions used | Source class | Clean core | Consumed by |
<Source class: released API, deprecated API, not released (standard app or custom), released + key-user fields, new (Dependency). Clean core: A, B or C, with the ADR for anything below A. Only for Build needs and Dependencies; a Standard need consumes its own app's services. A new service's line points to its $metadata hypothesis, the file the mock server serves.>

## States and rules
<Statuses and transitions, approvals, validations, exceptions, notifications, concurrent users.>

## Experience
<Floorplan hypothesis, key screens, navigation in and out, mobile or offline.>

## Non-functional and compliance
<Volumes and performance, languages, accessibility, personal data, audit, retention.>

## Acceptance scenarios
<Given / when / then, one per primary flow.>

## Dependencies
| # | What | WRICEF | Contract the UI needs (hypothesis) | Blocks |

## Decisions
| # | Decision | Rationale | Source | ADR |

## Open items
| # | Type | Question | Who answers | Tried so far | Blocks |
<Type is research, ask, prototype or task. Who answers only when the material names them. Tried so far: the lookups run, or the task's expected result.>

## Assumptions
| # | Assumption | Confirmed by (open item) |

## Not yet specified
<Fog: decisions you can tell are coming but cannot phrase sharply yet, loosely written. Becomes open items when an answer clears it.>

## Handoff to prototype-ui5
<Design question in one line; role and task; business object; SAPUI5 version (or "unknown, assumed X"); floorplan hypothesis.>

## Sources consulted
<Every lookup that settled a fact: command or URL, and what it showed.>
```

On resumption, a resolved item leaves *Open items* and its answer lands where it belongs (a decision, a rule, a need's class), citing who answered and when. A resolved assumption becomes confirmed or is corrected in place.

## CONTEXT.md

Vocabulary only: the words the project uses, each tied to SAP's object and to where it lives. Implementation and specs belong elsewhere.

```markdown
**<User's term>** (<SAP object, English>): <one-line meaning in this project>. Technical: <service / entity / CDS view / app ID / transaction>. Source: <session answer, document, lookup>.
```

Challenge a term the user uses differently from the existing glossary before writing it.

## ADRs

Only for a decision that is hard to reverse, surprising without context, and a real trade-off. In SAP extension work that is typically building instead of using the standard app, an extension below clean core level A, adopting a deprecated API, or choosing where the app runs. Each ADR states the prior state, the decision, the evidence, the alternatives rejected, and the consequences, including the trigger for revisiting it.

## Agent instructions pointer

When `AGENTS.md` (or `CLAUDE.md` where that is the canonical file) does not yet point to them, add one line in the same batch: read `SPEC.md`, `CONTEXT.md` and `docs/adr/` before planning, and keep them current.
