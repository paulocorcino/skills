# Template: OData Mock Server and Mock Data

Use when `webapp/manifest.json` declares OData `dataSources`. Goal: every OData call the app makes can answer from local metadata and fictitious data, so development, demos, and integration tests run without the backend.

## 1. Decide from the step 1 inventory

| Found | Action |
| --- | --- |
| `sap-fe-mockserver` middleware (in `ui5-mock.yaml` or another `ui5*.yaml`) | Keep it. Add only the OData `dataSources` with a `localUri` that it does not list yet, then go to section 3. |
| Classic `sap/ui/core/util/MockServer` (`localService/mockserver.js`, `initMockServer.js`, `flpSandboxMockServer.html`) | Keep it running. With question 8 answered "migrate", add the `sap-fe-mockserver` config serving the same metadata and JSON, and remove the classic bootstrap only after the app and the integration tests pass on the new one. |
| Mock inside the app (`?mock=true`, `isMock()`, mock data in `webapp/model/`) | Keep it unchanged: it is a product feature (demo mode), not test infrastructure. Add the mock server beside it for integration tests, and reuse its values when populating data (section 3). |
| Nothing | Add the `sap-fe-mockserver` config (section 2). |

## 2. Generate the configuration

Run SAP's generator with the version pinned in step 3:

```bash
npx --yes @sap-ux/create@<version> add mockserver-config
```

It writes `ui5-mock.yaml` (a copy of `ui5.yaml` plus the `sap-fe-mockserver` middleware) and installs `@sap-ux/ui5-middleware-fe-mockserver`. Then correct what it gets wrong for an existing project:

1. **`start-mock` is overwritten** with `fiori run --config ./ui5-mock.yaml …`. Copy its original value back verbatim from `git show HEAD:package.json`, including demo parameters such as `?mock=true`, and add the new one as `start-mockserver`. Done when `git diff package.json` shows no change on the `start-mock` line.
2. **`mockdataPath` is named after the dataSource** (`localService/<dataSourceName>/data`), not after the folder of its `localUri`. Point each service at `<folder of localUri>/data`, so existing JSON files are served.
3. **dataSources without `localUri` are listed with a metadata path that does not exist.** One missing metadata file stops the whole mock server (`ENOENT … Failed to start`). For each one:
    - With SAP credentials configured, fetch the real contract: `npm run sap:discover -- metadata <dataSource>` (see `templates/discovery.md`), then add the printed `localUri` to the manifest.
    - Otherwise, when the app does not call the service in the flows the mock serves, remove the entry.
    - Otherwise (the app calls it, and an unanswered service leaves its reads pending), serve an empty schema from `webapp/localService/stubs/<SERVICE>.metadata.xml`, whose first line says `<!-- STUB: not the $metadata of <SERVICE>; reads fail fast until the real one is saved -->`, so those reads fail instead of hanging.
    - List every removed or stubbed service in the final report as "needs `$metadata` from the backend".
4. **The dependency is saved with `^`.** Pin it exactly. Run `npm run audit:deps` right after installing it: the mock server is development tooling, and a `high` finding without a fix reached through it follows the audit rule in step 6 of the skill.

The middleware runs `beforeMiddleware: csp`, ahead of `fiori-tools-proxy`: listed services answer from the mock, and any other `/sap` path still goes to the backend.

Without network access to the generator, write the middleware block by hand, one entry per dataSource with a `localUri`:

```yaml
    - name: sap-fe-mockserver
      beforeMiddleware: csp
      configuration:
        mountPath: /
        services:
          - urlPath: /sap/opu/odata/sap/<SERVICE>        # dataSource uri without the trailing slash
            metadataPath: ./webapp/localService/<SERVICE>/metadata.xml
            mockdataPath: ./webapp/localService/<SERVICE>/data
            generateMockData: true
        annotations: []
```

## 3. Populate the mock data

**Completion criterion:** every entity set the app reads and every function import it calls answers from the mock with data that exercises the screen's branches.

1. **Inventory what the app uses**: entity sets and function imports from `read("/…")`, `callFunction("/…")`, list bindings (`items="{/…}"`), and `fetch` calls under `/sap/` in `webapp/`.
2. **One JSON file per used entity set**, `<mockdataPath>/<EntitySet>.json`, as an array of entries with the metadata's property names:
    - Fictitious values only; never copy rows from a real system.
    - Keys that agree across services (the purchase order in the PO service is the one named in the task title).
    - Rows that cover every state the UI branches on (each status, empty optional fields, boundary amounts), plus the empty-list case where the screen has one.
    - OData V2 dates as `"/Date(<epoch ms>)/"`.
    - With a mock inside the app, reuse its values, so demo mode and mock server tell the same story.
3. **Function imports**: an OData V2 `FunctionImport` with an `EntitySet`, or with `sap:action-for="<Namespace>.<EntityType>"`, is routed to `<mockdataPath>/<EntitySet>.js`; any other goes to `EntityContainer.js`. Parameters arrive in `odataRequest.allParams`, with string values still in quotes. Answer every name the app calls and reject the rest with 501:

```js
// <mockdataPath>/TaskCollection.js
const NEXT_STATUS = { Claim: "RESERVED", Release: "READY", Decision: "COMPLETED" };

function param(odataRequest, name) {
	const all = odataRequest.allParams;
	const raw = typeof all?.get === "function" ? all.get(name) : all?.[name];
	return typeof raw === "string" ? raw.replace(/^'(.*)'$/, "$1") : raw;
}

module.exports = {
	executeAction: async function (actionDefinition, actionData, keys, odataRequest) {
		const key = { SAP__Origin: param(odataRequest, "SAP__Origin"), InstanceID: param(odataRequest, "InstanceID") };
		const status = NEXT_STATUS[actionDefinition.name];
		if (!status) {
			this.throwError(`FunctionImport "${actionDefinition.name}" not mocked`, 501);
		}
		const [entry] = await this.base.fetchEntries(key, odataRequest);
		if (!entry) {
			this.throwError(`Entry ${key.InstanceID} not found`, 404);
		}
		await this.base.updateEntry(key, { Status: status }, odataRequest);
		return Object.assign({}, entry, { Status: status });
	}
};
```

4. Keep `generateMockData: true` only for entity sets the app displays without branching on their values: generated rows are random and match no business state.
5. Mock data scripts are Node CommonJS inside `webapp/`: add `{ files: ["webapp/localService/**/*.js"], languageOptions: { sourceType: "commonjs", globals: globals.node } }` to `eslint.config.mjs`. `localService/` is already outside the build (`builder.resources.excludes`) and `jscpd`.

## 4. Validate

Start `ui5 serve --config ui5-mock.yaml --port <port>` in the background and check, with a timeout on every request:

- every service's `$metadata` answers 200;
- every JSON entity set returns its rows (`?$format=json`);
- every mocked function import answers through UI5's `ODataModel.callFunction` in a headless browser. A `curl` POST without a body fails inside the mock server and is not what UI5 sends;
- the app opens through `start-mockserver` without OData errors in the console.

When the repo has OPA5 journeys, point their test server at `ui5-mock.yaml`. Record in the final report the services left without metadata or without data, and the function imports left unmocked.
