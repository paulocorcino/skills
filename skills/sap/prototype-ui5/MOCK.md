# Data and logic

Keep all data in the component's `JSONModel`, loaded from `model/data.json`. Write synthetic records that stress the design: realistic amounts and dates, long labels, every status the process has, an empty result for each list, and the business exceptions the role must handle.

Simulate only the transitions the design question needs (approve, reject, create, edit) as controller code that updates the model. Confirm destructive actions. Show the outcome of every action on screen, and give the user a way back to the initial data (a reset action or a page reload).

When the service contract is itself the question, the prototype needs a real OData service, still local and synthetic. With the user's agreement, run a local CAP service: the entities in CDS, the synthetic records as CSV files, served as OData V4 by `cds watch` with no SAP system or credentials. It also serves Fiori Elements, for a design that depends on what Fiori Elements renders. Follow the current CAP docs from https://cap.cloud.sap/docs/llms.txt (the inner-loop development and Fiori UI guides; append `.md` to a page URL for Markdown). When the team already has approved, sanitized OData metadata, mock that instead with a mock server suited to its V2 or V4 version.

A `JSONModel` has no OData semantics, authorization, transactions, concurrency or persistence; say so whenever a decision depends on them, and record such behaviour as *proposed*, to be validated by the build team.
