# Templates: CI, Security, and GitHub Governance

Replace `<SHA> # vX.Y.Z`, `<vX.Y.Z>`, and `@OWNER` with the values resolved in steps 2 and 3.

## `.github/workflows/ci.yml`

```yaml
name: CI
on:
    pull_request:
    push:
        branches: [main]
permissions:
    contents: read
concurrency:
    group: ci-${{ github.ref }}
    cancel-in-progress: true
jobs:
    lint-build:
        name: Lint & UI5 Build
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@<SHA> # vX.Y.Z
            - uses: actions/setup-node@<SHA> # vX.Y.Z
              with:
                  node-version-file: .nvmrc
                  cache: npm
            - run: npm ci
            - run: npm run lint
            - run: npx playwright install --with-deps chromium # only when npm test uses the Playwright driver
            - run: npm test --if-present
            - run: npm run build
    audit:
        name: Dependency Security Audit
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@<SHA> # vX.Y.Z
            - uses: actions/setup-node@<SHA> # vX.Y.Z
              with:
                  node-version-file: .nvmrc
                  cache: npm
            - run: npm ci --ignore-scripts
            - run: npm run audit:deps
```

## `.github/workflows/security.yml`

```yaml
name: Security
on:
    pull_request:
    push:
        branches: [main]
    schedule:
        - cron: "0 8 * * 1" # Monday 08:00 UTC
    workflow_dispatch:
permissions:
    contents: read
jobs:
    gitleaks:
        name: Secret Scan (Gitleaks)
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@<SHA> # vX.Y.Z
              with:
                  fetch-depth: 0
            - name: Gitleaks (OSS, no license)
              run: |
                  docker run --rm -v "$PWD:/repo" ghcr.io/gitleaks/gitleaks:<vX.Y.Z> \
                    git /repo --redact --verbose --exit-code 1
```

## `.github/workflows/changelog.yml`

```yaml
name: Changelog
on:
    pull_request:
        types: [opened, synchronize, reopened, labeled, unlabeled]
permissions:
    contents: read
jobs:
    fragment:
        name: Changelog Fragment
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@<SHA> # vX.Y.Z
              with:
                  fetch-depth: 0
            - name: Require fragment in changelog.d/ (or no-changelog label)
              env:
                  BASE_REF: ${{ github.base_ref }}
                  SKIP: ${{ contains(github.event.pull_request.labels.*.name, 'no-changelog') || github.actor == 'dependabot[bot]' }}
              run: |
                  if [ "$SKIP" = "true" ]; then echo "Exempt (no-changelog label or Dependabot)"; exit 0; fi
                  if git diff --name-only --diff-filter=A "origin/$BASE_REF...HEAD" \
                     | grep -Eq '^changelog\.d/[^/]+\.(added|changed|fixed|security|deprecated|removed)\.md$'; then
                    echo "Changelog fragment found"
                  else
                    echo "::error::Add changelog.d/<id>.<type>.md or apply the no-changelog label"; exit 1
                  fi
```

## `.gitleaksignore`

```
# Only fingerprints of VERIFIED false positives.
# Format: <fingerprint>  # generic reason (e.g. "sample value in unit test")
# Describe only the generic reason — omit the actual secret value or variable name so this file does not trigger the scanner.
```

## `.github/dependabot.yml`

```yaml
version: 2
updates:
    - package-ecosystem: npm
      directory: /
      schedule:
          interval: weekly
          day: monday
          time: "08:00"
          timezone: UTC
      cooldown:
          default-days: 7
      open-pull-requests-limit: 10
      groups:
          dev-minor-patch:
              dependency-type: development
              update-types: [minor, patch]
    - package-ecosystem: github-actions
      directory: /
      schedule:
          interval: weekly
          day: monday
          time: "08:00"
          timezone: UTC
      groups:
          actions:
              patterns: ["*"]
```

Note: Dependabot does not track MCP server versions in `.mcp.json`/`opencode.json` (update manually via PR).

## `.github/CODEOWNERS`

Remove lines for files that do not exist and will not be created in this repository:

```
/.github/              @OWNER
/package.json          @OWNER
/package-lock.json     @OWNER
/ui5*.yaml             @OWNER
/webapp/manifest.json  @OWNER
/.gitleaksignore       @OWNER
/eslint.config.mjs     @OWNER
/ui5lint.config.mjs    @OWNER
/.jscpd.json           @OWNER
/AGENTS.md             @OWNER
/.mcp.json             @OWNER
/opencode.json         @OWNER
/mta.yaml              @OWNER
/docs/TESTING.md       @OWNER
/docs/CODING.md        @OWNER
/docs/LINT-DEBT.md     @OWNER
/docs/adr/             @OWNER
/scripts/              @OWNER
```

## `.github/pull_request_template.md`

```markdown
## What changed

<!-- summary and motivation -->

## Checklist

- [ ] `npm run lint`, `npm test`, and `npm run build` pass; app verified locally
- [ ] No deprecated APIs or synchronous loading (`ui5lint`)
- [ ] New tests meet `docs/TESTING.md` definition of done (mutation seen red and recorded in commit)
- [ ] Only released APIs and services; any exception to Clean Core Level A has an ADR (`docs/CODING.md`)
- [ ] New UI texts placed in `i18n` (no hardcoded strings in views)
- [ ] No secrets, sensitive internal URLs, or credentials in the diff
- [ ] New dependencies justified (license and maintenance verified)
- [ ] Fragment in `changelog.d/` or `no-changelog` label applied
- [ ] AI-generated changes reviewed line by line
```
