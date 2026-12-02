"""Read-only: search Instagram's music library (Instagram Audio API) for each query in audio/search.json.
Writes audio/results.json (title, artist, id, duration). Never prints the token. Stdlib only."""
import json, os, urllib.parse, urllib.request, urllib.error, pathlib
tok, uid = os.environ["IG_ACCESS_TOKEN"], os.environ["IG_USER_ID"]
ver = os.environ.get("IG_API_VERSION", "v27.0")
here = pathlib.Path(__file__).parent
out = {}
for q in json.loads((here / "search.json").read_text())["queries"]:
    url = f"https://graph.facebook.com/{ver}/ig_audio?" + urllib.parse.urlencode(
        dict({"audio_type": "music", "user_id": uid,
         "fields": "audio_id,title,display_artist,duration_in_ms,audio_type,is_ads_eligible", "access_token": tok}, **({"search_query": q} if q else {})))
    try:
        with urllib.request.urlopen(url, timeout=30) as r:
            data = json.load(r)
        print(q or "(trending)", "raw keys:", list(data.keys()), "count:", len(data.get("data", [])))
        out[q] = [{k: v for k, v in a.items() if k != "download_url"} for a in data.get("data", [])][:15]
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")
        out[q] = {"error": e.code, "body": body.replace(tok, "***")[:600]}
    print(q, "->", len(out[q]) if isinstance(out[q], list) else out[q])
(here / "results.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
