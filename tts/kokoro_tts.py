"""Make one WAV per voiceover line with Kokoro (Apache-2.0, https://huggingface.co/hexgrad/Kokoro-82M).
Usage: python tts/kokoro_tts.py tts/<series>/<episode>/script.json [...]
script.json: {"voice": "am_michael", "speed": 1.0, "lines": ["...", "..."]}
Writes line-01.wav ... and durations.json next to each script."""
import json, sys, pathlib
import numpy as np, soundfile as sf
from kokoro import KPipeline

pipes = {}
for arg in sys.argv[1:]:
    script = pathlib.Path(arg)
    cfg = json.loads(script.read_text())
    voice, speed = cfg.get("voice", "am_michael"), float(cfg.get("speed", 1.0))
    pipe = pipes.setdefault(voice[0], KPipeline(lang_code=voice[0]))  # a = American, b = British English
    durs = []
    for i, line in enumerate(cfg["lines"], 1):
        audio = np.concatenate([np.asarray(a) for _, _, a in pipe(line, voice=voice, speed=speed)])
        sf.write(script.parent / f"line-{i:02d}.wav", audio, 24000)
        durs.append(round(len(audio) / 24000, 3))
        print(script.parent.name, i, durs[-1], "s")
    (script.parent / "durations.json").write_text(json.dumps({"voice": voice, "speed": speed, "seconds": durs}, indent=1))
