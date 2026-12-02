// Render one Reel: node make_reel.js <beats.json> <durations.json|-> <wav dir|-> <out.mp4>
// Frames from reel.html at 15 fps, voiceover lines laid on the same timeline, 1080x1920 H.264 + AAC.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [beatsF, dursF, wavDir, outF] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(beatsF, 'utf8'));
const durs = dursF === '-' ? spec.beats.map(b => b.vo.split(/\s+/).length / 2.6) : JSON.parse(fs.readFileSync(dursF, 'utf8')).seconds;
const LEAD = 0.4, GAP = 0.45, TAIL = 1.2, FPS = 15;
let t = LEAD; spec.beats.forEach((b, i) => { b.voStart = t; b.start = i ? t - 0.15 : 0; t += durs[i] + GAP; b.end = t - 0.15; });
spec.beats.at(-1).end = t + TAIL; const total = t + TAIL;
const tmp = fs.mkdtempSync('/tmp/reel-');
(async () => {
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.goto('file://' + path.join(__dirname, process.env.REEL_HTML || 'reel2.html')); await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(s => window.setup(s), spec);
  const n = Math.ceil(total * FPS);
  for (let f = 0; f < n; f++) { await pg.evaluate(x => window.render(x), f / FPS); await pg.screenshot({ path: `${tmp}/f${String(f).padStart(5, '0')}.png` }); }
  await br.close();
  const args = ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${tmp}/f%05d.png`];
  if (wavDir !== '-') {
    const parts = spec.beats.map((b, i) => path.join(wavDir, `line-${String(i + 1).padStart(2, '0')}.wav`));
    parts.forEach(p => args.push('-i', p));
    const fl = parts.map((_, i) => `[${i + 1}:a]adelay=${Math.round(spec.beats[i].voStart * 1000)}:all=1[a${i}]`).join(';') +
      ';' + parts.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${parts.length}:normalize=0,apad[aout]`;
    args.push('-filter_complex', fl, '-map', '0:v', '-map', '[aout]', '-c:a', 'aac', '-b:a', '160k');
  }
  args.push('-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-crf', '20', '-t', total.toFixed(2), '-movflags', '+faststart', outF);
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true });
  console.log('done', outF, total.toFixed(1) + 's');
})();
