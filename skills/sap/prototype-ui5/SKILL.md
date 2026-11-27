---
name: prototype-ui5
description: Prototype SAP Fiori screens as runnable SAPUI5 mockups with synthetic data, and record the design decisions for developers. Use when designing a Fiori or SAPUI5 screen, floorplan or workflow, comparing layout variants, reviewing a screen against Fiori guidelines, or handing a validated design to the build team.
---

# Prototype UI5

A prototype is **throwaway code that answers a design question**. The code is disposable; the answer, recorded in `DESIGN.md`, is the deliverable. The audience is developers and systems analysts shaping a product for their client: help them reach a design that serves the user's task and follows SAP Fiori practice, and challenge choices that do not.

Converse and write `DESIGN.md` and the handoff in English, or in whatever language the user asks for. UI texts live in `i18n.properties`, in the locale of the target users.

## Guidelines source

Ground every floorplan, component and interaction decision in SAP's Fiori design guidelines, researched with [FIORI.md](FIORI.md) from the snapshot bundled in `fiori/`, and confirm each control in the SAPUI5 API reference for the target version. Cite only sections you actually read; a decision with no source says so.

## Steps

1. **Frame the question.** Pin down the user role, the task, the business object, and the decision this prototype must settle. Read `DESIGN.md` if it exists; otherwise create it (sections in [HANDOFF.md](HANDOFF.md#designmd)). Ask only the questions whose answer changes the design; record everything else as an assumption. Done when `DESIGN.md` states the design question in one line, the role and task, the target SAPUI5 version (or "unknown, assumed X"), and the open assumptions.
2. **Choose the floorplan** with [UI.md](UI.md). Recommend one; propose variants only when a real design question stays open. Done when the recommendation, its rationale and the rejected options are recorded as *proposed* in `DESIGN.md`.
3. **Set up the sandbox** with [SKELETON.md](SKELETON.md): host the prototype in the existing UI5 app when there is one, or copy the bundled template. Done when the preview URL renders in a browser.
4. **Build** the screens with real SAPUI5 controls and synthetic data per [MOCK.md](MOCK.md), wired as a clickable flow ([UI.md](UI.md#screens-and-navigation)). Variants share one data model and the same business actions.
5. **Verify in the browser.** Open the running app with Playwright or any available browser tool and exercise it: the primary flow end to end, every navigation path between screens, a deep link to each screen, each variant, a narrow viewport, the empty and error states, keyboard-only navigation of the primary flow, and the review list in [UI.md](UI.md#review). Done when every item is either observed in the running app or reported as unverified with the reason. Report to the user the preview URL, the screens and their `?variant=` keys, and what changed, in task language, not code.
6. **Iterate** on the user's feedback about the design. The useful feedback often mixes variants ("the header from B with the table from A"); build that. When a screen's variant is accepted, fold it into the screen ([UI.md](UI.md#variants)) and extend the flow to the next screen. Keep approved behaviour intact between rounds. Mark a decision *accepted* or *rejected* in `DESIGN.md` only on the user's word, with the evidence that settled it. A general approval ("approved", "looks good") accepts the design decisions; each assumption keeps its status until the user answers that assumption itself.
7. **Hand off** with [HANDOFF.md](HANDOFF.md) once the user accepts the design: delete any remaining losing variants, then write the handoff. Done when every accepted decision appears in the handoff, every screen in `config/screens` is in its screen inventory, and the prototype runs as one variant per screen.

## Guardrails

- The prototype runs on synthetic or user-approved anonymized data, with every backend call simulated in memory. It never connects to a real SAP system or uses credentials.
- The prototype stays a prototype: the build team re-implements the accepted design with real services, authorization and tests.
- Commit or branch only when the user asks.

## Defaults

SAPUI5 freestyle, XML views, JavaScript, `JSONModel`, `sap_horizon` theme, compact density on desktop, i18n for every visible text, semantic states for status. Native controls and theme parameters only, with no CSS framework. Where custom CSS is unavoidable, take every colour, font and spacing value from the theme's `--sap*` CSS custom properties (for example `var(--sapBrandColor)`), so the screen stays correct in dark, high-contrast and customer themes. Build the screens, not tooling: no schema engines, component libraries or design-system clones.
