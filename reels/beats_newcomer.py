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
"newcomer-ep03": [
  B("Sick in Ontario, and not sure where to go? Let's pick the right door!",
    "Sick? Pick the **right door**.", "doors4", teal=True),
  B("Door one, the pharmacy! Pharmacists can prescribe for twenty-eight common ailments, like pink eye. It's free with your health card.",
    "Pharmacist: **28 common ailments**.", "pharmacy", chip="Door 1: pharmacy", sub="Free with your Ontario health card.", src="Source: ontario.ca"),
  B("Door two, Health eight one one! Not sure how serious it is? Call eight one one, and talk to a registered nurse, day or night, for free.",
    "Not sure? Call **811**.", "phone811", chip="Door 2: Health811", sub="A registered nurse, 24/7, free.", src="Source: ontario.ca"),
  B("Door three, a family doctor or walk-in clinic. For common illnesses, injuries and check-ups.",
    "Clinic: **everyday** illness.", "doctor", chip="Door 3: clinic", sub="Family doctor, walk-in or nurse practitioner clinic.",
    src="Source: Niagara Health (Know your options)"),
  B("Need care today, but it's not life-threatening? Like stitches or a sprain? Try an urgent care centre.",
    "Stitches or a sprain? **Urgent care.**", "urgent", chip="Door 4: urgent care", sub="Hours and locations vary.",
    src="Source: Niagara Health (Know your options)"),
  B("Chest pain, trouble breathing, bleeding that won't stop, or someone passes out? Call nine one one, or go to the emergency room.",
    "Chest pain? Can't breathe? **Call 911.**", "ambulance", chip="Emergency", sub="Or go to the emergency room (ER).",
    src="Sources: ontario.ca, Niagara Health"),
  B("Right door, faster care! Save this before you need it.",
    "Right door. **Faster care.**", "save", teal=True, sub="Save this before you need it.",
    src="General information, not medical advice. In an emergency, call 911."),
],
}

if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1])
    for ep, beats in EP.items():
        n = int(ep.split("ep")[-1]); d = out / ep; d.mkdir(parents=True, exist_ok=True)
        (d / "script.json").write_text(json.dumps({"voice": "am_michael", "speed": 1.1, "lines": [b["vo"] for b in beats]}, indent=1))
        (d / "beats.json").write_text(json.dumps({"tag": f"Newcomer 101 · Episode {n}", "beats": beats}, indent=1, ensure_ascii=False))
