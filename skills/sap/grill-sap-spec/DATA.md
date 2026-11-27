# The OData contract

Read when a need is Build, or when the proposal's fallback builds. A Standard need consumes its own app's services, which SAP owns.

The **OData contract** is what a Build need consumes: each service, its OData version (V2 or V4: it fixes the UI5 model and whether Fiori elements is an option), and the entities, properties, navigation and actions the screens use. Every line of the information matrix that the Build shows or acts on lands on one contract line.

Each service comes from one source, and the source fixes its clean core level:

| Source | Level | What the spec adds |
|---|---|---|
| Released API (Hub *ACTIVE*) | A | Nothing |
| Released API extended with key-user custom fields | A | The fields |
| Deprecated API | A until decommissioned | An ADR naming the successor and the exit trigger |
| Existing service that is not released (a standard app's own service, a custom SEGW service) | B or C | An ADR, and a rabbit hole when the proposal depends on it |
| New service the backend builds | Dependency (WRICEF *Enhancement*) | The contract as a `$metadata` hypothesis, preferably OData V4 on released objects |

The contract is what `prototype-ui5` and the mock server serve until the real service exists. A property is verified only against a real `$metadata` ([SOURCES.md](SOURCES.md)); until then its verification is a *task* item.
