# Lint Debt Assessment and Remediation Plan (`docs/LINT-DEBT.md`)

Use this guide **only** when `npm run lint` in step 6 reveals existing debt in legacy code. Goal: keep the gate green **without opening a loophole for new code** and document a concrete reduction plan.

## 1. Measure actual debt

Run from the repository root and capture exact counts:

```bash
# ESLint by rule and file
npx eslint . -f json -o .artifacts/eslint-debt.json || true
node -e '
  const r = JSON.parse(require("fs").readFileSync(".artifacts/eslint-debt.json", "utf8"));
  const byRule = {}, byFile = {};
  for (const f of r) {
    const rel = f.filePath.replace(process.cwd() + "/", "");
    for (const m of f.messages) {
      if (!m.ruleId) continue;
      byRule[m.ruleId] = (byRule[m.ruleId] || 0) + 1;
      (byFile[m.ruleId] ??= new Set()).add(rel);
    }
  }
  for (const [rule, count] of Object.entries(byRule).sort((a, b) => b[1] - a[1])) {
    console.log(`${count}\t${byFile[rule].size} files\t${rule}`);
  }
'

# Duplication (jscpd)
npx jscpd webapp --reporters json --output .artifacts/jscpd-debt || true

# XML views/fragments over 500 lines
node scripts/check-xml-size.mjs || true

# Existing suppressions (hidden debt)
grep -rnE "eslint-disable|jscpd:ignore-start|@ts-ignore|@ts-nocheck" webapp srv db 2>/dev/null | wc -l
```

## 2. Isolate debt without weakening new code

1. **Flip zero debt:** every rule with **0 findings** stays `error` in the main block of `eslint.config.mjs`.
2. **Security and sinks are never relaxed:** `no-eval`, `no-implied-eval`, `no-new-func`, `no-script-url`, `no-restricted-properties` (`innerHTML`, etc.), and `no-empty` remain `error` everywhere (fix now or add a justified inline exception).
3. **Per-file isolation (`overrides`):** for shape/logic rules with legacy debt, keep `error` in the main block and append an `overrides` block at the end of `eslint.config.mjs` listing **only the offending files** with ceilings and `// debt:` comments:
    ```js
    // debt: legacy files tracked in docs/LINT-DEBT.md (do not add new files here)
    {
      files: ["webapp/controller/Main.controller.js"],
      rules: {
        // debt: current complexity 24 (steps: 25 -> 15 -> 10)
        "complexity": ["error", { "max": 25, "variant": "modified" }],
        // debt: 680 non-blank lines (steps: 700 -> 500)
        "max-lines": ["error", { "max": 700, "skipBlankLines": true, "skipComments": true }]
      }
    }
    ```
4. **Duplication ratchet (`jscpd`):** set `"threshold"` in `.jscpd.json` to the current percentage rounded up by 0.1% (e.g. `4.2%` → `4.3`), and record the exact clone count in `docs/LINT-DEBT.md`.
5. **XML ratchet (`scripts/check-xml-size.mjs`):** record each view/fragment over 500 lines in `LEGACY_CEILING` at its current line count; the script fails if it grows or if it drops to ≤ 500 without removing the entry.

## 3. Template: `docs/LINT-DEBT.md`

Create `docs/LINT-DEBT.md` populated with the measured numbers from section 1:

```markdown
# LINT-DEBT.md — Static Quality Debt Remediation Plan

> Measured on: <YYYY-MM-DD> | Commit: `<short SHA>`
> Golden rule: all new code meets the end-state gate (`eslint --max-warnings 0`, `jscpd`, `max-lines <= 500`, `complexity <= 10`). No new file enters the debt `overrides`.

## 1. Measured inventory

### ESLint (by rule)

| Rule     | Findings | Files | Class                       | Phase         |
| -------- | -------: | ----: | --------------------------- | ------------- |
| `<rule>` |    `<N>` | `<M>` | `<Security / Flow / Shape>` | `<1 / 2 / 3>` |

### God files and complexity (top offenders)

| File                          | Non-blank lines | Max complexity | Ceiling steps           |
| ----------------------------- | --------------: | -------------: | ----------------------- |
| `webapp/controller/<File>.js` |           `<N>` |          `<C>` | `<e.g. 25 -> 15 -> 10>` |

### Duplication (`jscpd`) and suppressions

- Current clones: `<N>` blocks (`<X.Y>%` — `threshold` locked at `<X.Z>` in `.jscpd.json`).
- Existing suppressions (`eslint-disable`, `jscpd:ignore-start`, `@ts-ignore`): `<N>`.

## 2. Fix recipes by class

- **Security / Sinks:** replace `innerHTML` with declarative binding or UI5 controls; handle errors with `sap/base/Log` + `MessageBox` (never empty `catch`).
- **Control flow (`curly`, `no-else-return`, `no-nested-ternary`, `no-param-reassign`, `no-shadow`):** use guard clauses (early returns), avoid parameter mutation, and rename shadowed variables.
- **Duplication (`jscpd`):** if the blocks represent the **same rule**, extract a pure function/module under `webapp/util/` or `webapp/model/` with a QUnit test (**seen red**); if they are distinct rules that merely look alike, keep them separate with `jscpd:ignore-start` + reason.
- **Shape (god files and complexity):** split along real responsibilities (aligned with **thin controller** in `docs/CODING.md`) — extract formatting, validation, payload mapping, and state logic into pure testable modules in `webapp/model/` and `webapp/util/`, and split XML god views into cohesive fragments in `webapp/view/fragments/`. Avoid artificial helpers created solely to lower a number.

## 3. Execution phases (no fixed dates; one small PR per slice)

### Phase 1 — Mechanical and control-flow fixes (cheap)

- Target: flow rules (`curly`, `no-var`, `prefer-const`, `no-else-return`, `radix`, `no-console` → `sap/base/Log`).
- Done when: each rule is removed from `overrides` in `eslint.config.mjs` as soon as it reaches 0; `npm run lint && npm test && npm run build` passes.

### Phase 2 — Duplication (`jscpd`)

- Target: reduce clones from `<N>` to `0` (or justified exceptions).
- Done when: `"threshold"` in `.jscpd.json` is lowered on every PR until `0`.

### Phase 3 — Breaking down god files and complexity (ceiling in steps)

- Target: lower ceilings in `eslint.config.mjs` `overrides` and `LEGACY_CEILING` in `scripts/check-xml-size.mjs` one file per PR, accompanied by QUnit tests for extracted modules.
- Done when: every `// debt:` block is removed from `eslint.config.mjs`, `LEGACY_CEILING` is empty, and this file is deleted.
```
