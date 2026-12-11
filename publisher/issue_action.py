#!/usr/bin/env python3
"""Turn a review issue opened from the dashboard into a review.py command.

The dashboard (muse/index.html) opens a pre-filled GitHub issue. Wayne presses "Submit new issue";
the workflow .github/workflows/review-action.yml then runs this script. Only issues opened by
the repo owner are acted on (checked in the workflow AND here). No token is ever in the page.

Issue body format (lines "key: value"; the note may span several lines after "note:"):
    action: approve | manual | changes | note | unapprove | posted
    post: <queue folder name>
    at: 2026-12-15T03:00:00-05:00      (approve only)
    url: https://www.instagram.com/... (posted, optional)
    note: free text
"""
from __future__ import annotations

import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import review  # noqa: E402

OWNER = "wade-ETINS"
TITLE_PREFIX = "[CHS review]"
ACTIONS = {"approve", "manual", "changes", "note", "unapprove", "posted"}
POST_RE = re.compile(r"^[0-9a-z][0-9a-z-]{2,80}$")


def parse(body: str) -> dict:
    out, key = {}, None
    for line in (body or "").replace("\r", "").split("\n"):
        m = re.match(r"^(action|post|at|url|note):\s?(.*)$", line.strip())
        if m:
            key = m.group(1)
            out[key] = m.group(2).strip()
        elif key == "note" and line.strip() and not line.startswith("---"):
            out["note"] += "\n" + line.strip()
        elif line.startswith("---"):
            key = None
    return out


def to_args(f: dict) -> list[str]:
    action, post = f.get("action", ""), f.get("post", "")
    if action not in ACTIONS:
        raise SystemExit(f"unknown action {action!r}")
    if not POST_RE.match(post):
        raise SystemExit(f"bad post name {post!r}")
    note = (f.get("note") or "")[:1500]
    if action == "approve":
        if not f.get("at"):
            raise SystemExit("approve needs at: <time>")
        return ["approve", post, "--by", "Wayne", "--at", f["at"]]
    if action == "manual":
        return ["approve", post, "--by", "Wayne", "--manual"]
    if action == "changes":
        if not note:
            raise SystemExit("changes needs a note")
        return ["request-changes", post, "--by", "Wayne", "--note", note]
    if action == "note":
        if not note:
            raise SystemExit("note is empty")
        return ["note", post, "--by", "Wayne", "--text", note]
    if action == "unapprove":
        return ["unapprove", post, "--by", "Wayne", "--note", note or "Wayne took it back"]
    url = f.get("url", "")
    return ["manual-posted", post, "--by", "Wayne"] + (["--url", url] if url else [])


def main() -> int:
    author = os.environ.get("ISSUE_AUTHOR", "")
    title = os.environ.get("ISSUE_TITLE", "")
    if author.lower() != OWNER.lower():
        print(f"ignored: issue by {author!r}, only {OWNER} can review")
        return 2
    if not title.startswith(TITLE_PREFIX):
        print("ignored: not a review issue")
        return 2
    args = to_args(parse(os.environ.get("ISSUE_BODY", "")))
    print("running: review.py", " ".join(a if " " not in a else repr(a) for a in args))
    return review.main(args)


if __name__ == "__main__":
    sys.exit(main())
