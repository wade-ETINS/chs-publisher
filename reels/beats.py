"""Renters 101 Reels: one beat = one voiceover sentence + one on-screen card + one pixel scene.
Run: python3 beats.py OUT_DIR -> OUT_DIR/<ep>/script.json (Kokoro) and beats.json (reel_renters.html)."""
import json, sys, pathlib

def B(vo, h, scene, chip="", sub="", src="", teal=False):
    return dict(vo=vo, h=h, scene=scene, chip=chip, sub=sub, src=src, teal=teal)

EP = {
"renters-ep01": [
  B("Just moved into a rental? Your kitchen tap might be pouring softened water!",
    "Renting? Your kitchen tap may be **softened**.", "movein", teal=True),
  B("Softeners swap hard minerals for sodium. And Health Canada says kids under eight shouldn't drink that water.",
    "Kids **under 8**: no softener water.", "family", chip="Why it matters", src="Source: Health Canada"),
  B("Step one, check! Dip a hardness test strip in your kitchen cold water. Near zero? It's softened.",
    "Test the **kitchen cold tap**.", "kstrip", chip="Step 1: check", sub="Near zero = softened."),
  B("So, does the law make your landlord add a bypass? We checked. We found no Ontario rule that requires one.",
    "We found **no rule** that requires a bypass.", "law", chip="What Ontario rules say",
    src="Checked: Residential Tenancies Act, Ontario Regulation 517/06, Ontario Building Code"),
  B("But you can still ask! Email your landlord, mention Health Canada's advice, and keep a copy.",
    "**Ask in writing.** Keep a copy.", "email", chip="Step 2: ask", src="Source: Landlord and Tenant Board"),
  B("Suggest a kitchen bypass line, or an under-sink reverse osmosis filter. And don't touch the pipes yourself!",
    "Offer a **bypass** or a **reverse osmosis filter**.", "bypass", chip="Step 3: offer options",
    sub="Changes need your landlord's OK.", src="Source: Ontario standard lease guide"),
  B("Until then, bottled water for the little ones. Boiling won't remove sodium!",
    "Boiling **won't remove** sodium.", "filter", chip="Until it's fixed", sub="Bottled water for kids under 8.",
    src="Source: Region of Waterloo Public Health"),
  B("Stuck? A community legal clinic may help for free. Save this, and send it to a newcomer friend!",
    "Stuck? Try a **free legal clinic**.", "clinic", teal=True, sub="Save and share with a newcomer who rents.",
    src="General information, not medical or legal advice."),
],
}

if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1])
    for i, (ep, beats) in enumerate(EP.items(), 1):
        d = out / ep; d.mkdir(parents=True, exist_ok=True)
        (d / "script.json").write_text(json.dumps({"voice": "am_michael", "speed": 1.1, "lines": [b["vo"] for b in beats]}, indent=1))
        (d / "beats.json").write_text(json.dumps({"tag": f"Renters 101 · Episode {i}", "beats": beats}, indent=1, ensure_ascii=False))
