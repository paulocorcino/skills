# Bookmarks

Each file in this folder is a list of skill folders on GitHub, one URL per
line. [gh-get](https://github.com/paulocorcino/gh-get) reads a list and
downloads every folder in it, so one command installs a whole set of skills.

## The bookmarks

| Bookmark | What you get |
| --- | --- |
| `corcino-skills-base` | My code review skill and the staged plan for chains of subagents. |
| `corcino-skills-database` | Adopt, audit, model, set up and sync a database schema. |
| `design-system-skills` | Brand, visual direction, design system, forms, onboarding and UX research (rampstackco). |
| `pocock-skills-base` | Matt Pocock's base set: grilling, handoff, domain modeling, TDD, research, specs and tickets. |
| `security-skills` | OWASP review for web apps, APIs and LLM agents. |
| `software-architecture-skills` | Component boundaries, architecture risk, availability, ADRs, tradeoffs and service decomposition. |
| `strategy-skills` | Roadmap planning and OKR design (rampstackco). |

## Install gh-get

Linux or macOS:

```sh
curl -fsSL https://raw.githubusercontent.com/paulocorcino/gh-get/main/scripts/install.sh | sh
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/paulocorcino/gh-get/main/scripts/install.ps1 | iex
```

The script downloads the latest release, checks its checksum, then copies gh-get to a folder in your user profile and adds it to your
`PATH`. Open a new terminal and check with `gh-get --version`.

## Use a bookmark

Go to the folder where your agent reads skills (for Claude Code, `.claude/skills`
in the project or `~/.claude/skills`) and pass the bookmark URL to `-F`:

```sh
cd .claude/skills
gh-get -F https://github.com/paulocorcino/skills/blob/main/bookmark/pocock-skills-base
```

Each skill lands in its own folder there. To pull newer versions later, run
the same command with `update`:

```sh
gh-get update -F https://github.com/paulocorcino/skills/blob/main/bookmark/pocock-skills-base
```

`update` only replaces files that gh-get installed, so your own files in the
skills folder stay. Without a GitHub token you get 60 API requests per hour;
if you hit the limit, run `gh auth login` or set `GITHUB_TOKEN`.
