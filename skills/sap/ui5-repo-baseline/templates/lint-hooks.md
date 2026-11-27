# Templates: Lint, Complexity, Duplication, Hooks, and Environment

Apply **additively** (merge into existing files).

## `.nvmrc`

```
22
```

Use the active Node LTS (e.g. `22` or `24`) and add `"engines": { "node": ">=22" }` to `package.json`.

## `package.json` (merge)

Keep existing scripts without duplicating `build`, `start`, or `test`:

```json
{
    "scripts": {
        "lint": "npm run lint:js && npm run lint:ui5 && npm run lint:dup && npm run lint:xml-size",
        "lint:js": "eslint . --max-warnings 0",
        "lint:ui5": "ui5lint",
        "lint:dup": "jscpd webapp",
        "lint:xml-size": "node scripts/check-xml-size.mjs",
        "audit:deps": "npm audit --audit-level=high",
        "format": "prettier --write .",
        "changelog": "node scripts/changelog.mjs",
        "sap:discover": "node scripts/sap-discover.mjs",
        "prepare": "husky"
    },
    "lint-staged": {
        "*.{js,mjs,ts}": ["eslint --max-warnings 0", "prettier --write"],
        "*.{json,yaml,yml,md,css}": ["prettier --write"]
    }
}
```

XML views stay out of `lint-staged`: Prettier has no XML parser by default, so a `*.xml` glob makes the first commit touching a view fail in the hook.

- In CAP repos, include `srv db` in `lint:dup` (e.g. `"jscpd webapp srv db"`). In TypeScript repos, append `&& npx tsc --noEmit` to `lint`. If there are no XML views/fragments, omit `lint:xml-size`.
- If `build` is missing, add `"build": "ui5 build --clean-dest"`.
- `devDependencies` (with exact versions from step 3): `@ui5/cli` (≥4), `@ui5/linter`, `@sap/ux-ui5-tooling` (if the project already uses Fiori tools), `eslint`, `@eslint/js`, `eslint-plugin-security`, `globals`, `jscpd`, `husky`, `lint-staged`, `ui5-test-runner` + `playwright` (headless tests, see `templates/TESTING.md`), and (if Prettier/Commitlint = yes) `prettier`, `@commitlint/cli`, `@commitlint/config-conventional`. TS mode: `typescript-eslint`.
- If `@ui5/cli` is on v3, upgrade to v4 and update `specVersion` in `ui5*.yaml` to ≥ `"4.0"` where needed. Preserve existing security `overrides`.

## `eslint.config.mjs`

```js
import js from "@eslint/js";
import globals from "globals";
import security from "eslint-plugin-security";

export default [
    {
        ignores: [
            "dist/**",
            "node_modules/**",
            "coverage/**",
            "**/*.min.js",
            "webapp/localService/**",
            "webapp/test/**/libs/**"
        ]
    },
    js.configs.recommended,
    security.configs.recommended,
    {
        files: ["webapp/**/*.js"],
        linterOptions: {
            reportUnusedDisableDirectives: "error"
        },
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "script",
            globals: { ...globals.browser, sap: "readonly" }
        },
        rules: {
            // Security & sinks (always blocking)
            "no-eval": "error",
            "no-implied-eval": "error",
            "no-new-func": "error",
            "no-script-url": "error",
            "no-restricted-properties": [
                "error",
                { property: "innerHTML", message: "Use declarative binding or UI5 controls instead of innerHTML." },
                { property: "outerHTML", message: "Use declarative binding or UI5 controls instead of outerHTML." },
                { property: "insertAdjacentHTML", message: "Use UI5 controls instead of insertAdjacentHTML." },
                { object: "document", property: "write", message: "Use UI5 controls instead of document.write." }
            ],
            "security/detect-object-injection": "warn",
            "security/detect-non-literal-regexp": "warn",
            // Shape: complexity and anti-god files (see docs/CODING.md)
            complexity: ["error", { max: 10, variant: "modified" }],
            "max-depth": ["error", 3],
            "max-params": ["error", 4],
            "max-lines": ["error", { max: 500, skipBlankLines: true, skipComments: true }],
            // Logic & control flow
            "no-empty": ["error", { allowEmptyCatch: false }],
            eqeqeq: ["error", "smart"],
            curly: ["error", "all"],
            "no-shadow": "error",
            "no-param-reassign": "error",
            "no-nested-ternary": "error",
            "no-else-return": ["error", { allowElseIf: false }],
            radix: "error",
            "prefer-const": "error",
            "no-var": "error",
            "no-console": "error"
        }
    },
    {
        files: ["webapp/test/**/*.js"],
        languageOptions: { globals: { ...globals.browser, ...globals.qunit, sap: "readonly", sinon: "readonly" } },
        rules: {
            "max-lines": "off"
        }
    },
    {
        files: ["*.{js,mjs,cjs}", "scripts/**/*.mjs", "srv/**/*.js", "db/**/*.js"],
        languageOptions: { sourceType: "module", globals: globals.node }
    }
];
```

