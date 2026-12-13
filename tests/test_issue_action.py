"""Offline tests for publisher/issue_action.py (dashboard review issues)."""
import sys
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "publisher"))
import issue_action as ia  # noqa: E402


class IssueActionTests(unittest.TestCase):
    def test_parse_and_approve(self):
        f = ia.parse("action: approve\npost: 2026-12-11-kitchen-ep01\nat: 2026-12-15T03:00:00-05:00\nnote: looks good\n---\nfooter")
        self.assertEqual(ia.to_args(f), ["approve", "2026-12-11-kitchen-ep01", "--by", "Wayne",
                                         "--at", "2026-12-15T03:00:00-05:00"])

    def test_multiline_note(self):
        f = ia.parse("action: changes\npost: abc-ep01\nnote: slide 3 too small\ncaption shorter\n---\nsent from dashboard")
        self.assertEqual(f["note"], "slide 3 too small\ncaption shorter")

    def test_rejects_bad_input(self):
        for body in ("action: delete\npost: abc-ep01", "action: note\npost: ../x\nnote: hi",
                     "action: changes\npost: abc-ep01"):
            with self.assertRaises(SystemExit):
                ia.to_args(ia.parse(body))

    def test_only_owner(self):
        env = {"ISSUE_AUTHOR": "someone", "ISSUE_TITLE": "[CHS review] x", "ISSUE_BODY": "action: manual\npost: abc-ep01"}
        with mock.patch.dict("os.environ", env), mock.patch.object(ia.review, "main") as run:
            self.assertEqual(ia.main(), 2)
            run.assert_not_called()

    def test_posted_link_optional(self):
        self.assertEqual(ia.to_args(ia.parse("action: posted\npost: abc-ep01")),
                         ["manual-posted", "abc-ep01", "--by", "Wayne"])


if __name__ == "__main__":
    unittest.main()
