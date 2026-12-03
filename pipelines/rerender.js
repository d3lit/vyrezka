// Перерисовать сохранённую историю: node rr.js <story.json> <out.mp4|stills> [t1,t2,...]
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const { spawn, spawnSync, execSync } = require("child_process");
const FF = execSync('python3 -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"').toString().trim();
const [file, out, times] = process.argv.slice(2);
const W = 1280, H = 720, FPS = 24;
const TMP = path.join(__dirname, "tmp_" + path.basename(file, ".json"));
fs.mkdirSync(TMP, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1280, height: 800 } });
  page.on("pageerror", (e) => console.log("PAGEERR", e.message));
  await page.route(/^https?:.*/, (r) => r.abort());
  await page.addInitScript(() => localStorage.setItem("seenHelp", "true"));
  await page.goto("file:///home/user/vyrezka/index.html#story");
  await page.waitForTimeout(1200);
  await page.evaluate(() => V.Proc.fontsReady);
  const data = fs.readFileSync(file, "utf8");
  const info = await page.evaluate(async (txt) => {
    const data = JSON.parse(txt);
    for (const s of data.scraps || []) await V.Lib.importData(s);
    const st = Object.assign({ credits: [] }, data.story, { id: "p_rr" });
    V.Story.open(st);
    return { total: V.Story.totalDuration(), cues: V.Story.voiceCues().map((c) => ({ at: c.at, data: c.voice.data })), music: st.music ? st.music.data : null, n: st.scenes.length };
  }, data);
  console.log("длина", info.total.toFixed(1), "с, сцен", info.n, "голосов", info.cues.length);
  await page.evaluate(([w, h]) => { window.__c = V.U.canvas(w, h); }, [W, H]);
  if (out === "stills") {
    for (const f of fs.readdirSync(TMP)) if (f.startsWith("s_")) fs.unlinkSync(TMP + "/" + f);
    const ts = times ? times.split(",").map(Number) : Array.from({ length: Math.ceil(info.total / 1.5) }, (_, i) => i * 1.5);
    for (const t of ts) {
      const b64 = await page.evaluate(([t, w, h]) => { V.Story.renderAt(window.__c.getContext("2d"), t, w, h); return window.__c.toDataURL("image/jpeg", 0.85).split(",")[1]; }, [t, W, H]);
      fs.writeFileSync(`${TMP}/s_${String(t.toFixed(2)).padStart(6, "0")}.jpg`, Buffer.from(b64, "base64"));
    }
    spawnSync(FF, ["-y", "-loglevel", "error", "-pattern_type", "glob", "-i", `${TMP}/s_*.jpg`, "-vf", "scale=400:-1,tile=6x" + Math.ceil(ts.length / 6) + ":padding=4", "-frames:v", "1", `${TMP}/sheet.jpg`]);
    console.log(TMP + "/sheet.jpg");
    await b.close();
    return;
  }
  const frames = Math.ceil(info.total * FPS);
  const vOnly = `${TMP}/video.mp4`;
  const ff = spawn(FF, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "24", "-pix_fmt", "yuv420p", vOnly]);
  const done = new Promise((r) => ff.on("close", r));
  for (let f = 0; f < frames; f += 12) {
    const batch = await page.evaluate(([f0, n, fps, w, h]) => {
      const o = [], x = window.__c.getContext("2d");
      for (let k = f0; k < f0 + n; k++) { V.Story.renderAt(x, k / fps, w, h); o.push(window.__c.toDataURL("image/jpeg", 0.92).split(",")[1]); }
      return o;
    }, [f, Math.min(12, frames - f), FPS, W, H]);
    for (const x of batch) if (!ff.stdin.write(Buffer.from(x, "base64"))) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await done;
  await b.close();
  const total = info.total;
  if (!info.cues.length && !info.music) { fs.copyFileSync(vOnly, out); console.log("готово без звука", out); return; }
  const args = ["-y", "-loglevel", "error", "-i", vOnly];
  info.cues.forEach((c, i) => { const p = `${TMP}/v${i}.mp3`; fs.writeFileSync(p, Buffer.from(c.data.split(",")[1], "base64")); args.push("-i", p); });
  let fc = "";
  const n = info.cues.length;
  info.cues.forEach((c, i) => { const ms = Math.round(c.at * 1000); fc += `[${i + 1}:a]aresample=44100,adelay=${ms}|${ms},apad[v${i}];`; });
  fc += info.cues.map((_, i) => `[v${i}]`).join("") + `amix=inputs=${n}:normalize=0:duration=longest,atrim=0:${total.toFixed(2)}[voice];[voice]asplit=2[vo1][vo2];`;
  if (info.music) {
    const mp = `${TMP}/music.mp3`;
    fs.writeFileSync(mp, Buffer.from(info.music.split(",")[1], "base64"));
    args.push("-stream_loop", "-1", "-i", mp);
    fc += `[${n + 1}:a]aresample=44100,atrim=0:${total.toFixed(2)},volume=0.32,afade=t=in:d=1.5,afade=t=out:st=${(total - 3).toFixed(2)}:d=3[mus];[mus][vo2]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=600[duck];`;
    fc += `anoisesrc=color=brown:amplitude=0.012:d=${total.toFixed(2)},highpass=f=900,lowpass=f=5000[crackle];[vo1][duck][crackle]amix=inputs=3:normalize=0,alimiter=limit=0.95[a]`;
  } else fc += `[vo1]anull[a];[vo2]anullsink`;
  args.push("-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out);
  const mix = spawnSync(FF, args, { encoding: "utf8" });
  if (mix.status) console.log("ошибка сведения:", mix.stderr.slice(-800));
  console.log("готово", out, (fs.statSync(out).size / 1048576).toFixed(1), "МБ");
})();
