# Handoff

## DESIGN.md

The running record, created in step 1:

- **Objective**: the design question, the user role and the task.
- **Target**: SAPUI5 version, freestyle or Fiori Elements, devices (each marked confirmed or assumed).
- **Decisions**: one entry per decision with status *proposed*, *accepted* or *rejected*, the rationale, the guideline page consulted, and the evidence (user feedback, browser check).
- **Assumptions and open questions.**
- **Validation evidence**: what was observed in the running app, and what remains unverified.

## Handoff document

Write it after the user accepts the design, as a section of `DESIGN.md` or a sibling `HANDOFF.md` in the prototype folder. Separate confirmed requirements from assumptions and proposed rules throughout.

- Role, problem and target landscape/version (or "unknown").
- Chosen floorplan with rationale, and the rejected options with why.
- Screen inventory (every entry of `config/screens`) and the navigation between screens: which action leads where, with the route pattern as a hint for the build team.
- Per screen: fields with their business meaning, actions and their rules, validations, and the empty, error and success cases.
- Representative mock data (point to `model/data.json`).
- Acceptance scenarios, one per primary flow, written as given/when/then.
- Candidate OData entities, properties and actions, labelled as hypotheses rather than existing services.
- If the target is Fiori Elements: the annotation hypotheses for each screen's columns, filters, header and sections, and any element needing an extension. If the target is a CAP service: the candidate CDS entities and associations, and the simulated transitions expressed as status-flow hypotheses. Ground both in the current docs, listed under [Build-side references](#build-side-references).
- Known simulation limits.
- How to run the prototype, and screenshots only if they were actually captured.

Close with the work the build team owns: real backend, authorization, transactional integrity, localization, performance, accessibility conformance and tests. The prototype code is a reference, not a starting point for production.

## Build-side references

Both are machine-readable indexes maintained by SAP. Fetch the index, then only the pages the handoff item needs, so the hypotheses follow the current docs:

- https://cap.cloud.sap/docs/llms.txt — CAP: domain modeling, services, Fiori annotations, status flows, drafts. Append `.md` to any page URL for its Markdown version; the full sitemap is `/docs/sitemap.md`.
- https://github.com/SAP-samples/fiori-tools-samples/blob/main/llms.txt — Fiori Elements sample apps (List Report / Object Page, OData V2 and V4) with working annotations to model the hypotheses on.
