# UI exploration

## Floorplan

Choose the floorplan from the role's primary task: find and act on many objects, work on one object, move between a list and its details, create through dependent steps, or decide from metrics. Research the floorplan and the controls that build it with [FIORI.md](FIORI.md).

Recommend the simplest floorplan that serves the task. Where the user asks for something that hurts the task, accessibility or Fiori consistency, say so, propose the standard alternative, and record the user's final call.

## Fiori Elements targets

Prototype freestyle even when production will use Fiori Elements: freestyle iterates fast, while Fiori Elements needs an OData service and annotations before anything renders. Keep the design implementable by Fiori Elements: use the same floorplan structure it generates and only interactions its floorplans support. Mark any design element that would need a Fiori Elements extension as such in `DESIGN.md`. If the target is Fiori Elements, the handoff lists the annotation hypotheses (see `HANDOFF.md`).

## Screens and navigation

A prototype is a **clickable flow**: one route per screen, wired with the real Fiori navigation the build team will implement (row press to the object page, breadcrumb back, actions that open the next screen). Grow it screen by screen as decisions settle: once a screen's variant is accepted, add the screen the flow reaches next.

In the template each screen is a route plus a target in `manifest.json` `sap.ui5/routing`, and an entry in `sap.ui5/config/screens` with its display name and, for routes with parameters, sample `params` (an existing record's key). Routes keep `"target": []`; the App controller displays the target of the selected variant and passes the route arguments as the target's display data. A screen reads its arguments from the Targets `display` event, as `Detail.controller.js` does, because that event also fires on a deep link.

The floating prototype bar lists every screen in `config/screens`, so the user can jump to any screen without walking the flow, and every screen has a shareable URL.

## Variants

Build one design per screen by default. Build 2–3 variants of a screen (cap at 4) only when a real design question about it is unresolved, and make them **structurally different**: different floorplan, information hierarchy or primary action placement. Variants that differ only in colour, copy or spacing are tweaks; make the tweak in place instead.

A variant is an alternative target of the same route: add its view (`view/ListB.view.xml`), a target (`"list~B"`), and an entry `{ "key", "name", "target" }` in that screen's `variants` list. The bar shows ← → only on screens with two or more variants, keeps `?variant=` in the URL, and the targets cache their views, so switching keeps state. Once the user accepts a variant, fold it into the screen: its view and target take the screen's default names (`List`, `list`), and the losing views, their targets and the screen's `variants` list are deleted.

## Review

Check the running app for each item, against the guideline sections researched with [FIORI.md](FIORI.md):

- **Task fit**: the primary task completes in the fewest meaningful steps for this role.
- **Action hierarchy**: one emphasized primary action per context; finalizing actions (Save, Submit) in the footer toolbar; destructive actions confirmed.
- **Edit flow**: edit, save, cancel and discard-changes behaviour follow the floorplan's pattern.
- **Semantics**: status shown with a semantic state and text, never colour alone; labels on every input; value help where values come from a list.
- **States**: busy, empty ("no data" with a next step), error (with the field marked), success, each with the message pattern the guidelines prescribe.
- **Keyboard and focus**: the primary flow works by keyboard alone; focus lands sensibly after dialogs and navigation.
- **Responsive**: narrow viewport uses popin or column hiding instead of horizontal scroll.
- **Locale**: number, date and currency formatting through types or formatters, texts from i18n.
- **Honesty**: nothing implies simulated authorization, integration or persistence is real.
