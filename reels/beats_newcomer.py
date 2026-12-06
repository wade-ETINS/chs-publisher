"""Newcomer 101 Reels (episode 2+), same format as beats.py. Run: python3 beats_newcomer.py OUT_DIR"""
import json, sys, pathlib
from beats import B

EP = {
"newcomer-ep02": [
  B("New to Ontario with kids in school? This one letter surprises so many newcomer families!",
    "New to Ontario with **school kids**?", "school", teal=True),
  B("Ontario requires vaccines for school. Measles, mumps, rubella, diphtheria, tetanus, polio, whooping cough, meningococcal, and chickenpox for kids born in two thousand ten or later.",
    "Ontario requires **school vaccines**.", "vaxlist", chip="The rule", src="Source: ontario.ca"),
  B("Here's the surprise. Your doctor and school don't report them for you. You do, to your local public health unit.",
    "Doctors **don't report** for you.", "upload", chip="The surprise", sub="Report after every new vaccine.",
    src="Sources: Toronto Public Health, Region of Waterloo Public Health"),
  B("Got records from back home? Some health units need an English translation, with the vaccine names and full dates.",
    "Records from home? **Translate** them.", "translate", chip="How to report", sub="Vaccine names + full dates.",
    src="Source: Region of Waterloo Public Health"),
  B("Don't report? You'll get a letter. Ignore it, and your child can be suspended for up to twenty school days.",
    "Up to **20 school days** out.", "letter", chip="If you don't report", sub="You get at least 4 weeks to respond.",
    src="Source: Toronto Public Health"),
  B("Missing a shot? School vaccines are free at a family doctor, a walk-in clinic, or a public health clinic.",
    "School vaccines are **free**.", "doctor", chip="Missing a vaccine?", sub="No health card yet? Call your public health unit.",
    src="Sources: Toronto Public Health, Peel Public Health"),
  B("Report it, and keep them in class! Save this and share it with a newcomer parent.",
    "Report it. **Keep them in class.**", "save", teal=True, sub="Save and share with a newcomer parent.",
    src="General information, not medical advice."),
],
}

if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1])
    for ep, beats in EP.items():
        n = int(ep.split("ep")[-1]); d = out / ep; d.mkdir(parents=True, exist_ok=True)
        (d / "script.json").write_text(json.dumps({"voice": "am_michael", "speed": 1.1, "lines": [b["vo"] for b in beats]}, indent=1))
        (d / "beats.json").write_text(json.dumps({"tag": f"Newcomer 101 · Episode {n}", "beats": beats}, indent=1, ensure_ascii=False))
