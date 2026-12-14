"""Offline tests: no network, no token. Run: python3 -m unittest discover -s tests"""
import datetime as dt
import io
import json
import shutil
import sys
import tempfile
import unittest
import urllib.parse
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "publisher"))
import ig_publish as ig  # noqa: E402

EP01 = ROOT / "queue" / "2026-11-29-newcomer-101-ep01"


class FakeResp(io.BytesIO):
    status = 200

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False


class FakeGraph:
    """Pretends to be graph.instagram.com and records every call."""

    def __init__(self):
        self.calls, self.n = [], 0

    def __call__(self, req, timeout=None):
        url = req.full_url
        if req.get_method() == "HEAD":
            return FakeResp(b"")
        params = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(url).query))
        if req.data:
            params.update(urllib.parse.parse_qsl(req.data.decode()))
        path = urllib.parse.urlparse(url).path.split("/", 2)[-1]
        self.calls.append((req.get_method(), path, params))
        if path.endswith("/media") or path.endswith("/media_publish"):
            self.n += 1
            return FakeResp(json.dumps({"id": f"C{self.n}"}).encode())
        if "content_publishing_limit" in path:
            return FakeResp(json.dumps({"data": [{"quota_usage": 3, "config": {"quota_total": 100}}]}).encode())
        if params.get("fields", "").startswith("status_code"):
            return FakeResp(json.dumps({"status_code": "FINISHED"}).encode())
        if params.get("fields") == "permalink":
            return FakeResp(json.dumps({"permalink": "https://www.instagram.com/p/TEST/"}).encode())
        return FakeResp(b"{}")


