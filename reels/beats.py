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
"renters-ep02": [
  B("Wet windows every winter morning? That's not just water. It's a mould warning!",
    "Wet windows **every morning**?", "wetwin", teal=True),
  B("Here's why. Warm, moist air from showers, cooking and drying laundry hits the cold glass, and turns into water.",
    "Moist air + cold glass = **water**.", "steam", chip="Why it happens", src="Source: Health Canada"),
  B("Leave it, and mould can grow. Mould can irritate your eyes, nose and throat, and make asthma worse.",
    "Mould can make **asthma worse**.", "mouldsill", chip="Why it matters",
    sub="Kids, seniors and people with allergies feel it more.", src="Sources: Health Canada, Toronto Public Health"),
  B("Habit one! Keep indoor humidity between thirty and fifty percent. Run the kitchen and bathroom fans, and leave them on a few minutes after.",
    "Keep humidity **30–50%**. Run the fans.", "hygro", chip="Habit 1", src="Source: Health Canada"),
  B("Habit two! Open the curtains, wipe the window sills every morning, and keep furniture off the outside walls.",
    "Open curtains. **Wipe sills daily.**", "wipe", chip="Habit 2", sub="Keep furniture off outside walls.", src="Source: Health Canada"),
  B("Found a small spot? Scrub it with water and dish soap. No bleach needed! Wear gloves, goggles and a mask.",
    "Small spot? **Soap and water.** No bleach.", "scrub", chip="Clean it",
    sub="Under 1 square metre. Gloves, goggles, N95 mask.", src="Source: Health Canada"),
  B("Renting? Leaks, damp walls and mould on walls are your landlord's job to fix. Tell them in writing, with photos.",
    "Leaks or mouldy walls? **Landlord fixes.**", "email", chip="Renters",
    sub="Ask in writing. Add dated photos.", src="Sources: Ontario Regulation 517/06, Landlord and Tenant Board"),
  B("Not fixed? Don't hold back rent. Call your city's property standards office, or the Landlord and Tenant Board.",
    "Not fixed? Call your **city** or the **Landlord and Tenant Board**.", "cityhall", chip="Next step",
    sub="Don't withhold rent.", src="Source: Landlord and Tenant Board"),
  B("Dry windows, fresh air, mould-free winter! Save this one!",
    "Dry windows. **Mould-free winter.**", "save", teal=True, sub="Save and share with a friend who rents.",
    src="General information, not medical or legal advice."),
],
"renters-ep03": [
  B("Freezing in your rental? Here's a number every Ontario renter should know!",
    "Too cold in your **rental**?", "coldroom", teal=True),
  B("If your landlord controls the heat, Ontario says your unit must stay at twenty degrees or warmer. In Toronto, it's twenty-one, from October to mid-May.",
    "Ontario: at least **20°C**. Toronto: **21°C**.", "thermo", chip="The minimum",
    sub="When your landlord controls the heat.", src="Sources: Ontario Regulation 517/06, City of Toronto"),
  B("Step one! Measure at about chest height, away from outside walls. Write down the date, time and temperature.",
    "Measure it. **Write it down.**", "log", chip="Step 1", sub="1.5 m above the floor, 1 m from outside walls.",
    src="Source: Ontario Regulation 517/06"),
  B("Step two! Tell your landlord in writing. Heat is a vital service, so your landlord can't cut it off.",
    "Heat is a **vital service**.", "email", chip="Step 2", sub="Ask in writing. Keep a copy.", src="Source: Landlord and Tenant Board"),
  B("Still cold? Call your city's by-law office. In Toronto, that's three one one. Or apply to the Landlord and Tenant Board. And don't hold back rent!",
    "Still cold? Call your **city**.", "cityhall", chip="Step 3", sub="Toronto: 311. Don't withhold rent.",
    src="Sources: City of Toronto, Landlord and Tenant Board"),
  B("Using a space heater? Keep it one metre from anything that can burn, plug it right into the wall, and turn it off when you leave or sleep.",
    "Space heater: keep **1 metre** clear.", "heater", chip="Stay safe", sub="Wall outlet only. Off when you leave or sleep.",
    src="Sources: Brampton Fire and Emergency Services, City of Toronto"),
  B("And never heat your home with the oven, a barbecue or a propane heater. That's a carbon monoxide risk!",
    "Never heat with the **oven** or a **barbecue**.", "ovenx", chip="Never do this", sub="Carbon monoxide (CO) risk.",
    src="Source: City of Toronto"),
  B("Know your number, twenty degrees! Save this, and check on a neighbour who lives alone.",
    "Know your number: **20°C**.", "save", teal=True, sub="Check on neighbours who live alone.",
    src="General information, not medical or legal advice."),
],
}

if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1])
    for i, (ep, beats) in enumerate(EP.items(), 1):
        d = out / ep; d.mkdir(parents=True, exist_ok=True)
        (d / "script.json").write_text(json.dumps({"voice": "am_michael", "speed": 1.1, "lines": [b["vo"] for b in beats]}, indent=1))
        (d / "beats.json").write_text(json.dumps({"tag": f"Renters 101 · Episode {i}", "beats": beats}, indent=1, ensure_ascii=False))