- `max-params` also counts the `sap.ui.define` factory, whose parameters mirror the dependency array. A module with more than 4 dependencies takes `// eslint-disable-next-line max-params -- AMD factory mirrors sap.ui.define dependencies` on the factory line; record this convention in `docs/CODING.md`.
- If `security/detect-object-injection` or `security/detect-non-literal-regexp` has 0 findings, raise it to `error`; if it is pure noise in this repo, turn it off with an inline reason (avoid leaving `warn` under `--max-warnings 0`).
- If a legacy `.eslintrc*` exists, migrate relevant rules, remove the old file, and report it.
- If legacy code has debt on shape/logic rules, **keep the rule as `error` globally** and isolate only the offending files in an `overrides` block per `templates/lint-debt.md`.

## `ui5lint.config.mjs`

```js
export default {
    ignores: [
        "webapp/test/**",
        "webapp/localService/**"
        // LEGACY MODE (UI5 < 1.136, e.g. S/4HANA on-premise): uncomment the line below
        // and remove it once the target is >= 1.136 / manifest v2.
        // "webapp/manifest.json"
    ]
};
```

In legacy mode, also convert bootstrap attributes in `webapp/index.html` to kebab-case (`data-sap-ui-compat-version`, `data-sap-ui-on-init`, `data-sap-ui-resource-roots`) and record in README which UI5 version removes the ignore.

## `.jscpd.json` (static duplication)

```json
{
    "threshold": 0,
    "minTokens": 50,
    "minLines": 5,
    "gitignore": true,
    "reporters": ["console"],
    "ignore": [
        "**/node_modules/**",
        "**/dist/**",
        "**/coverage/**",
        "**/webapp/localService/**",
        "**/webapp/test/**",
        "**/*.min.js",
        "**/*.md"
    ]
}
```

If the repo already has legacy clones, set `threshold` to the current percentage (count ratchet) and record the clones in `docs/LINT-DEBT.md` (`templates/lint-debt.md`).

## `scripts/check-xml-size.mjs` (anti-god views in UI5)

Create when XML views/fragments exist under `webapp/`:

```js
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const MAX_LINES = 500;
// Ratchet for legacy views (may only decrease): { "webapp/view/Example.view.xml": 720 }
const LEGACY_CEILING = {};

function walk(dir, out = []) {
    for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) walk(full, out);
        else if (/\.(view|fragment)\.xml$/.test(entry)) out.push(full);
    }
    return out;
}

let failed = false;
for (const file of walk("webapp")) {
    const key = file.replaceAll("\\", "/");
    const lines = readFileSync(file, "utf8")
        .split("\n")
        .filter((l) => l.trim().length > 0).length;
    const limit = LEGACY_CEILING[key] ?? MAX_LINES;
    if (lines > limit) {
        console.error(`ERROR: ${key} has ${lines} non-blank lines (limit: ${limit})`);
        failed = true;
    } else if (key in LEGACY_CEILING && lines <= MAX_LINES) {
        console.error(`UPDATE RATCHET: ${key} is now at ${lines} lines (<= ${MAX_LINES}); remove from LEGACY_CEILING.`);
        failed = true;
    }
}
if (failed) process.exit(1);
console.log("XML size check OK.");
```

## `.prettierrc.json` and `.prettierignore` (if Prettier = yes)

```json
{ "printWidth": 120, "useTabs": true, "singleQuote": false, "trailingComma": "none" }
```

Match the codebase's existing indentation style (tabs or spaces) to keep diffs clean.

`.prettierignore`:

```
dist
node_modules
coverage
package-lock.json
webapp/localService
CHANGELOG.md
```

## Hooks (`.husky/`)

`.husky/pre-commit`:

```sh
npx lint-staged
if command -v gitleaks >/dev/null 2>&1; then
  gitleaks git --pre-commit --staged --redact --verbose
else
  echo "⚠ gitleaks not installed locally — CI will run the scan. Install: https://github.com/gitleaks/gitleaks"
fi
```

`.husky/commit-msg` (if Commitlint = yes):

```sh
npx --no -- commitlint --edit "$1"
```

`commitlint.config.mjs` (if Commitlint = yes):

```js
export default { extends: ["@commitlint/config-conventional"] };
```

## `.gitignore` (append missing entries)

```
node_modules/
dist/
coverage/
.artifacts/
.env
.env.*
default-env.json
*.mtar
mta_archives/
.opencode/
```
