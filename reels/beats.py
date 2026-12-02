"""Hard Water 101 Reels: one beat = one voiceover sentence + one on-screen card + one pixel scene.
Run: python3 beats.py OUT_DIR  -> writes OUT_DIR/<ep>/script.json (for Kokoro) and spec.json (for reel.html)."""
import json, sys, pathlib

def B(vo, h, scene, chip="", sub="", src="", teal=False):
    return dict(vo=vo, h=h, scene=scene, chip=chip, sub=sub, src=src, teal=teal)

EP = {
"hard-water-ep01": [
  B("Does your softened water taste... salty? Yep, you're not imagining it!", "Your softened water tastes **salty**?", "glass", teal=True),
  B("Here's the trick. Your softener swaps calcium and magnesium for sodium. Harder water in, saltier water out!",
    "Hard minerals in. **Sodium** out.", "tank", chip="How a softener works", src="Source: Health Canada"),
  B("Fix number one! Keep one tap unsoftened for drinking and cooking. Health Canada actually recommends it.",
    "Keep one **unsoftened tap** for drinking.", "bypass", chip="Fix 1", src="Source: Health Canada"),
  B("Fix number two! Tune your softener to your real hardness. Your town's water report has the number.",
    "**Tune** the softener to your real hardness.", "dial", chip="Fix 2", sub="Check your town's yearly water report."),
  B("Fix number three! An under-sink reverse osmosis filter pulls the sodium out. Boiling? Nope, it won't.",
    "Reverse osmosis (RO) filter **removes sodium**.", "filter", chip="Fix 3", sub="Boiling does not.", src="Source: Region of Waterloo Public Health"),
  B("Fix number four! Potassium chloride salt means less sodium. But heads up, it's not for everyone. Catch episode three!",
    "Potassium chloride salt: **not for everyone**.", "bags", chip="Fix 4", sub="See Episode 3."),
  B("Salty water? Totally fixable! Save this before you call a plumber!", "Salty water is **fixable**.", "save",
    sub="Save this before you call a plumber.", teal=True, src="General information, not medical advice."),
],
"hard-water-ep02": [
  B("White flakes after boiling. Is it safe?", "White flakes after boiling. **Is it safe?**", "kettle", teal=True),
  B("Those flakes are mostly calcium carbonate. Heat pushes hardness minerals out of the water.",
    "Mostly **calcium carbonate**.", "kettle", chip="What it is", sub="Heat pushes hardness minerals out."),
  B("Health Canada sets no health-based limit for hardness. It's mainly a taste, soap and pipe problem.",
    "**No health-based limit** for hardness.", "pipe", chip="Is it harmful?", src="Source: Health Canada"),
  B("If your water is very hard, or you've had kidney stones, ask your health care provider about your water.",
    "Very hard water or kidney stones? **Ask your provider.**", "doctor", chip="Who should pay attention", src="Source: Health Canada"),
  B("Clean it for under five dollars. Half vinegar, half water. Boil, wait an hour, then rinse.",
    "Clean it for **under $5**.", "vinegar", chip="Quick fix", sub="Half vinegar, half water. Boil, wait 1 hour, rinse."),
  B("Flakes are a nuisance, not poison. Find your number in your town's water report.",
    "A nuisance, **not poison**.", "save", sub="Find your number in your town's water report.", teal=True,
    src="General information, not medical advice."),
],
"hard-water-ep03": [
  B("Softened water isn't for everyone.", "Softened water **isn't for everyone**.", "glass", teal=True),
  B("Softeners add sodium, or potassium if you use potassium salt. Boiling won't remove it.",
    "Softeners add **sodium** or **potassium**.", "tank", chip="Why it matters", sub="Boiling won't remove it."),
  B("Health Canada says children under eight generally should not drink water with sodium from a softener.",
    "Kids **under 8**: use unsoftened water.", "family", chip="Sodium softener", src="Source: Health Canada"),
  B("If you're told to limit sodium, use an unsoftened tap for drinking and cooking.",
    "Told to **limit sodium**? Unsoftened tap.", "bypass", chip="Sodium softener", src="Source: Health Canada"),
  B("With potassium salt, people with kidney disease, or who take medicines that affect potassium, should avoid drinking that water.",
    "Kidney disease or potassium medicines? **Avoid it.**", "bags", chip="Potassium salt", src="Source: Health Canada"),
  B("Not sure? Ask your doctor or pharmacist.", "Not sure? Ask your **doctor or pharmacist**.", "doctor"),
  B("Soft for washing. Unsoftened for drinking. Share this with someone who has a softener.",
    "Soft for washing. **Unsoftened for drinking.**", "save", teal=True, src="General information, not medical advice."),
],
"hard-water-ep04": [
  B("On a private well? No one tests it but you.", "On a private well? **No one tests it but you.**", "well", teal=True),
  B("Public Health Ontario tests well water for bacteria, for free.",
    "Public Health Ontario (PHO) tests it **free**.", "bottle", chip="The free test", sub="E. coli and total coliform bacteria.", src="Source: Public Health Ontario"),
  B("Get a bottle from your public health unit. Don't rinse it. Keep it cool. It must be tested within forty-eight hours.",
    "Test within **48 hours**.", "bottle", chip="How to sample", sub="Don't rinse. Keep cool, not frozen.", src="Source: Public Health Ontario"),
  B("If E. coli is found, stop drinking the water and call your public health unit.",
    "E. coli found? **Stop drinking it.**", "result", chip="Your results", src="Source: Public Health Ontario"),
  B("Test regularly, in spring melt, after heavy rain, and when taste, colour or smell changes.",
    "Test after **spring melt** and **heavy rain**.", "rain", chip="When to test", src="Source: Ontario.ca"),
  B("The free test doesn't check chemicals. Use an accredited lab for those.",
    "Chemicals? Use an **accredited lab**.", "lab", chip="Not in the free test", sub="Roughly $50–$300.", src="Source: Ontario.ca"),
  B("Clear water can still carry bacteria. Share this with a friend on a well.",
    "Clear water can still **carry bacteria**.", "save", teal=True, src="General information, not medical advice."),
],
"hard-water-ep05": [
  B("Softener, filter, or nothing? Start with your number.", "Softener, filter, or nothing?", "doors", teal=True),
  B("Check your town's yearly water report, or test your well at a lab.",
    "Step 1: **know your number**.", "dial", chip="Start here", sub="Town water report, or a lab test for wells."),
  B("A softener costs about one to three thousand dollars installed. An under-sink reverse osmosis filter, a few hundred.",
    "Softener **$1,000–$3,000**. RO filter **$300–$900**.", "coins", chip="Rough costs (CAD)", sub="RO = reverse osmosis. CAD = Canadian dollars."),
  B("Hard water isn't a health risk on its own. Boiling doesn't remove salt.",
    "Hard water **isn't a health risk** on its own.", "pipe", chip="Myth vs fact", src="Source: Health Canada"),
  B("And in Ontario, no one can sell you a softener at your door unless you invited them.",
    "No door-to-door softener sales **unless you invite them**.", "door", chip="Before you sign", sub="10-day cooling-off period.", src="Source: Ontario.ca"),
  B("Know your number first. Then decide.", "Know your number. **Then decide.**", "save", teal=True,
    src="General information, not medical advice."),
],
}

if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1])
    for i, (ep, beats) in enumerate(EP.items(), 1):
        d = out / ep; d.mkdir(parents=True, exist_ok=True)
        (d / "script.json").write_text(json.dumps({"voice": "am_michael", "speed": 1.1 if ep=="hard-water-ep01" else 1.0, "lines": [b["vo"] for b in beats]}, indent=1))
        (d / "beats.json").write_text(json.dumps({"tag": f"Hard Water 101 · Episode {i}", "beats": beats}, indent=1, ensure_ascii=False))
