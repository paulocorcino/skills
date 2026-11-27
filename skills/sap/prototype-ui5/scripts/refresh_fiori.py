"""Refresh the vendored SAP Fiori design guideline references in ../fiori/.

Maintainer tool, run by a human: `python scripts/refresh_fiori.py`. Downloads every file under
references/ of SAP/ai-skills-library skills/sap-fiori-guidelines (Apache-2.0), plus the license,
and stamps fiori/SOURCE.md with the upstream commit and today's date. Standard library only.
"""
import datetime
import json
import pathlib
import re
import urllib.request

REPO = "SAP/ai-skills-library"
PATH = "skills/sap-fiori-guidelines/references"
DEST = pathlib.Path(__file__).resolve().parent.parent / "fiori"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "skill-refresh"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


TOPIC = re.compile(r"^(# (?P<title>.+)|## (?P<id>[a-z0-9-]+)|## (?P<path>.+ > .+))$")


def write_index(names):
    """INDEX.md: every topic start (file:line), so a reader opens one small file, then one section.
    Upstream marks topics three ways: a later '# Title', a '## component-id', or '## Area > Topic > Usage'."""
    out = ["# Fiori guideline topics", "",
           "Topic start lines in the vendored files. Read from the line to the next topic start.", ""]
    for name in names:
        lines = (DEST / name).read_text(encoding="utf-8").splitlines()
        out.append(f"## {name}")
        last = -10
        for no, text in enumerate(lines[1:], start=2):
            m = TOPIC.match(text)
            if not m or no - last <= 3:  # '## Area > Topic' is usually followed by its '# Title'
                continue
            title = m.group("title") or m.group("id") or m.group("path").removesuffix(" > Usage")
            out.append(f"- {title} — {name}:{no}")
            last = no
        out.append("")
    (DEST / "INDEX.md").write_text("\n".join(out), encoding="utf-8")


LINK = re.compile(r"https://[a-z0-9.-]+/design-system/fiori-design-web/(?:v\d+-\d+/)?([a-z0-9/-]+?)/?(?=[)#\s\"'])")


def write_paths(names):
    """PATHS.md: the site paths the snapshot itself links to, collected offline, so citations can
    carry a browser link without anyone fetching the site."""
    paths = set()
    for name in names:
        paths.update(LINK.findall((DEST / name).read_text(encoding="utf-8")))
    out = ["# Fiori guideline site paths", "",
           "Paths linked from the vendored files. Build a link as",
           "`https://www.sap.com/design-system/fiori-design-web/<path>` (latest) or",
           "`https://www.sap.com/design-system/fiori-design-web/v1-<minor>/<path>` (a SAPUI5 release).", ""]
    out += [f"- {p}" for p in sorted(paths)]
    (DEST / "PATHS.md").write_text("\n".join(out) + "\n", encoding="utf-8")


def main():
    commit = json.loads(get(f"https://api.github.com/repos/{REPO}/commits?path={PATH}&per_page=1"))[0]
    sha, date = commit["sha"], commit["commit"]["committer"]["date"][:10]
    listing = json.loads(get(f"https://api.github.com/repos/{REPO}/contents/{PATH}?ref={sha}"))
    names = sorted(item["name"] for item in listing if item["name"].endswith(".md"))

    DEST.mkdir(exist_ok=True)
    for old in DEST.glob("*.md"):
        if old.name not in ("SOURCE.md", "INDEX.md", "PATHS.md"):
            old.unlink()
    for name in names:
        (DEST / name).write_bytes(get(f"https://raw.githubusercontent.com/{REPO}/{sha}/{PATH}/{name}"))
    (DEST / "LICENSE").write_bytes(get(f"https://raw.githubusercontent.com/{REPO}/{sha}/LICENSE"))

    readme = get(f"https://raw.githubusercontent.com/{REPO}/{sha}/{PATH.rsplit('/', 1)[0]}/README.md").decode("utf-8")
    version = (re.search(r"\(v(\d+\.\d+)\)", readme) or [None, "unknown"])[1]
    write_index(names)
    write_paths(names)
    today = datetime.date.today().isoformat()
    (DEST / "SOURCE.md").write_text(
        "# Source\n\n"
        f"Vendored from https://github.com/{REPO}/tree/{sha}/{PATH}\n\n"
        f"- Upstream commit: `{sha}` ({date})\n"
        f"- Guidelines version: {version} (from the upstream README)\n"
        f"- Fetched: {today}\n"
        "- License: Apache-2.0 (`LICENSE`), copyright SAP SE or an SAP affiliate company.\n"
        "- Files are unmodified copies. Refresh with `python scripts/refresh_fiori.py`.\n",
        encoding="utf-8",
    )
    print(f"{len(names)} files from {sha[:7]} ({date}), guidelines {version}, into {DEST}")


if __name__ == "__main__":
    main()
