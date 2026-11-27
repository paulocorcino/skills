# Template: `docs/TESTING.md` and Test Infrastructure

Adjust paths to match the project and remove the CAP layer if CAP is not present. If `TESTING.md` already exists, merge missing sections.

## `docs/TESTING.md`

```markdown
# TESTING.md

> A test exists to fail when the behavior it names breaks, and only then.

## Vocabulary

- **Mutation**: a small, deliberate change to production code (invert a condition, swap `<` for `<=`, return a constant, remove a guard).
- **Seen red**: the test was observed failing on its own under a named mutation and returned to green once the mutation was reverted.
- **Vacuous**: a test that passes with or without the behavior. Proves nothing.
- **Control**: a positive case proving that "it did not happen" could actually have happened.

## Definition of done (applies to every test)

1. **Seen red, alone**: apply a named mutation, observe the test fail, and revert. Record in the commit body: `red: <file> <mutation> fails <test>`.
2. **Drives production**: calls the real module, formatter, controller, or service. Never reimplements the logic inside the test.
3. **Negatives have a control**: "the button is hidden" is paired with "the button is visible when the user holds the role".
4. **Exact values**: `assert.strictEqual`/`assert.deepEqual` on the full value, plus boundaries (0, 1, max, empty, null). Use `ok()` or `includes` only with a written reason.
5. **Tests our code**: does not test UI5, OData, sinon, or the browser.
6. **One path, one test**: input-only variations become table rows (`QUnit.test.each` where the bundled QUnit has it, otherwise `rows.forEach` around `QUnit.test`).
7. **Verifies behavior, not shape**: a behavior-preserving refactor keeps the test green. Assert model state, outgoing request, return value, or rendered text/state; avoid asserting call order, call counts, or internal structure.

## What deserves a test

Decisions, parsing and formatters, validations, model data transformations, guards (enable/hide by state or role), navigation, backend payloads, and **every fixed bug** (the test reproduces the bug before the fix). Each behavior has **one** owning test. Glue code (manifest wiring, trivial getters) does not get its own test.

## What may be mocked

Only boundaries outside our ownership:

- OData backend: mock server using `webapp/localService` (metadata + mockdata) or, in CAP, `cds.test` with an in-memory database.
- Time: `sinon.useFakeTimers`.
- External network and browser APIs outside our control (clipboard, geolocation).
  Do not mock our own formatters, utils, controllers, or CAP services.
  Prefer explicit **seams** (dependencies passed as parameters or injected into the module) over stubbing internal methods.

## Security and authorization guards

For every guard (role, read-only field, sensitive data submission): attempt the actual violation, verify refusal, include the legitimate working case, and confirm red by removing the guard. Hiding in the UI is not authorization: real authorization tests live in the backend (CAP `@requires`/`@restrict`, RAP).

## Test type selection (in order of preference)

1. **QUnit unit** (`webapp/test/unit/`): formatters, utils, and logic extracted from controllers. Fast; should be the majority of tests.
2. **OPA5 integration** (`webapp/test/integration/`): user journeys with mock server, one journey per business flow.
3. **CAP** (`test/` with `cds.test`): services, handlers, and authorization.
4. **E2E** (wdi5 or Playwright): smoke tests of critical flows against a real environment. Few.
   Screenshots and traces go to an ignored folder (`.artifacts/`) and are never committed.

## Organization and commands

- `webapp/test/unit/<mirrored path from webapp>/<Module>.qunit.js`. Test names describe behavior: "formats 14-digit tax ID", not "test1".
- `npm test` runs unit and integration tests headless.
- Coverage: **no numeric gate**. Coverage is tracked by behavior (one owning test per behavior); coverage reports are informational only.
- Optional: run Stryker (mutation testing) periodically to surface vacuous tests.

## Traps

Measured traps (OPA timing, mock server quirks, fake timers combined with promises) live in `docs/TESTING-TRAPS.md`. Read the relevant entry before touching that area.
```

## Test infrastructure and `docs/TESTING-TRAPS.md`

