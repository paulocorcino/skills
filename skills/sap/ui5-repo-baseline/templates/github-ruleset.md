# GitHub Configuration (Step 7)

Present the checklist below and run the `gh` commands **only** after explicit user confirmation and verifying `gh auth status`.

## Manual / target checklist

1. **Settings → Rules → Rulesets → branch ruleset on `main` (Enforcement: Active):**
    - Restrict deletions; Block force pushes.
    - Require PR: 1 approval, dismiss stale approvals, conversation resolution, review from Code Owners.
    - Required status checks (branch up to date): `Lint & UI5 Build`, `Dependency Security Audit`, `Secret Scan (Gitleaks)`, `Changelog Fragment`.
    - No bypass for bots or agents.
2. **Settings → General → Pull Requests:** Squash and merge; Automatically delete head branches.
3. **Settings → Code security:** Dependency graph, Dependabot alerts, Dependabot security updates.
4. **Label:** `no-changelog`.

## Automation via `gh` (with confirmation)

```bash
gh api -X POST repos/OWNER/REPO/rulesets --input - <<'EOF'
{
  "name": "main-protection",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 1,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": true,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true } },
    { "type": "required_status_checks", "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [
          { "context": "Lint & UI5 Build" },
          { "context": "Dependency Security Audit" },
          { "context": "Secret Scan (Gitleaks)" },
          { "context": "Changelog Fragment" } ] } }
  ]
}
EOF
gh api -X PATCH repos/OWNER/REPO -F allow_squash_merge=true -F delete_branch_on_merge=true
gh label create no-changelog --description "PR with no user-visible change" --repo OWNER/REPO
```
