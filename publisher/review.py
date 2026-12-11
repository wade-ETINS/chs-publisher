#!/usr/bin/env python3
"""Common Health Sense: review helper for an AI assistant (MUSE) and for Wayne.

Python standard library only. Run from the repo root.

Commands
  status   [--json]                          List every post with its status, time and checks,
                                             and rebuild muse/status.json (the dashboard data).
  note     <post> --text "..." [--by MUSE]   Add a review note (MUSE's findings). Changes no status.
  request-changes <post> --note "..."        Send a post back for changes (status changes_requested).
  approve  <post> --by Wayne [--at ISO]      Approve a post for auto-publishing. ONLY when Wayne
                                             himself said so. Refused if the checks have errors.
  unapprove <post> --note "..."              Take an approved post off the schedule (back to draft).
  manual-posted <post> --url <IG link>       Wayne posted it himself from the IG app: record the link.

<post> is the folder name under queue/ (e.g. 2026-12-09-hard-water-ep05) or the post id
(e.g. hard-water-ep05).

After a change: git add queue muse && git commit && git push (the dashboard updates when
GitHub Pages rebuilds, about 1 minute).
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ig_publish as ig  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
QUEUE = ROOT / "queue"
STATUS_FILE = ROOT / "muse" / "status.json"
APPROVERS = {"wayne"}  # only Wayne's review approves a post
TORONTO = "America/Toronto"


def now_iso() -> str:
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")


def find_post(name: str, queue: Path = QUEUE) -> Path:
    d = queue / name
    if (d / "post.json").is_file():
        return d
    hits = [p for p in sorted(queue.iterdir()) if (p / "post.json").is_file()
            and ig.load_post(p).get("id") == name]
    if len(hits) == 1:
        return hits[0]
    raise SystemExit(f"post {name!r} not found in {queue} (use the folder name or the post id)")


def save(post_dir: Path, post: dict):
    (post_dir / "post.json").write_text(json.dumps(post, indent=2, ensure_ascii=False) + "\n",
                                        encoding="utf-8")


def add_history(post: dict, by: str, action: str, text: str = ""):
    post.setdefault("review_log", []).append(
        {"at": now_iso(), "by": by, "action": action, **({"text": text} if text else {})})


def permalink(post: dict) -> str | None:
    return (post.get("result") or {}).get("permalink") or post.get("permalink")


def stage(post: dict, now: dt.datetime) -> str:
    """Plain-language state for the dashboard."""
    s = post.get("status")
    if s == "posted":
        return "posted"
    if s == "failed":
        return "failed"
    if s in ("approved", "queued"):
        at = post.get("publish_at")
        try:
            if at and ig.parse_time(at) <= now:
                return "due"  # will go out on the next publisher check
        except ValueError:
            pass
        return "scheduled"
    if s == "changes_requested":
        return "changes_requested"
    return "needs_review"


def summary(post_dir: Path, now: dt.datetime) -> dict:
    post = ig.load_post(post_dir)
    if post.get("status") == "posted":
        errors, warnings = [], []  # already live; rules may have changed since
    else:
        errors, warnings = ig.validate(post_dir, post)
    rel = post_dir.relative_to(ROOT).as_posix() if post_dir.is_relative_to(ROOT) else post_dir.name
    media = [{"src": f"{rel}/{m['file']}", "alt": m.get("alt_text", "")} for m in post.get("media", [])]
    video = post.get("video") or {}
    return {
        "folder": post_dir.name,
        "path": rel,
        "id": post.get("id"),
        "series": post.get("series"),
        "episode": post.get("episode"),
        "title": post.get("title"),
        "type": post.get("type"),
        "status": post.get("status"),
        "stage": stage(post, now),
        "publish_at": post.get("publish_at"),
        "approved_by": post.get("approved_by"),
        "approved_at": post.get("approved_at"),
        "permalink": permalink(post),
        "posted_manually": bool((post.get("result") or {}).get("manual")),
        "caption": post.get("caption", ""),
        "hashtags": post.get("hashtags", []),
        "full_caption": ig.full_caption(post) if post.get("caption") else "",
        "media": media,
        "video": {"src": f"{rel}/{video['file']}",
                  "cover": f"{rel}/{video['cover']}" if video.get("cover") else None} if video.get("file") else None,
        "ai_label": post.get("ai_label"),
        "sources": post.get("sources", []),
        "voiceover": post.get("voiceover"),
        "note": post.get("note"),
        "review_note": post.get("review_note"),
        "review_log": post.get("review_log", []),
        "publish_errors": post.get("errors", []),
        "checks": {"errors": errors, "warnings": warnings},
    }


def build_status(queue: Path = QUEUE, out: Path | None = STATUS_FILE) -> dict:
    now = dt.datetime.now(dt.timezone.utc)
    posts = [summary(p, now) for p in sorted(queue.iterdir()) if (p / "post.json").is_file()]
    counts: dict[str, int] = {}
    for p in posts:
        counts[p["stage"]] = counts.get(p["stage"], 0) + 1
    data = {
        "generated_at": now.isoformat(timespec="seconds"),
        "time_zone": TORONTO,
        "account": "@common.health.sense",
        "publisher": "GitHub Actions 'Publish approved IG posts', weekdays ~3 AM Toronto",
        "counts": counts,
        "posts": posts,
    }
    if out:
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return data


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--queue", default=str(QUEUE), help=argparse.SUPPRESS)
    ap.add_argument("--out", default=str(STATUS_FILE), help=argparse.SUPPRESS)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("status"); s.add_argument("--json", action="store_true")
    n = sub.add_parser("note"); n.add_argument("post"); n.add_argument("--text", required=True)
    n.add_argument("--by", default="MUSE")
    r = sub.add_parser("request-changes"); r.add_argument("post"); r.add_argument("--note", required=True)
    r.add_argument("--by", default="Wayne")
    a = sub.add_parser("approve"); a.add_argument("post"); a.add_argument("--by", required=True)
    a.add_argument("--at", help="publish time, ISO with offset, e.g. 2026-12-15T03:00:00-05:00")
    u = sub.add_parser("unapprove"); u.add_argument("post"); u.add_argument("--note", required=True)
    u.add_argument("--by", default="Wayne")
    m = sub.add_parser("manual-posted"); m.add_argument("post"); m.add_argument("--url", required=True)
    m.add_argument("--by", default="Wayne")
    args = ap.parse_args(argv)
    queue, out = Path(args.queue), Path(args.out)

    if args.cmd == "status":
        data = build_status(queue, out)
        if args.json:
            print(json.dumps(data, indent=2, ensure_ascii=False))
            return 0
        print(f"{len(data['posts'])} posts  ({', '.join(f'{k}: {v}' for k, v in sorted(data['counts'].items()))})")
        for p in data["posts"]:
            e, w = len(p["checks"]["errors"]), len(p["checks"]["warnings"])
            print(f"- {p['folder']:<36} {p['stage']:<18} {p['publish_at'] or '-':<26} "
                  f"errors {e} warnings {w}  {p['permalink'] or ''}")
        print(f"wrote {out}")
        return 0

    d = find_post(args.post, queue)
    post = ig.load_post(d)

    if args.cmd == "note":
        post["review_note"] = args.text
        add_history(post, args.by, "note", args.text)
    elif args.cmd == "request-changes":
        if post.get("status") == "posted":
            raise SystemExit("already posted; nothing to change")
        post["status"] = "changes_requested"
        post["review_note"] = args.note
        add_history(post, args.by, "request-changes", args.note)
    elif args.cmd == "approve":
        if args.by.strip().lower() not in APPROVERS:
            raise SystemExit("refused: only Wayne approves posts (use --by Wayne, and only when he said so)")
        if post.get("status") == "posted":
            raise SystemExit("already posted")
        if args.at:
            try:
                ig.parse_time(args.at)
            except ValueError:
                raise SystemExit("--at must be ISO 8601 with offset, e.g. 2026-12-15T03:00:00-05:00")
            post["publish_at"] = args.at
        if not post.get("publish_at"):
            raise SystemExit("no publish time: add --at 2026-12-15T03:00:00-05:00")
        post["status"], post["approved_by"] = "approved", "Wayne"
        post["approved_at"] = dt.date.today().isoformat()
        errors, warnings = ig.validate(d, post)
        if errors:
            for e in errors:
                print("ERROR:", e)
            raise SystemExit("refused: fix the errors above first (nothing was changed)")
        for w in warnings:
            print("warning:", w)
        add_history(post, "Wayne", "approve", f"publish_at {post['publish_at']}")
    elif args.cmd == "unapprove":
        if post.get("status") not in ("approved", "queued"):
            raise SystemExit(f"status is {post.get('status')!r}, not approved")
        post["status"] = "draft"
        post["review_note"] = args.note
        add_history(post, args.by, "unapprove", args.note)
    elif args.cmd == "manual-posted":
        if not args.url.startswith("https://www.instagram.com/"):
            raise SystemExit("--url must be the post's Instagram link (https://www.instagram.com/...)")
        post["status"] = "posted"
        post["result"] = {"manual": True, "permalink": args.url, "published_at": now_iso()}
        add_history(post, args.by, "manual-posted", args.url)

    save(d, post)
    build_status(queue, out)
    print(f"{d.name}: status {post.get('status')}; wrote {out}")
    print("Next: git add queue muse && git commit -m '...' && git push")
    return 0


if __name__ == "__main__":
    sys.exit(main())
