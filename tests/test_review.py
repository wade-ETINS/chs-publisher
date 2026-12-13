"""Offline tests for publisher/review.py. Run: python3 -m unittest discover -s tests"""
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "publisher"))
import review  # noqa: E402

EP01 = ROOT / "queue" / "2026-11-29-newcomer-101-ep01"


class ReviewTests(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.queue = self.tmp / "queue"
        self.post = self.queue / "2030-01-01-test-ep01"
        shutil.copytree(EP01, self.post)
        d = json.loads((self.post / "post.json").read_text())
        d.update(id="test-ep01", status="draft", approved_by="", publish_at="2030-01-07T03:00:00-05:00")
        d.pop("result", None)
        (self.post / "post.json").write_text(json.dumps(d))
        self.out = self.tmp / "muse" / "status.json"

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def run_cmd(self, *args):
        return review.main(["--queue", str(self.queue), "--out", str(self.out),
                            "--ig", str(self.tmp / "ig.json"), *args])

    def load(self):
        return json.loads((self.post / "post.json").read_text())

    def test_status_writes_dashboard_data(self):
        self.run_cmd("status")
        data = json.loads(self.out.read_text())
        self.assertEqual(data["posts"][0]["stage"], "needs_review")
        self.assertTrue(data["posts"][0]["media"][0]["src"].endswith("slide-1.jpg"))

    def test_only_wayne_can_approve(self):
        with self.assertRaises(SystemExit):
            self.run_cmd("approve", "test-ep01", "--by", "MUSE")
        self.assertEqual(self.load()["status"], "draft")

    def test_wayne_approves_and_schedules(self):
        self.run_cmd("approve", "test-ep01", "--by", "Wayne", "--at", "2030-01-08T03:00:00-05:00")
        p = self.load()
        self.assertEqual((p["status"], p["approved_by"], p["publish_at"]),
                         ("approved", "Wayne", "2030-01-08T03:00:00-05:00"))
        self.assertEqual(json.loads(self.out.read_text())["posts"][0]["stage"], "scheduled")

    def test_approve_refused_when_checks_fail(self):
        d = self.load(); d["hashtags"] = [f"#Tag{i}" for i in range(9)]
        (self.post / "post.json").write_text(json.dumps(d))
        with self.assertRaises(SystemExit):
            self.run_cmd("approve", "test-ep01", "--by", "Wayne")
        self.assertEqual(self.load()["status"], "draft")

    def test_note_keeps_status_and_logs(self):
        self.run_cmd("note", "test-ep01", "--text", "Slide 3: spell out OHIP")
        p = self.load()
        self.assertEqual(p["status"], "draft")
        self.assertEqual(p["review_log"][-1]["by"], "MUSE")

    def test_request_changes_and_manual_posted(self):
        self.run_cmd("request-changes", "test-ep01", "--note", "fix slide 2")
        self.assertEqual(self.load()["status"], "changes_requested")
        with self.assertRaises(SystemExit):
            self.run_cmd("manual-posted", "test-ep01", "--url", "http://example.com")
        self.run_cmd("manual-posted", "test-ep01", "--url", "https://www.instagram.com/reel/X/")
        p = self.load()
        self.assertEqual((p["status"], p["result"]["permalink"], p["result"]["manual"]),
                         ("posted", "https://www.instagram.com/reel/X/", True))

    def test_sync_ig_marks_live_post(self):
        cap = self.load()["caption"]
        (self.tmp / "ig.json").write_text(json.dumps({"checked_at": "2030-01-08T00:00:00+00:00", "media": [
            {"timestamp": "2030-01-08T00:00:00+0000", "permalink": "https://www.instagram.com/p/A/",
             "caption_start": cap.replace("'", "\u2019")[:200]},
            {"timestamp": "2030-01-02T00:00:00+0000", "permalink": "https://www.instagram.com/reel/B/",
             "caption_start": ""}]}))
        self.run_cmd("sync-ig")
        p = self.load()
        self.assertEqual((p["status"], p["result"]["permalink"], p["result"]["manual"]),
                         ("posted", "https://www.instagram.com/p/A/", True))
        data = json.loads(self.out.read_text())
        self.assertEqual([m["permalink"] for m in data["instagram_not_in_system"]],
                         ["https://www.instagram.com/reel/B/"])

    def test_manual_approval(self):
        self.run_cmd("approve", "test-ep01", "--by", "Wayne", "--manual")
        self.assertEqual(self.load()["status"], "manual")
        self.assertEqual(json.loads(self.out.read_text())["posts"][0]["stage"], "manual")


if __name__ == "__main__":
    unittest.main()
