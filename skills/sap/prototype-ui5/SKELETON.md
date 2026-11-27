# Sandbox

## Existing UI5 app

When the workspace holds a UI5 app (`manifest.json` with an `sap.ui5` section, usually beside `ui5.yaml` or under `webapp/`), host the prototype inside it, next to the page it changes: a screen judged inside the real app's shell, density and data is judged fairly. Reuse its start script (`npm start` or `ui5 serve`) and its SAPUI5 version. Put prototype views under a folder or name containing `prototype`, add them to the app's existing router, and copy `template/switcher.js` with the screen and variant wiring of `template/controller/App.controller.js` when the user needs the screen menu or variants. Change no production behaviour outside the prototype's views.

## No app: the bundled template

Copy `template/` from this skill into a folder named for the prototype (for example `prototype/<screen>/`), or wherever the user prefers. It is the minimum runnable SAPUI5 app: a CDN bootstrap, one component, two routed screens (a list report on `DynamicPage` and an object page reached by row press, with breadcrumb back), a shared `JSONModel`, i18n, and the prototype bar with the screen menu and variant switcher. It needs no npm install. Replace the sample screens with the ones the design needs.

1. Set the SAPUI5 version in the `src` of `index.html` to the target release. When the target is unknown, keep the pinned LTS and record it as an assumption in `DESIGN.md`. Available versions: https://ui5.sap.com/version.json.
2. Rename the namespace `proto.app` only if the user wants to; it appears in `index.html`, `manifest.json` and every `sap.ui.define` / `controllerName` path.
3. Serve the folder over HTTP; opening `index.html` from disk fails because UI5 loads views and data with XHR. Use the first that works: `npx --yes http-server -c-1 -p 8080`, or `python -m http.server 8080`.
4. Open `http://localhost:8080/index.html`. First load needs internet access to the SAP CDN.

When the prototype outgrows a static page (a mock OData server, Fiori tools previews), scaffold a UI5 Tooling project with the user's agreement and move the files into its `webapp/`.
