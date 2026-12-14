#!/usr/bin/env python3
"""Common Health Sense: Instagram auto-publisher.

Python standard library only (nothing to install).

Commands
  validate   <post_dir>            Check one post folder against IG + house rules.
  publish    <post_dir> [--dry-run] Publish one approved post now.
  run-queue  <queue_dir> [--dry-run] Publish every approved post whose time has come.
  limit                              Show how many API posts were used in the last 24 h.
  refresh-token --out <file>         Refresh a 60-day Instagram-Login token (no-op for a
                                     never-expiring System User token).

Environment
  IG_ACCESS_TOKEN   System User access token from Meta Business settings
                    (never commit it; GitHub secret).
  IG_USER_ID        Instagram professional account id, e.g. 17841471983961019 (required).
  MEDIA_BASE_URL    Public base URL the repo is served from, e.g.
                    https://<user>.github.io/<repo>   (media must be public for IG to fetch)
  IG_API_VERSION    Optional, default v27.0.
  IG_API_HOST       Optional, default https://graph.facebook.com (Instagram API with
                    unified / Facebook Login for Business). Set https://graph.instagram.com
                    only for an older app that uses Instagram Login.

API reference: developers.facebook.com/documentation/instagram-platform/content-publishing
(Instagram API, unified login: host graph.facebook.com, System User token that never expires.
 New Meta apps can no longer use the Instagram Login setup.)
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

API_HOST = os.environ.get("IG_API_HOST", "https://graph.facebook.com").rstrip("/")
IG_LOGIN_HOST = API_HOST.endswith("graph.instagram.com")
API_VERSION = os.environ.get("IG_API_VERSION", "v27.0")

# ---------------------------------------------------------------- rules
CAPTION_MAX = 2200
HASHTAG_MAX = 5  # house rule (Wayne, 2026-12-07): at most 5 hashtags per post
CAROUSEL_MIN, CAROUSEL_MAX = 2, 20
IMAGE_MAX_BYTES = 8 * 1024 * 1024
RATIO_MIN, RATIO_MAX = 4 / 5, 1.91  # IG feed: 4:5 portrait to 1.91:1 landscape
REEL_MAX_SECONDS = 90  # house rule (Wayne): Reels stay <= 90 s

OFFICIAL_DOMAINS = (
    "ontario.ca", "canada.ca", "gc.ca", "publichealthontario.ca", "ontariohealth.ca",
    "toronto.ca", "regionofwaterloo.ca", "ottawapublichealth.ca", "peelregion.ca",
    "york.ca", "durham.ca", "halton.ca", "hamilton.ca", "wdgpublichealth.ca",
    "healthunit.com", "london.ca", "middlesex-london", "allianceon.org",
    "ottawa.ca", "brampton.ca", "mississauga.ca", "waterloo.ca", "kitchener.ca", "tribunalsontario.ca",
    "who.int", "cdc.gov",
    # Canadian National Radon Proficiency Program: the certification program Health Canada
    # sends people to for radon testing and mitigation pros ("Radon: what you need to know").
    "c-nrpp.ca",
)
# Disclaimer lines a caption must carry, by topic. A post lists its topics in "disclaimers";
# every health post needs the medical line, rules/tenancy posts also add "legal".
DISCLAIMER_LINES = {
    "medical": "not medical advice",
    "education": "education only",
    "legal": "not legal advice",
}
# All-caps words that need no spelled-out form.
ABBREV_ALLOW = {"I", "A", "OK", "TV", "USA", "UK", "AM", "PM"}

STATUSES = {"draft", "changes_requested", "approved", "manual", "queued", "posted", "failed"}
# "manual": Wayne approved it but posts it himself from the IG app (never auto-published).


class PostError(Exception):
    pass


# ---------------------------------------------------------------- helpers
def jpeg_size(path: Path):
    """Return (width, height) of a baseline/progressive JPEG, or None if not JPEG."""
    with open(path, "rb") as f:
        if f.read(2) != b"\xff\xd8":
            return None
        while True:
            b = f.read(1)
            while b and b != b"\xff":
                b = f.read(1)
            while b == b"\xff":
                b = f.read(1)
            if not b:
                return None
            marker = b[0]
            if marker in (0xD8, 0x01) or 0xD0 <= marker <= 0xD7:
                continue
            seg_len = struct.unpack(">H", f.read(2))[0]
            if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                f.read(1)
                h, w = struct.unpack(">HH", f.read(4))
                return w, h
            f.seek(seg_len - 2, 1)


def video_info(path: Path):
    """Duration and size via ffprobe if present, else None."""
    if not shutil.which("ffprobe"):
        return None
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height,codec_name:format=duration", "-of", "json", str(path)],
        capture_output=True, text=True, check=False)
    try:
        d = json.loads(out.stdout)
        s = d["streams"][0]
        return {"width": s["width"], "height": s["height"], "codec": s["codec_name"],
                "duration": float(d["format"]["duration"])}
    except (KeyError, IndexError, ValueError):
        return None


def check_abbreviations(text: str, allow: set[str]):
    """Rule: every abbreviation is spelled out where it first appears, e.g. 'OHIP (Ontario
    Health Insurance Plan)', 'Ontario Health Insurance Plan (OHIP)' or 'OHIP means ...'.
    An abbreviation counts as defined if one of its mentions in this text block carries the
    full form (a title card may say 'No OHIP card yet?' and define it on the next line).
    Returns the abbreviations that are never defined."""
    body = re.sub(r"#\w+", "", text)
    found, defined = [], set()
    for m in re.finditer(r"\b[A-Z][A-Z0-9]{1,6}\b", body):
        word = m.group(0)
        if word in allow or word.isdigit():
            continue
        if word not in found:
            found.append(word)
        after = body[m.end():m.end() + 3]
        before = body[max(0, m.start() - 1):m.start()]
        tail = body[m.end():m.end() + 14].lower()
        if after.lstrip().startswith("(") or before == "(" or tail.startswith((" means ", " stands for ", " is the ")):
            defined.add(word)
    return [w for w in found if w not in defined]


def full_caption(post: dict) -> str:
    tags = " ".join(post.get("hashtags", []))
    return post["caption"].rstrip() + ("\n\n" + tags if tags else "")


# ---------------------------------------------------------------- validation
def load_post(post_dir: Path) -> dict:
    f = post_dir / "post.json"
    if not f.exists():
        raise PostError(f"{f} not found")
    return json.loads(f.read_text(encoding="utf-8"))


def validate(post_dir: Path, post: dict | None = None) -> tuple[list[str], list[str]]:
    post = post or load_post(post_dir)
    errors, warnings = [], []
    kind = post.get("type")
    if kind not in ("image", "carousel", "reel"):
        errors.append(f"type must be image, carousel or reel (got {kind!r})")
    if post.get("status") not in STATUSES:
        errors.append(f"status must be one of {sorted(STATUSES)}")
    for key in ("id", "caption"):
        if not post.get(key):
            errors.append(f"missing {key}")

    cap = full_caption(post) if post.get("caption") else ""
    if len(cap) > CAPTION_MAX:
        errors.append(f"caption + hashtags is {len(cap)} characters (max {CAPTION_MAX})")
    tags = post.get("hashtags", [])
    if len(tags) > HASHTAG_MAX:
        errors.append(f"{len(tags)} hashtags (max {HASHTAG_MAX})")
    elif not tags:
        warnings.append("no hashtags; house style is up to 5")
    if any(not t.startswith("#") or " " in t for t in tags):
        errors.append("each hashtag must start with # and contain no spaces")

    # Health-content rules
    sources = post.get("sources", [])
    if not sources:
        errors.append("no official source listed (health posts must cite one)")
    for s in sources:
        url = s.get("url", "")
        host = urllib.parse.urlparse(url).hostname or ""
        if not url.startswith("https://"):
            errors.append(f"source URL must be https: {url!r}")
        elif not any(host == d or host.endswith("." + d) or d in host for d in OFFICIAL_DOMAINS):
            warnings.append(f"source {host} is not on the official-domain list; double-check it")
    topics = ["education", "medical"] + [t for t in post.get("disclaimers", []) if t not in ("education", "medical")]
    for t in topics:
        line = DISCLAIMER_LINES.get(t)
        if line is None:
            warnings.append(f"unknown disclaimer topic {t!r}")
        elif line not in cap.lower():
            warnings.append(f'caption has no "{line}" line')
    allow = ABBREV_ALLOW | set(post.get("abbrev_ok", []))
    # Caption is read on its own; alt texts are read in order as one carousel.
    texts = [post.get("caption", ""), "\n".join(m.get("alt_text", "") for m in post.get("media", []))]
    bad = sorted({w for t in texts for w in check_abbreviations(t, allow)})
    if bad:
        errors.append("abbreviation not spelled out at first mention: " + ", ".join(bad))
    if post.get("status") in ("approved", "manual", "queued") and not post.get("approved_by"):
        errors.append("approved_by is empty: only Wayne's review approves a post")

    # Media
    media = post.get("media", [])
    if kind == "carousel" and not CAROUSEL_MIN <= len(media) <= CAROUSEL_MAX:
        errors.append(f"carousel needs {CAROUSEL_MIN} to {CAROUSEL_MAX} items, has {len(media)}")
    if kind == "image" and len(media) != 1:
        errors.append("image post needs exactly 1 media item")
    ratios = set()
    for m in media:
        p = post_dir / m.get("file", "")
        if not p.is_file():
            errors.append(f"missing media file {m.get('file')}")
            continue
        if p.suffix.lower() in (".jpg", ".jpeg"):
            size = jpeg_size(p)
            if not size:
                errors.append(f"{p.name}: not a valid JPEG (IG accepts JPEG only)")
                continue
            w, h = size
            r = w / h
            ratios.add(round(r, 3))
            if not RATIO_MIN - 0.01 <= r <= RATIO_MAX + 0.01:
                errors.append(f"{p.name}: aspect {w}x{h} outside 4:5 to 1.91:1")
            if w > 1440:
                warnings.append(f"{p.name}: {w}px wide; IG scales to 1080, 1080 is enough")
            if p.stat().st_size > IMAGE_MAX_BYTES:
                errors.append(f"{p.name}: larger than 8 MB")
            if not m.get("alt_text"):
                warnings.append(f"{p.name}: no alt text")
        elif p.suffix.lower() in (".mp4", ".mov"):
            if kind != "carousel":
                errors.append(f"{p.name}: video belongs in 'video', not 'media'")
        else:
            errors.append(f"{p.name}: images must be .jpg (IG accepts JPEG only)")
    if len(ratios) > 1:
        warnings.append("carousel images have different shapes; IG crops all to the first")

    if kind == "reel":
        v = post.get("video") or {}
        p = post_dir / v.get("file", "")
        if not v.get("file") or not p.is_file():
            errors.append("reel needs video.file (an .mp4 in the post folder)")
        else:
            info = video_info(p)
            if info is None:
                warnings.append("ffprobe not found: video length and shape not checked")
            else:
                if info["duration"] > REEL_MAX_SECONDS:
                    errors.append(f"reel is {info['duration']:.0f} s; house rule is <= {REEL_MAX_SECONDS} s")
                if abs(info["width"] / info["height"] - 9 / 16) > 0.02:
                    warnings.append(f"reel is {info['width']}x{info['height']}; 9:16 (1080x1920) fills the screen")
                if info["codec"] not in ("h264", "hevc"):
                    errors.append(f"reel codec {info['codec']}; use H.264")
        if v.get("cover") and not (post_dir / v["cover"]).is_file():
            errors.append(f"missing cover {v['cover']}")
        if "ai_label" not in post:
            errors.append("reel must state ai_label (true when the voice is AI, e.g. the ElevenLabs Wade voice)")

    if post.get("publish_at"):
        try:
            parse_time(post["publish_at"])
        except ValueError:
            errors.append("publish_at must be ISO 8601 with a time zone, e.g. 2026-12-05T18:00:00-05:00")
    return errors, warnings


def parse_time(s: str) -> dt.datetime:
    t = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
    if t.tzinfo is None:
        raise ValueError("no time zone")
    return t


# ---------------------------------------------------------------- API client
class Api:
    def __init__(self, token: str, user_id: str = "me", dry_run: bool = False, log=print):
        self.token, self.user_id, self.dry, self.log = token, user_id, dry_run, log
        self._n = 0

    def call(self, method: str, path: str, params: dict | None = None) -> dict:
        params = {k: v for k, v in (params or {}).items() if v is not None}
        shown = {k: v for k, v in params.items()}
        if self.dry and method == "POST":
            self._n += 1
            self.log(f"  [dry-run] POST /{path} {json.dumps(shown)[:300]}")
            return {"id": f"DRYRUN_{self._n}"}
        params["access_token"] = self.token
        url = f"{API_HOST}/{API_VERSION}/{path}"
        data = None
        if method == "GET":
            url += "?" + urllib.parse.urlencode(params)
        else:
            data = urllib.parse.urlencode(params).encode()
        req = urllib.request.Request(url, data=data, method=method)
        for attempt in range(4):
            try:
                with urllib.request.urlopen(req, timeout=60) as r:
                    return json.loads(r.read().decode())
            except urllib.error.HTTPError as e:
                body = e.read().decode(errors="replace")
                if e.code >= 500 and attempt < 3:
                    time.sleep(5 * 2 ** attempt)
                    continue
                raise PostError(f"API {e.code} on {path}: {redact(body, self.token)}") from None
            except urllib.error.URLError as e:
                if attempt < 3:
                    time.sleep(5 * 2 ** attempt)
                    continue
                raise PostError(f"network error on {path}: {e.reason}") from None
        raise PostError("unreachable")

    def create(self, **params) -> str:
        return self.call("POST", f"{self.user_id}/media", params)["id"]

    def wait_ready(self, container: str, tries: int = 10, every: int = 30):
        if self.dry:
            return
        for _ in range(tries):
            st = self.call("GET", container, {"fields": "status_code,status"})
            code = st.get("status_code")
            if code == "FINISHED":
                return
            if code in ("ERROR", "EXPIRED"):
                raise PostError(f"container {container} {code}: {st.get('status')}")
            time.sleep(every)
        raise PostError(f"container {container} not ready after {tries * every} s")

    def publish(self, container: str) -> str:
        return self.call("POST", f"{self.user_id}/media_publish", {"creation_id": container})["id"]

    def limit(self) -> dict:
        r = self.call("GET", f"{self.user_id}/content_publishing_limit", {"fields": "config,quota_usage"})
        return (r.get("data") or [{}])[0]


def redact(text: str, token: str) -> str:
    return text.replace(token, "***") if token else text


def media_url(base: str, post_dir: Path, repo_root: Path, file: str) -> str:
    rel = (post_dir / file).resolve().relative_to(repo_root.resolve()).as_posix()
    return base.rstrip("/") + "/" + urllib.parse.quote(rel)


def wait_public(url: str, minutes: int = 10, log=print):
    """GitHub Pages can take a few minutes after a push; IG must be able to fetch the file."""
    deadline = time.time() + minutes * 60
    while True:
        try:
            req = urllib.request.Request(url, method="HEAD")
            with urllib.request.urlopen(req, timeout=30) as r:
                if r.status == 200:
                    return
        except (urllib.error.HTTPError, urllib.error.URLError):
            pass
        if time.time() > deadline:
            raise PostError(f"media not public yet: {url}")
        log(f"  waiting for {url} to go live ...")
        time.sleep(30)


# ---------------------------------------------------------------- publishing
def publish_post(post_dir: Path, api: Api, base_url: str, repo_root: Path, log=print) -> dict:
    post = load_post(post_dir)
    errors, warnings = validate(post_dir, post)
    for w in warnings:
        log(f"  warning: {w}")
    if errors:
        raise PostError("validation failed:\n  - " + "\n  - ".join(errors))
    if post["status"] not in ("approved", "queued"):
        raise PostError(f"status is {post['status']!r}; only approved posts are published")
    if (post.get("result") or {}).get("media_id"):
        raise PostError("already published (result.media_id is set)")

    url = lambda f: media_url(base_url, post_dir, repo_root, f)  # noqa: E731
    if not api.dry:
        files = [m["file"] for m in post.get("media", [])]
        if post["type"] == "reel":
            files.append(post["video"]["file"])
            if post["video"].get("cover"):
                files.append(post["video"]["cover"])
        for f in files:
            wait_public(url(f), log=log)

    caption = full_caption(post)
    ai = "true" if post.get("ai_label") else None
    kind = post["type"]
    log(f"  creating {kind} container(s)")
    if kind == "image":
        m = post["media"][0]
        container = api.create(image_url=url(m["file"]), caption=caption,
                               alt_text=m.get("alt_text"), is_ai_generated=ai)
    elif kind == "carousel":
        children = []
        for m in post["media"]:
            if Path(m["file"]).suffix.lower() in (".mp4", ".mov"):
                cid = api.create(media_type="VIDEO", video_url=url(m["file"]), is_carousel_item="true")
            else:
                cid = api.create(image_url=url(m["file"]), is_carousel_item="true",
                                 alt_text=m.get("alt_text"))
            children.append(cid)
        for cid in children:
            api.wait_ready(cid, tries=10, every=15)
        # AI label goes on the carousel container only (children would error).
        container = api.create(media_type="CAROUSEL", children=",".join(children),
                               caption=caption, is_ai_generated=ai)
    else:
        v = post["video"]
        container = api.create(media_type="REELS", video_url=url(v["file"]), caption=caption,
                               share_to_feed="true" if v.get("share_to_feed", True) else "false",
                               cover_url=url(v["cover"]) if v.get("cover") else None,
                               thumb_offset=v.get("thumb_offset_ms"), is_ai_generated=ai)
    api.wait_ready(container, tries=10, every=30 if kind == "reel" else 10)

    lim = {} if api.dry else api.limit()
    quota = (lim.get("config") or {}).get("quota_total", 100)
    if lim.get("quota_usage", 0) >= quota:
        raise PostError(f"publishing limit reached ({lim.get('quota_usage')}/{quota} in 24 h); will retry next run")

    media_id = api.publish(container)
    result = {"media_id": media_id, "published_at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
              "dry_run": api.dry}
    if not api.dry:
        info = api.call("GET", media_id, {"fields": "permalink"})
        result["permalink"] = info.get("permalink")
    return result


def save_result(post_dir: Path, result: dict | None = None, error: str | None = None):
    f = post_dir / "post.json"
    post = json.loads(f.read_text(encoding="utf-8"))
    if result:
        post["status"] = "posted"
        post["result"] = result
    if error:
        post.setdefault("errors", []).append(
            {"at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "error": error})
        if len(post["errors"]) >= 3:
            post["status"] = "failed"
    f.write_text(json.dumps(post, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def due_posts(queue: Path, now: dt.datetime):
    for d in sorted(p for p in queue.iterdir() if (p / "post.json").is_file()):
        post = load_post(d)
        if post.get("status") not in ("approved", "queued"):
            continue
        at = post.get("publish_at")
        if at and parse_time(at) > now:
            continue
        yield d


def env_api(dry: bool) -> Api:
    token = os.environ.get("IG_ACCESS_TOKEN", "")
    if not token and not dry:
        raise PostError("IG_ACCESS_TOKEN is not set")
    user_id = os.environ.get("IG_USER_ID", "")
    if not user_id:
        if not dry and not IG_LOGIN_HOST:
            raise PostError("IG_USER_ID is not set (repo variable, e.g. 17841471983961019)")
        user_id = "me"
    return Api(token, user_id, dry_run=dry)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    v = sub.add_parser("validate"); v.add_argument("post_dir")
    p = sub.add_parser("publish"); p.add_argument("post_dir"); p.add_argument("--dry-run", action="store_true")
    q = sub.add_parser("run-queue"); q.add_argument("queue_dir"); q.add_argument("--dry-run", action="store_true")
    sub.add_parser("limit")
    r = sub.add_parser("refresh-token"); r.add_argument("--out", required=True)
    a = ap.parse_args(argv)
    repo_root = Path(os.environ.get("GITHUB_WORKSPACE", Path.cwd()))
    base = os.environ.get("MEDIA_BASE_URL", "https://example.invalid/repo")

    try:
        if a.cmd == "validate":
            errors, warnings = validate(Path(a.post_dir))
            for w in warnings:
                print("warning:", w)
            for e in errors:
                print("ERROR:", e)
            print("OK" if not errors else f"{len(errors)} error(s)")
            return 1 if errors else 0
        if a.cmd == "publish":
            d = Path(a.post_dir)
            res = publish_post(d, env_api(a.dry_run), base, repo_root)
            if not a.dry_run:
                save_result(d, res)
            print(json.dumps(res, indent=2))
            return 0
        if a.cmd == "run-queue":
            api, failed = env_api(a.dry_run), 0
            now = dt.datetime.now(dt.timezone.utc)
            posts = list(due_posts(Path(a.queue_dir), now))
            print(f"{len(posts)} post(s) due at {now.isoformat(timespec='minutes')}")
            for d in posts:
                print(f"- {d.name}")
                try:
                    res = publish_post(d, api, base, repo_root)
                    print(f"  published: {res.get('permalink') or res['media_id']}")
                    if not a.dry_run:
                        save_result(d, res)
                except PostError as e:
                    failed += 1
                    print(f"  FAILED: {e}")
                    if not a.dry_run:
                        save_result(d, error=str(e))
            return 1 if failed else 0
        if a.cmd == "limit":
            print(json.dumps(env_api(False).limit(), indent=2))
            return 0
        if a.cmd == "refresh-token":
            token = os.environ.get("IG_ACCESS_TOKEN", "")
            if not IG_LOGIN_HOST:
                Path(a.out).write_text(token, encoding="utf-8")
                print("System User token: it never expires, nothing to refresh.")
                return 0
            qs = urllib.parse.urlencode({"grant_type": "ig_refresh_token", "access_token": token})
            with urllib.request.urlopen(f"{API_HOST}/refresh_access_token?{qs}", timeout=60) as resp:
                d = json.loads(resp.read().decode())
            Path(a.out).write_text(d["access_token"], encoding="utf-8")
            days = int(d.get("expires_in", 0)) // 86400
            print(f"token refreshed; valid for about {days} days; changed: {d['access_token'] != token}")
            return 0
    except PostError as e:
        print("ERROR:", e)
        return 1
    except urllib.error.HTTPError as e:
        print("ERROR:", e.code, redact(e.read().decode(errors="replace"), os.environ.get("IG_ACCESS_TOKEN", "")))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
