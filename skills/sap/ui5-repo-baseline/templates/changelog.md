# Template: `changelog.d/` and `scripts/changelog.mjs`

One fragment per PR avoids merge conflicts in `CHANGELOG.md`. If the user indicated an existing convention (question 6), follow it instead.

## `changelog.d/README.md`
```markdown
# changelog.d

Every PR with a user-visible change adds **one fragment** here instead of editing `CHANGELOG.md`.

Filename: `<id>.<type>.md`
- `<id>`: PR or issue number, or a short slug (`142`, `cost-center-filter`).
- `<type>`: `added` | `changed` | `fixed` | `security` | `deprecated` | `removed`.

Content: 1 to 3 lines written for app users (not developers). Example:
`Cost center filter added to the purchase order list.`

PRs without a fragment require the `no-changelog` label (internal refactors, CI, docs). Dependabot PRs are exempt.

On release: follow [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH` — breaking → `MAJOR`, backward-compatible feature → `MINOR`, bug fix/security → `PATCH`) and run `npm run changelog -- <version>` (e.g. `1.2.0`), which merges fragments into the top of `CHANGELOG.md` (Keep a Changelog format) and deletes the fragments.
```

## `scripts/changelog.mjs`
```js
import { readdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";

const version = process.argv[2];
const semverRe = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
if (!version || !semverRe.test(version)) {
  console.error("usage: npm run changelog -- <SemVer version, e.g. 1.2.0> (https://semver.org/)");
  process.exit(1);
}
const dir = "changelog.d";
const order = ["security", "added", "changed", "deprecated", "removed", "fixed"];
const titles = { security: "Security", added: "Added", changed: "Changed", deprecated: "Deprecated", removed: "Removed", fixed: "Fixed" };
const re = /^(.+)\.(security|added|changed|deprecated|removed|fixed)\.md$/;
const files = readdirSync(dir).filter((f) => re.test(f));
if (!files.length) { console.error("No fragments found in changelog.d/"); process.exit(1); }
const groups = {};
for (const f of files) {
  const type = f.match(re)[2];
  (groups[type] ??= []).push(readFileSync(join(dir, f), "utf8").trim().replace(/\s*\n\s*/g, " "));
}
const date = new Date().toISOString().slice(0, 10);
let section = `## [${version}] - ${date}\n`;
for (const t of order) {
  if (groups[t]) section += `\n### ${titles[t]}\n${groups[t].map((l) => `- ${l}`).join("\n")}\n`;
}
const file = "CHANGELOG.md";
const header = "# Changelog\n\nFormat: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) | Versioning: [Semantic Versioning](https://semver.org/).\n";
const current = existsSync(file) ? readFileSync(file, "utf8").replace(header, "").trimStart() : "";
writeFileSync(file, `${header}\n${section}\n${current}`.trimEnd() + "\n");
for (const f of files) rmSync(join(dir, f));
console.log(`CHANGELOG.md updated with ${files.length} fragment(s).`);
```

If an existing `CHANGELOG.md` uses a different format, preserve its existing content below the new header. Scratch-directory validation of the script happens in step 6.
