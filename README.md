# chs-publisher: Common Health Sense auto-publisher

中文摘要：這個資料夾是 @common.health.sense 的自動發佈程式。Wayne 在「貼文庫」核准的貼文，
由 Claude 放進 `queue/`，GitHub Actions 每個平日凌晨 3:00（多倫多時間）檢查一次，時間到就透過 Instagram 官方 API 發佈。
只用 Python 內建功能，不需要安裝任何套件。設定步驟見 Claude Doc「IG 自動發佈：Wayne 設定指南」。

## How it works

1. Claude drafts a post and puts it in the review library (Artifact): https://claude.ai/artifact/9Yojyg9iLapu7L2o2kiMbL
2. Wayne approves it there and picks a time (Toronto time). Nothing unapproved is ever published.
3. Claude copies the approved post into `queue/<date>-<id>/` (post.json + JPEG/MP4) and pushes.
4. `.github/workflows/publish.yml` runs at 03:00 Toronto time on weekdays: validates, publishes due posts via
   graph.facebook.com (Instagram API with unified login), writes the result back into post.json.
5. Token: a Meta Business **System User** token, which never expires (2026-12-02: new Meta apps can
   no longer use the Instagram Login setup). `refresh-token.yml` is manual-only, kept for that old setup.

## post.json

| field | meaning |
|---|---|
| `type` | `carousel` (2 to 20 JPEGs), `image` (1 JPEG) or `reel` (MP4, 9:16, <= 90 s) |
| `status` | `draft`, `changes_requested`, `approved`, `queued`, `posted`, `failed`; only approved/queued publish |
| `approved_by` | must be set (Wayne) or the post is refused |
| `publish_at` | ISO 8601 with offset, e.g. `2026-12-05T18:00:00-05:00` |
| `caption`, `hashtags` | caption text; hashtags appended after a blank line (5 to 8, CamelCase) |
| `media[]` | `{file, alt_text}` in slide order |
| `video` | reels: `{file, cover?, share_to_feed?, thumb_offset_ms?}` |
| `ai_label` | true when AI voice/visuals are used (sets `is_ai_generated`; carousel container only) |
| `sources[]` | `{name, url}` official sources (required) |
| `abbrev_ok` | optional list of all-caps words that need no spelled-out form |

Example: `queue/2026-11-29-newcomer-101-ep01/` (Episode 1, already posted manually, status `posted`).

## Commands

```
python3 publisher/ig_publish.py validate queue/<post>
python3 publisher/ig_publish.py run-queue queue --dry-run
python3 -m unittest discover -s tests
```

Repo settings: secret `IG_ACCESS_TOKEN`; variables `MEDIA_BASE_URL` (GitHub Pages URL of this repo)
and `IG_USER_ID` (`17841471983961019` for @common.health.sense).
Never commit a token. `.gitignore` blocks `.env` and `*.token`.