- If infrastructure already exists: ensure `npm test` runs headless and align paths in `docs/TESTING.md`. When the existing `test` script opens a browser, rename it to `test:open` (question 7) and point `test` at the headless runner below, reusing the existing test pages.
- If none exists:
    - Create the Test Starter files below when supported by the UI5 version (otherwise `unitTests.qunit.html`).
    - Create one example QUnit test for a **real** formatter or util in the project (its **seen red** validation runs in step 6).
    - Headless runner: keep the project's existing runner; if none, configure `ui5-test-runner` with its Playwright driver (below).
    - In CAP, add `cds.test` with in-memory `@cap-js/sqlite`.
- Keep tests and mock data out of the build: `builder.resources.excludes: ["/test/**", "/localService/**"]` in `ui5.yaml` (and in `ui5-deploy.yaml` when present).
- Create `docs/TESTING-TRAPS.md` with a title, a one-line description of its purpose, and an entry for every trap met while setting up (for example, `QUnit.test.each` missing from the bundled QUnit).

### Test Starter files

Replace `<app.id>` with `sap.app.id` and `<app/id>` with the same id in slash form. The resource-roots attribute must be the hyphenated `data-sap-ui-resource-roots`: Test Starter reads only that spelling, and any other one makes the suite 404.

`webapp/test/testsuite.qunit.html`:

```html
<!doctype html>
<html>
	<head>
		<meta charset="utf-8" />
		<title>QUnit test suite</title>
		<script
			src="../resources/sap/ui/test/starter/createSuite.js"
			data-sap-ui-testsuite="test-resources/<app/id>/testsuite.qunit"
			data-sap-ui-resource-roots='{"test-resources.<app.id>": "./"}'
		></script>
	</head>
	<body></body>
</html>
```

`webapp/test/testsuite.qunit.js`:

```js
sap.ui.define(function () {
	"use strict";
	return {
		name: "<app title>",
		defaults: {
			page: "ui5://test-resources/<app/id>/Test.qunit.html?testsuite={suite}&test={name}",
			qunit: { version: 2 },
			sinon: { version: 4 },
			ui5: { theme: "sap_horizon" },
			loader: { paths: { "<app/id>": "../" } }
		},
		tests: {
			"unit/unitTests": { title: "Unit tests" }
		}
	};
});
```

`webapp/test/Test.qunit.html`:

```html
<!doctype html>
<html>
	<head>
		<meta charset="utf-8" />
		<script
			src="../resources/sap/ui/test/starter/runTest.js"
			data-sap-ui-resource-roots='{"test-resources.<app.id>": "./"}'
		></script>
	</head>
	<body class="sapUiBody">
		<div id="qunit"></div>
		<div id="qunit-fixture"></div>
	</body>
</html>
```

`webapp/test/unit/unitTests.qunit.js` lists the unit modules: `sap.ui.define(["./model/formatter.qunit"], function () { "use strict"; });`

### Headless runner (`ui5-test-runner` + Playwright)

`package.json` scripts, with `<port>` a free port for the test server (e.g. `8081`):

```json
{
    "test": "ui5-test-runner --browser $/playwright.js --port 0 --start serve:test --start-wait-url http://localhost:<port>/index.html --start-timeout 120000 --url http://localhost:<port>/test/testsuite.qunit.html --report-dir .artifacts/test-report --no-screenshot --no-coverage --page-timeout 120000 --global-timeout 300000",
    "serve:test": "ui5 serve --port <port>"
}
```

- Fiori tools projects keep this `serve:test`: with `@sap/ux-ui5-tooling` installed, `ui5 serve` loads `fiori-tools-proxy`, which serves `/resources` and `/test-resources` from the CDN.
- Pin `ui5-test-runner` to the newest version whose `engines.node` accepts the `.nvmrc` major (step 3), and `playwright` exactly.
- Install the browser once per machine with `npx playwright install chromium`; in CI, `templates/github.md` adds `npx playwright install --with-deps chromium` before `npm test`.
- A failing run exits non-zero, which is what makes **seen red** observable from `npm test`.
