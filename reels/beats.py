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
  B("Ever boiled water and spotted little white flakes? Is that... safe?", "White flakes after boiling. **Is it safe?**", "kettle", teal=True),
  B("Meet limescale! It's mostly calcium carbonate. Heat pushes the hardness minerals right out of the water.",
    "Mostly **calcium carbonate**.", "scale", chip="What it is", sub="Heat pushes hardness minerals out."),
  B("Good news! Health Canada sets no health-based limit for hardness. It's mostly a taste, soap and pipe problem.",
    "**No health-based limit** for hardness.", "pipe", chip="Is it harmful?", src="Source: Health Canada"),
  B("But if your water is super hard, or you've had kidney stones, have a quick chat with your health care provider.",
    "Very hard water or kidney stones? **Ask your provider.**", "doctor", chip="Who should pay attention", src="Source: Health Canada"),
  B("Now the fun part! Half vinegar, half water. Boil it, wait an hour, rinse. Shiny kettle for under five bucks!",
    "Clean it for **under $5**.", "vinegar", chip="Quick fix", sub="Half vinegar, half water. Boil, wait 1 hour, rinse."),
  B("Flakes are a nuisance, not poison! Check your town's water report to find your number.",
    "A nuisance, **not poison**.", "save", sub="Find your number in your town's water report.", teal=True,
    src="General information, not medical advice."),
],
"hard-water-ep03": [
  B("Soft water feels amazing in the shower. But for drinking? It's not for everyone!", "Softened water **isn't for everyone**.", "shower", teal=True),
  B("Here's why. Softeners add sodium, or potassium if you use potassium salt. And boiling won't take it out.",
    "Softeners add **sodium** or **potassium**.", "tank", chip="Why it matters", sub="Boiling won't remove it."),
  B("Little ones first! Health Canada says kids under eight generally shouldn't drink water with sodium from a softener.",
    "Kids **under 8**: use unsoftened water.", "family", chip="Sodium softener", src="Source: Health Canada"),
  B("Watching your salt? Grab drinking and cooking water from an unsoftened tap.",
    "Told to **limit sodium**? Unsoftened tap.", "bypass", chip="Sodium softener", src="Source: Health Canada"),
  B("Using potassium salt? If you have kidney disease, or take medicines that affect potassium, skip drinking that water.",
    "Kidney disease or potassium medicines? **Avoid it.**", "kidney", chip="Potassium salt", src="Source: Health Canada"),
  B("Not sure? Your doctor or pharmacist can help!", "Not sure? Ask your **doctor or pharmacist**.", "doctor"),
  B("Soft for washing, unsoftened for drinking! Share this with someone who has a softener.",
    "Soft for washing. **Unsoftened for drinking.**", "save", teal=True, src="General information, not medical advice."),
],
"hard-water-ep04": [
  B("Living on a private well? Here's the thing. Nobody tests it but you!", "On a private well? **No one tests it but you.**", "well", teal=True),
  B("Good news! Public Health Ontario tests your well water for bacteria, totally free.",
    "Public Health Ontario (PHO) tests it **free**.", "bottle", chip="The free test", sub="E. coli and total coliform bacteria.", src="Source: Public Health Ontario"),
  B("Grab a bottle from your public health unit. Don't rinse it, keep it cool, and get it tested within forty-eight hours.",
    "Test within **48 hours**.", "dropoff", chip="How to sample", sub="Don't rinse. Keep cool, not frozen.", src="Source: Public Health Ontario"),
  B("If E. coli shows up, stop drinking that water and call your public health unit right away.",
    "E. coli found? **Stop drinking it.**", "result", chip="Your results", src="Source: Public Health Ontario"),
  B("Test regularly, plus after spring melt, heavy rain, or any change in taste, colour or smell.",
    "Test after **spring melt** and **heavy rain**.", "rain", chip="When to test", src="Source: Ontario.ca"),
  B("Heads up! The free test doesn't check chemicals. For those, use an accredited lab.",
    "Chemicals? Use an **accredited lab**.", "lab", chip="Not in the free test", sub="Roughly $50–$300.", src="Source: Ontario.ca"),
  B("Clear water can still carry bacteria! Share this with a friend on a well.",
    "Clear water can still **carry bacteria**.", "save", teal=True, src="General information, not medical advice."),
],
"hard-water-ep05": [
  B("Softener, filter, or nothing at all? Let's figure it out!", "Softener, filter, or nothing?", "doors", teal=True),
  B("Step one, find your hardness number! On town water? Look up your town's yearly drinking water report, or just call the water department.",
    "Town water? Check the **yearly water report**.", "report", chip="Step 1: find your number", sub="Or call your town's water department."),
  B("On a private well? Ask an accredited lab to test hardness. Store test strips give you a quick ballpark.",
    "Private well? Ask an **accredited lab**.", "strip", chip="Step 1: find your number", sub="Store test strips give a rough ballpark.", src="Source: Ontario.ca"),
  B("Step two, read it! Health Canada says eighty to one hundred milligrams per litre is balanced. Over two hundred is poor. Over five hundred, softening is often needed.",
    "80–100 mg/L is balanced. Over 200 is **poor**.", "meter", chip="Step 2: read your number", sub="mg/L = milligrams per litre. Grains per gallon × 17.1 = mg/L.", src="Source: Health Canada"),
  B("Step three, act! Under two hundred? Just descale your kettle. Over two hundred? A softener can help, but keep one unsoftened tap for drinking.",
    "Over 200? Softener **plus one drinking tap**.", "plan", chip="Step 3: decide", sub="Under 200: descaling is often enough.", src="Based on Health Canada guidance", teal=True),
  B("Ballpark costs! A softener runs about one to three thousand dollars installed. An under-sink reverse osmosis filter, a few hundred.",
    "Softener **$1,000–$3,000**. RO filter **$300–$900**.", "coins", chip="Rough costs (CAD)", sub="RO = reverse osmosis. CAD = Canadian dollars."),
  B("Knock knock! In Ontario, nobody can sell you a softener at your door unless you invited them.",
    "No door-to-door softener sales **unless you invite them**.", "door", chip="Before you sign", sub="10-day cooling-off period.", src="Source: Ontario.ca"),
  B("Know your number first, then decide. Easy!", "Know your number. **Then decide.**", "save", teal=True,
    src="General information, not medical advice."),
],
}

if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1])
    for i, (ep, beats) in enumerate(EP.items(), 1):
        d = out / ep; d.mkdir(parents=True, exist_ok=True)
        (d / "script.json").write_text(json.dumps({"voice": "am_michael", "speed": 1.1, "lines": [b["vo"] for b in beats]}, indent=1))
        (d / "beats.json").write_text(json.dumps({"tag": f"Hard Water 101 · Episode {i}", "beats": beats}, indent=1, ensure_ascii=False))
