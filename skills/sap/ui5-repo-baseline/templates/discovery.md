# Template: SAP Service Discovery (`scripts/sap-discover.mjs`)

Gives humans and agents one read-only way to check SAP integration contracts against trusted sources instead of model memory. Copy [`sap-discover.mjs`](sap-discover.mjs) to `scripts/sap-discover.mjs` (logic unchanged; format it like any created file) and add the script `"sap:discover": "node scripts/sap-discover.mjs"` to `package.json`.

## Sources it reads

| Command | Source | Answers | Needs |
| --- | --- | --- | --- |
| `hub <API…>` | SAP Business Accelerator Hub catalog (`api.sap.com/odata/1.0/catalog.svc`, `$filter` by name, in both editions' naming) | Published or not per edition (Public Cloud; on-premise/Private Cloud), version, `ACTIVE`/`DEPRECATED` with date, successor | Network only |
| `catalog [text]` | The target system's Gateway catalog (`/sap/opu/odata/IWFND/CATALOGSERVICE;v=2/ServiceCollection`) | Which OData V2 services exist on *this* system and release | SAP credentials |
| `metadata <dataSource…>` | The target system's `$metadata` for a manifest dataSource | The exact contract, written to the dataSource's `localUri` (or `webapp/localService/<service>/metadata.xml`, printing the `localUri` to add) | SAP credentials |

The Hub publishes two S/4HANA editions: Public Cloud APIs under the service name (package `SAPS4HANACloud`), and on-premise / Private Cloud APIs as `OP_<service>_0001` or `sap-s4-OP_<service>-v1` (package `S4HANAOPAPI`); `hub` looks up every form and labels each result with its edition. Read the line for the target backend: the two editions can differ in state and successor (`API_PURCHASEREQ_PROCESS_SRV` is deprecated in both, with a successor named only for Public Cloud). The system's own catalog and `$metadata` remain the authority on what *this* system has installed.

The script only reads catalogs and `$metadata`: no entity data (so no business data enters an agent's context) and no writes.

## Credentials (configured by a human)

The script resolves the system in this order:

1. `SAP_SYSTEM_URL`, `SAP_CLIENT`, `SAP_USER`, `SAP_PASSWORD` from the environment, or from a `.env.sap` file in the repo root that only the script loads. `.env.*` is in `.gitignore`; confirm it before creating the file.
2. A system saved in SAP Fiori tools (OS secure storage, read through `@sap-ux/store`) whose URL matches `SAP_SYSTEM_URL` or the `fiori-tools-proxy` backend URL in `ui5.yaml`, with `SAP_CLIENT` narrowing the match. This path needs `@sap-ux/store` as a pinned devDependency; add it only when the team saves systems in Fiori tools (question 9).

For a corporate TLS chain, set `NODE_EXTRA_CA_CERTS` to the CA bundle. Agents run the script and never open `.env.sap` or the secure store (the `AGENTS.md` credential rule stays in force).

## Use during this baseline

- Step 1: run `node scripts/sap-discover.mjs hub <service…>` for every OData dataSource in the manifest (service name = last segment of the `uri`, without `;` parameters). Put each service that is `DEPRECATED` in the target backend's edition, with its successor, and each service not in the Hub, in the final report as a follow-up; change no service.
- Step 4, mock server: when credentials exist, `metadata` fills the dataSources that have no local `$metadata` (`templates/mockserver.md`).
- Without credentials, run only `hub` and record "system catalog not checked" in the report.

## API selection rule (written into `docs/CODING.md`)

| Hub state | Use |
| --- | --- |
| `ACTIVE` | Clean Core Level A. |
| `DEPRECATED` | Still released until decommissioned: existing use stays, with an ADR naming the successor and the exit trigger ("migrate when `<successor>` is available on our release"); new code prefers the successor when the system catalog lists it. |
| Not in the Hub | Not a published released API (SAP-internal or custom): Level B or C, ADR required. |
