# SAP skills

Ask a coding agent for an SAP Fiori screen and you get something that looks like Fiori: a table, a few buttons, maybe a green "Approve". What you do not get is the work a Fiori designer does first:

- Who is the user, and what is the one task this screen serves?
- Which floorplan fits that task: a worklist, a list report, an object page?
- Where does the primary action go, and what happens when it fails?
- Which of these choices did the guidelines decide, and which did someone guess?

The agent also cannot read SAP's Fiori design guidelines: the website refuses automated access. So it guesses, and cites pages it never read.

| Skill | Use it when | What you get |
|---|---|---|
| **[prototype-ui5](./prototype-ui5/SKILL.md)** | A team needs to design SAP Fiori screens before building them | A clickable SAPUI5 prototype with fake data, checked in a browser, and a `DESIGN.md` where every decision cites the guideline section it came from |

---

## prototype-ui5: design Fiori screens by conversation

A prototype is throwaway code that answers a design question. The code is thrown away; the answers, written in `DESIGN.md`, are what the team keeps.

- **It asks before it builds.** The agent pins down the user role, the task and the decision the prototype must settle. It asks only the questions whose answer changes the design, and writes everything else down as an assumption.
- **Every decision has a source.** The skill ships SAP's Fiori design guidelines as Markdown (an unmodified Apache-2.0 snapshot) with an index of 113 topics. The agent reads the section it needs and cites it as `fiori/<file>:<line>`, plus a link you can open in your browser. A decision with no source says so.
- **It runs in a real browser.** The agent builds the screens with real SAPUI5 controls and fake data, then opens the app with Playwright and walks the flow: every navigation path, a deep link to each screen, a narrow screen, keyboard only, the empty and error states. What it could not check, it reports as not checked.
- **You click through it.** The prototype is a real flow (list, row, object page, back), with a floating bar to jump to any screen and to switch between design variants. Each screen and each variant has its own link.
- **Variants only when they answer a question.** By default the agent builds one design. It builds two or three only when a real design question is open, and they must differ in structure, not in color. When you pick one, it becomes the screen's only design.
- **Your approval is precise.** "Approved" accepts the design decisions. Each assumption stays an assumption until you answer it.
- **A handoff the team can build from.** Screens, navigation, fields, rules, error cases, acceptance scenarios and candidate OData entities, each marked confirmed, assumed or proposed. When the target is CAP or Fiori Elements, the agent reads SAP's current CAP and Fiori tools docs (their `llms.txt` indexes) for the annotation and service hypotheses.

It never connects to an SAP system and never uses credentials. The prototype is a reference for the build team, not a start for production code.

### What it needs

- Node.js (for `npx http-server`) or Python, to serve the prototype. The SAPUI5 runtime loads from SAP's CDN, so there is no `npm install`.
- Playwright or another browser tool, so the agent can check the running app. Without one, it asks you to check and says what it could not verify.
- Optional: the [UI5 MCP server](https://github.com/UI5/mcp-server) for live API lookups.

To refresh the bundled guidelines, run `python scripts/refresh_fiori.py` from the skill folder (standard library only).
