# Sources

Every SAP fact in the record cites one of these, ranked by trust. Prefer the highest rung that answers; a lower rung never overrules a higher one.

## Rung 1: canonical, cite as fact

Query them with the bundled script, read-only and with no login: `node <this skill's directory>/scripts/sap-lookup.mjs <command>`. It prints a source line to cite under every result. The script ships with the skill: run it, never edit it.

| Question | Command | Source |
|---|---|---|
| Is there a standard app for this step, in this release? Which service, roles and launchpad intent does it use? Can it be extended? | `apps "<words in the app name>" [--release "<name>"]` (`releases "<words>"` lists the release names; `--gui` includes SAP GUI transactions) | SAP Fiori Apps Library |
| Is this a released API? Is it deprecated, and what replaces it? | `api <SERVICE_NAME>` for an exact name; `api "<words>" [--pkg op\|cloud\|all]` searches titles | SAP Business Accelerator Hub |
| How does SAP describe this process, configuration or app? | `help "<query>" [--product <ID>] [--version <release>]`, then `read <URL it printed>` | SAP Help Portal |

How these sources behave:

- **Release names** in the Apps Library: `S/4HANA 2023 FPS03` (on-premise), `S/4HANA 2023 FPS03 - PCE` (Private Cloud), `S/4HANA Cloud 2608` (Public Cloud). Pass the target release once the Landscape theme has settled it; until then results show each app's newest release.
- **Hub packages**: `op` (`S4HANAOPAPI`, on-premise and Private Cloud, names like `OP_API_PURCHASEREQ_PROCESS_SRV_0001`) and `cloud` (`SAPS4HANACloud`, Public Cloud). Search the package that matches the landscape; `api <NAME>` tries both naming forms. *ACTIVE* is a released API (clean core level A). *DEPRECATED* stays usable with an ADR that names the successor and the trigger for leaving it. Absent from the Hub means not released: level B or C, with an ADR.
- **Help products**: `SAP_S4HANA_ON-PREMISE` (on-premise and Private Cloud functional documentation), `SAP_S4HANA_CLOUD` (Public Cloud), `SAP_S4HANA_CLOUD_PE` (Private Cloud administration). `--version` takes the year (`2023`) or the cloud release (`2608`).
- **Service contracts (`$metadata`)**: the Hub lists an API without login, but downloading its EDMX needs an SAP account the agent does not have. To verify the properties an OData contract uses, read the customer system's `$metadata` (below), or ask the developer to download the API's EDMX from the Hub into the repository (`docs/sap/<API>.edmx`). Until one of them is there, each property is a hypothesis and its verification a *task* item.
- **The customer's own system** outranks everything about what *is* installed there. When the repository has `npm run sap:discover` (set up by `ui5-repo-baseline`) and the user has configured credentials, `sap:discover catalog` lists the OData services the system really exposes and `sap:discover metadata` fetches a service contract. Credentials stay in the user's environment: never ask for them in the conversation.
- **ABAP objects** (classes, function modules, tables a backend dependency might use): the Cloudification Repository, `https://github.com/SAP/abap-atc-cr-cv-s4hc`, gives their release state per product.
- **Fiori design guidelines** for the Experience theme: `prototype-ui5` carries a bundled snapshot; leave floorplan detail to it.

## Rung 2: SAP-authored, cite as secondary

Reach these with web search when rung 1 is silent: SAP Community posts by SAP (`community.sap.com`, technology blog posts by SAP), `github.com/SAP-samples`, SAP Learning (`learning.sap.com`), SAP Discovery Center (BTP services and missions), SAP Road Map Explorer. Cite the URL and mark it *secondary*; confirm against rung 1 when it decides a need's class.

## Rung 3: everything else, a hypothesis

Other blogs, forums and answers from memory frame questions and recommendations; they never enter `SPEC.md` as fact. Record them as *agent knowledge, unverified* (or with their URL), and turn each one into a lookup or an open question for the analyst.

## Behind a login

SAP Signavio Process Navigator (scope items and best-practice process flows), SAP Notes and SAP for Me, and the customer's own documentation sit behind a login the agent does not have. When one would settle a question, name what to look up and ask the user to paste the result or drop the file into the repository, where it becomes evidence for the next round.