class PublisherTests(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.post_dir = self.tmp / "queue" / "p1"
        shutil.copytree(EP01, self.post_dir)
        self.edit(status="approved", result=None)

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def edit(self, **kw):
        f = self.post_dir / "post.json"
        post = json.loads(f.read_text(encoding="utf-8"))
        for k, v in kw.items():
            if v is None:
                post.pop(k, None)
            else:
                post[k] = v
        f.write_text(json.dumps(post, ensure_ascii=False), encoding="utf-8")

    def test_ep01_example_is_valid(self):
        errors, _ = ig.validate(EP01)
        self.assertEqual(errors, [])

    def test_undefined_abbreviation_is_an_error(self):
        self.edit(caption="Call PHO today. General information, not medical advice.")
        errors, _ = ig.validate(self.post_dir)
        self.assertTrue(any("PHO" in e for e in errors), errors)

    def test_disclaimers_follow_topic(self):
        self.edit(caption="Stay warm. Education only, not medical advice.")
        _, warnings = ig.validate(self.post_dir)
        self.assertFalse(any("advice" in w or "education" in w for w in warnings), warnings)
        self.edit(caption="Stay warm. Education only, not medical advice.", disclaimers=["legal"])
        _, warnings = ig.validate(self.post_dir)
        self.assertTrue(any("not legal advice" in w for w in warnings), warnings)
        self.edit(caption="Stay warm. Education only, not medical advice. Not legal advice.", disclaimers=["legal"])
        _, warnings = ig.validate(self.post_dir)
        self.assertFalse(any("advice" in w for w in warnings), warnings)

    def test_cnrpp_is_an_official_domain(self):
        self.edit(sources=[{"name": "C-NRPP", "url": "https://c-nrpp.ca"}])
        _, warnings = ig.validate(self.post_dir)
        self.assertFalse(any("official-domain" in w for w in warnings), warnings)

    def test_defined_abbreviation_passes(self):
        self.assertEqual(ig.check_abbreviations("PHO (Public Health Ontario) says hi", set()), [])
        self.assertEqual(ig.check_abbreviations("Public Health Ontario (PHO) says hi", set()), [])

    def test_more_than_five_hashtags_is_an_error(self):
        self.edit(hashtags=["#A1", "#B2", "#C3", "#D4", "#E5", "#F6"])
        errors, _ = ig.validate(self.post_dir)
        self.assertTrue(any("hashtags (max 5)" in e for e in errors))
        self.edit(hashtags=["#A1", "#B2", "#C3", "#D4", "#E5"])
        errors, _ = ig.validate(self.post_dir)
        self.assertFalse(any("hashtags (max" in e for e in errors))

    def test_missing_source_is_an_error(self):
        self.edit(sources=[])
        errors, _ = ig.validate(self.post_dir)
        self.assertTrue(any("source" in e for e in errors))

    def test_png_is_rejected(self):
        post = json.loads((self.post_dir / "post.json").read_text(encoding="utf-8"))
        (self.post_dir / "x.png").write_bytes(b"\x89PNG")
        post["media"][0]["file"] = "x.png"
        (self.post_dir / "post.json").write_text(json.dumps(post), encoding="utf-8")
        errors, _ = ig.validate(self.post_dir)
        self.assertTrue(any("JPEG" in e for e in errors))

    def test_draft_is_never_published(self):
        self.edit(status="draft")
        api = ig.Api("tok", dry_run=True, log=lambda *a: None)
        with self.assertRaises(ig.PostError):
            ig.publish_post(self.post_dir, api, "https://x.github.io/r", self.tmp, log=lambda *a: None)

    def test_approval_needs_a_name(self):
        self.edit(approved_by="")
        errors, _ = ig.validate(self.post_dir)
        self.assertTrue(any("approved_by" in e for e in errors))

    def test_carousel_call_sequence_and_ai_label(self):
        self.edit(ai_label=True)
        fake = FakeGraph()
        api = ig.Api("SECRET", dry_run=False, log=lambda *a: None)
        with mock.patch("urllib.request.urlopen", fake), mock.patch("time.sleep"):
            res = ig.publish_post(self.post_dir, api, "https://x.github.io/r", self.tmp, log=lambda *a: None)
        posts = [c for c in fake.calls if c[0] == "POST"]
        children = [p for _, path, p in posts if p.get("is_carousel_item") == "true"]
        self.assertEqual(len(children), 8)
        self.assertTrue(all("is_ai_generated" not in c for c in children), "AI label must not be on children")
        self.assertTrue(children[0]["image_url"].endswith("/queue/p1/slide-1.jpg"))
        carousel = [p for _, path, p in posts if p.get("media_type") == "CAROUSEL"][0]
        self.assertEqual(carousel["is_ai_generated"], "true")
        self.assertIn("#Newcomer101", carousel["caption"])
        self.assertEqual(carousel["children"], ",".join(f"C{i}" for i in range(1, 9)))
        self.assertTrue(posts[-1][1].endswith("media_publish"))
        self.assertEqual(res["permalink"], "https://www.instagram.com/p/TEST/")

    def test_no_ai_label_when_false(self):
        fake = FakeGraph()
        api = ig.Api("SECRET", log=lambda *a: None)
        with mock.patch("urllib.request.urlopen", fake), mock.patch("time.sleep"):
            ig.publish_post(self.post_dir, api, "https://x.github.io/r", self.tmp, log=lambda *a: None)
        self.assertTrue(all("is_ai_generated" not in p for _, _, p in fake.calls))

    def test_save_result_marks_posted_and_blocks_repeat(self):
        ig.save_result(self.post_dir, {"media_id": "M1"})
        post = ig.load_post(self.post_dir)
        self.assertEqual(post["status"], "posted")
        self.assertEqual(list(ig.due_posts(self.tmp / "queue", dt.datetime.now(dt.timezone.utc))), [])

    def test_future_post_waits(self):
        self.edit(publish_at="2099-01-01T09:00:00-05:00")
        due = list(ig.due_posts(self.tmp / "queue", dt.datetime.now(dt.timezone.utc)))
        self.assertEqual(due, [])

    def test_token_is_redacted_from_errors(self):
        self.assertEqual(ig.redact('{"error":"bad SECRET"}', "SECRET"), '{"error":"bad ***"}')

    def test_three_failures_mark_failed(self):
        for _ in range(3):
            ig.save_result(self.post_dir, error="boom")
        self.assertEqual(ig.load_post(self.post_dir)["status"], "failed")


if __name__ == "__main__":
    unittest.main()
