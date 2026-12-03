// «3 декабря 1926»: вертикальный фильм 9:16, RU или EN. node day03.js <ru|en> [render]
const { chromium } = require("playwright");
const fs = require("fs");
const { spawn, spawnSync, execFileSync } = require("child_process");
const dir = __dirname;
const LANG = process.argv[2] || "ru", mode = process.argv[3] || "build";
const OUT = "/home/user/vyrezka/stories/1926-12-03";
const FF = execFileSync("python3", ["-c", "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"]).toString().trim();
const W = 1080, H = 1920, FPS = 24;
const VO = dir + "/../vo3", MUSIC = dir + "/../vo/music.mp3";
const PAPERS = ["evening star", "washington times", "washington daily news", "rassvet", "daily worker", "bismarck", "milwaukee", "alaska daily"];
const MAST = {
  "evening star": [100, 10, 322, 46], "washington times": [120, 40, 345, 74], "washington daily news": [100, 10, 335, 52],
  rassvet: [72, 18, 338, 78], "daily worker": [75, 12, 338, 45], bismarck: [60, 22, 350, 50], milwaukee: [70, 22, 350, 58], "alaska daily": [42, 20, 378, 48],
};
const SCENES = [
  { h1: ["washington times", ["hall", "flayed"]], h2: ["evening star", ["fate", "hall", "jury"]], mast: "washington times", sil: "hall", layout: "left",
    ru: "Нью-Джерси. Прокурор называет вдову Холл убийцей. Присяжные решают её судьбу сегодня.",
    en: "New Jersey. The prosecutor calls widow Hall a killer. Today the jury decides her fate." },
  { h1: ["washington daily news", [["lita", "demands"], ["rival"]]], h2: ["milwaukee", ["chaplins", "settle"]], mast: "washington daily news", sil: null, layout: "right",
    ru: "Голливуд. Но и у Чаплина свой суд: Лита Грей требует $1 000 000.",
    en: "Hollywood. Chaplin faces his own trial: Lita Grey demands $1,000,000." },
  { h1: ["bismarck", [["ice", "great"], ["lake", "boats"]]], h2: ["milwaukee", ["fight", "free", "ice"]], mast: "bismarck", sil: null, layout: "left",
    ru: "Великие озёра. А на севере зима взяла в плен 40 кораблей — их сковал лёд.",
    en: "Great Lakes. Up north, winter took 40 ships prisoner, locked in the ice." },
  { h1: ["evening star", ["cantonese", "foochow"]], h2: ["daily worker", ["hankow"]], mast: "evening star", sil: null, layout: "right",
    ru: "Китай. Тем временем кантонская армия взяла Фучжоу, а в Ханькоу высаживаются иностранные войска.",
    en: "China. Meanwhile, Cantonese armies take Foochow, and foreign troops land at Hankow." },
  { h1: ["daily worker", ["leonid", "krassin"]], h2: null, mast: "daily worker", sil: null, layout: "left",
    ru: "Лондон. Тело советского посла Леонида Красина кремировано: прах повезут на Красную площадь.",
    en: "London. Soviet envoy Leonid Krasin is cremated. His ashes go to Red Square." },
  { h1: ["rassvet", ["plan", "peterburgskogo"]], h2: null, mast: "rassvet", sil: null, layout: "right",
    ru: "Ленинград. Эмигрантский «Рассвет» печатает план петербургского метро. Первую линию откроют через 29 лет — в 1955-м.",
    en: "Leningrad. A Russian émigré paper in Chicago prints a plan for a metro. The first line opens 29 years later, in 1955." },
  { h1: ["alaska daily", ["verdict", "returned"]], h2: null, mast: "alaska daily", sil: "trio", layout: "left",
    ru: "Сомервилл. Вечером присяжные выносят вердикт: вдова Холл и её братья — невиновны.",
    en: "Somerville. That evening, the jury returns its verdict: widow Hall and her brothers — not guilty." },
  { h1: ["ad:shop"], h2: null, mast: "alaska daily", sil: null, layout: "right",
    ru: "И главное: до Рождества осталось 18 дней для покупок.",
    en: "And most important: only 18 days left to shop before Christmas." },
];
const TITLE = { ru: "3 декабря 1926: Америка ждёт приговора", en: "December 3, 1926: America Awaits a Verdict" };
const VOICE = { ru: "Rodion Zaytsev · ElevenLabs v4", en: "Owen Combs Huff · ElevenLabs v4" };

(async () => {
  const day = JSON.parse(fs.readFileSync(dir + "/day.json", "utf8"));
  const issues = {};
  for (const r of day) { const t = (r.partof_title || [""])[0]; const k = PAPERS.find((p) => t.includes(p)); if (k && !issues[k]) issues[k] = r; }
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  const page = await b.newPage({ viewport: { width: 1280, height: 800 } });
  page.on("pageerror", (e) => console.log("PAGEERR", e.message));
  await page.goto("file:///home/user/vyrezka/index.html#story");
  await page.waitForTimeout(1200);
  await page.keyboard.press("Escape");
  await page.evaluate(() => V.Proc.fontsReady);
  await page.evaluate(async (issues) => {
    const LOC = V.Src.byId.loc; window.__pg = {}; window.__doc = {};
    for (const [k, r] of Object.entries(issues)) {
      const doc = await LOC.open(LOC.fromResult(r)); window.__doc[k] = doc; window.__pg[k] = doc.pages[0];
      window.__pg[k]._heads = await V.Src.headlines(doc.pages[0], { limit: 80, minRatio: 1.5 });
    }
  }, issues);
  const png = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
  const sils = { hall: png(dir + "/s_hall.png"), trio: png(dir + "/s_trio.png") };
  const shop = png(dir + "/c_shop.png");
  const built = await page.evaluate(async ({ SCENES, MAST, sils, shop, LANG, TITLE }) => {
    const U = V.U, Lib = V.Lib;
    const meta = (k) => { const d = window.__doc[k]; return { title: d.title, date: d.date, source: "loc", link: d.link, license: d.license }; };
    const addData = async (data, m, kind, extra) => { const c = await U.blobToCanvas(await (await fetch(data)).blob()); return Lib.add(c, Object.assign(m, extra || {}), kind); };
    const silIds = {};
    for (const [n, d] of Object.entries(sils)) silIds[n] = await addData(d, meta("washington times"), "cut", { silhouette: true });
    const shopId = await addData(shop, meta("alaska daily"), "word");
    const norm = (t) => t.toLowerCase();
    const cutHead = async (k, terms, extend = 1) => {
      const pg = window.__pg[k];
      const groups = Array.isArray(terms[0]) ? terms : [terms];
      const blks = groups.map((g) => pg._heads.find((h) => g.every((t) => norm(h.text).includes(t))));
      if (blks.some((x) => !x)) return { err: k + ": нет заголовка " + JSON.stringify(terms) };
      const x0 = Math.min(...blks.map((b) => b.x)), y0 = Math.min(...blks.map((b) => b.y));
      const x1 = Math.max(...blks.map((b) => b.x + b.w)), y1 = Math.max(...blks.map((b) => b.y + b.h));
      const blk = { x: x0, y: y0, w: (x1 - x0) * extend, h: y1 - y0, size: Math.max(...blks.map((b) => b.size)), text: blks.map((b) => b.text).join(" / ") };
      const { canvas } = await V.Src.cutBlock(pg, blk, { pad: 0.22, maxSide: 1500 });
      const c = V.Cut.make(canvas, V.Cut.rect(0, 0, canvas.width, canvas.height), { edge: "clean", border: Math.max(4, canvas.height * 0.03), seed: 7 });
      return { id: await Lib.add(c, { ...meta(k), text: blk.text }, "word"), text: blk.text };
    };
    const masts = {};
    const cutMast = async (k) => {
      if (masts[k]) return masts[k];
      const pg = window.__pg[k], [x0, y0, x1, y1] = MAST[k], f = pg.width / 420;
      const { canvas } = await V.Src.cropRegion(pg, { x: x0 * f, y: y0 * f, w: (x1 - x0) * f, h: (y1 - y0) * f }, 900);
      const c = V.Cut.make(canvas, V.Cut.rect(0, 0, canvas.width, canvas.height), { edge: "torn", seed: 3 });
      return (masts[k] = await Lib.add(c, meta(k), "page"));
    };
    const scenes = [], log = [], credits = new Map(), heads = [];
    for (const [i, sc] of SCENES.entries()) {
      const hs = [];
      if (sc.h1[0] === "ad:shop") hs.push(shopId);
      else { const r = await cutHead(sc.h1[0], sc.h1[1], sc.extend || 1); if (r.err) log.push(r.err); else { hs.push(r.id); log.push(i + " H1 " + r.text); } }
      if (sc.h2) { const r = await cutHead(sc.h2[0], sc.h2[1]); if (r.err) log.push(r.err); else { hs.push(r.id); log.push(i + " H2 " + r.text); } }
      for (const k of [sc.h1[0] === "ad:shop" ? "alaska daily" : sc.h1[0], sc.h2 && sc.h2[0], sc.mast, sc.sil && "washington times"].filter((k) => k && window.__doc[k])) credits.set(k, meta(k));
      if (!hs.length) { log.push("пропуск сцены " + i); continue; }
      heads.push(hs);
      const scene = V.Gen.chronicle({ headlines: hs, masthead: await cutMast(sc.mast), pool: sc.sil ? [silIds[sc.sil]] : [], layout: sc.layout, seed: 300 + i, aspect: "9:16" });
      const caption = sc[LANG];
      const dur = V.Story.readTime(caption);
      scene.anim.dur = dur;
      scenes.push({ id: "sc_" + U.uid(), scene, caption, dur, trans: V.Story.LOOKS.chronicle.trans[i % 4] });
    }
    const story = { id: "p_1926_12_03_" + LANG, title: TITLE[LANG], lang: LANG, aspect: "9:16", capStyle: "band", look: "chronicle", scenes, credits: [...credits.values()], updated: Date.now() };
    V.Story.open(story); V.Story.changed();
    window.__ids = { silIds, masts, heads };
    return { log, total: V.Story.totalDuration() };
  }, { SCENES, MAST, sils, shop, LANG, TITLE });
  console.log(built.log.join("\n"));
  const durOf = (f) => { const o = spawnSync(FF, ["-i", f], { encoding: "utf8" }).stderr; const m = o.match(/Duration: (\d+):(\d+):([\d.]+)/); return +m[1] * 3600 + +m[2] * 60 + +m[3]; };
  const vo = (f) => ({ data: "data:audio/mpeg;base64," + fs.readFileSync(f).toString("base64"), dur: durOf(f), voice: VOICE[LANG] });
  const n = SCENES.length;
  const voices = { title: vo(`${VO}/${LANG}0.mp3`), end: vo(`${VO}/${LANG}${n + 1}.mp3`), scenes: SCENES.map((_, i) => vo(`${VO}/${LANG}${i + 1}.mp3`)), music: { ...vo(MUSIC), gain: 0.14 } };
  const total = await page.evaluate((v) => {
    const st = V.Story.story; st.voice = { title: v.title, end: v.end }; st.music = v.music;
    st.scenes.forEach((sc, i) => (sc.voice = v.scenes[i])); V.Story.changed(); return V.Story.totalDuration();
  }, voices);
  const cues = await page.evaluate(() => V.Story.voiceCues().map((c) => ({ at: c.at, dur: c.voice.dur })));
  console.log("длительность", total.toFixed(1), "реплик", cues.length);
  fs.mkdirSync(OUT, { recursive: true });
  const name = `1926-12-03-${LANG}`;
  const json = await page.evaluate(() => {
    const st = V.Story.story;
    const ids = [...new Set(st.scenes.flatMap((sc) => V.Scene.scrapIds(sc.scene)))];
    const scraps = ids.map((id) => { const s = V.Lib.get(id); return { id, kind: s.kind, meta: s.meta, created: s.created, data: s.img.toDataURL("image/webp", 0.88) }; });
    return JSON.stringify({ format: "vyrezka-story", version: 1, story: st, scraps });
  });
  fs.writeFileSync(`${OUT}/${name}.json`, json);
  // раскадровка каждые 1.5 с
  fs.mkdirSync(`${dir}/st_${LANG}`, { recursive: true });
  for (const f of fs.readdirSync(`${dir}/st_${LANG}`)) fs.unlinkSync(`${dir}/st_${LANG}/${f}`);
  for (let t = 0.5, k = 0; t < total; t += 1.5, k++) {
    const d = await page.evaluate(([t, w, h]) => { const c = V.U.canvas(w, h); V.Story.renderAt(c.getContext("2d"), t, w, h); return c.toDataURL("image/jpeg", 0.8).split(",")[1]; }, [t, 360, 640]);
    fs.writeFileSync(`${dir}/st_${LANG}/s_${String(k).padStart(3, "0")}.jpg`, Buffer.from(d, "base64"));
  }
  if (mode === "render") {
    const frames = Math.ceil(total * FPS);
    const vid = `${OUT}/${name}-video.mp4`;
    const ff = spawn(FF, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "24", "-pix_fmt", "yuv420p", "-movflags", "+faststart", vid]);
    const done = new Promise((res) => ff.on("close", res));
    await page.evaluate(([w, h]) => { window.__c = V.U.canvas(w, h); }, [W, H]);
    for (let f = 0; f < frames; f += 8) {
      const batch = await page.evaluate(([f0, n, fps, w, h]) => {
        const out = [], x = window.__c.getContext("2d");
        for (let k = f0; k < f0 + n; k++) { V.Story.renderAt(x, k / fps, w, h); out.push(window.__c.toDataURL("image/jpeg", 0.9).split(",")[1]); }
        return out;
      }, [f, Math.min(8, frames - f), FPS, W, H]);
      for (const x of batch) if (!ff.stdin.write(Buffer.from(x, "base64"))) await new Promise((r) => ff.stdin.once("drain", r));
      if (f % 240 === 0) console.log("кадр", f, "/", frames);
    }
    ff.stdin.end(); await done;
    // сведение: голос по местам; музыка приседает под речью глубже (~−15 дБ), громкость −14 LUFS, пик −1.5 dBTP
    const files = [`${LANG}0`, ...SCENES.map((_, i) => `${LANG}${i + 1}`), `${LANG}${n + 1}`];
    const args = ["-y", "-loglevel", "error", "-i", vid];
    files.forEach((f) => args.push("-i", `${VO}/${f}.mp3`));
    args.push("-stream_loop", "-1", "-i", MUSIC);
    const mi = files.length + 1, T = total.toFixed(2);
    let fc = "";
    files.forEach((f, i) => { const ms = Math.round(cues[i].at * 1000); fc += `[${i + 1}:a]aresample=44100,adelay=${ms}|${ms},apad[v${i}];`; });
    fc += files.map((_, i) => `[v${i}]`).join("") + `amix=inputs=${files.length}:normalize=0:duration=longest,atrim=0:${T}[voice];[voice]asplit=2[vo1][vo2];`;
    fc += `[${mi}:a]aresample=44100,atrim=0:${T},volume=0.3,afade=t=in:d=1.5,afade=t=out:st=${(total - 3).toFixed(2)}:d=3[mus];`;
    fc += `[mus][vo2]sidechaincompress=threshold=0.02:ratio=12:attack=30:release=500[duck];`;
    fc += `anoisesrc=color=brown:amplitude=0.01:d=${T},highpass=f=900,lowpass=f=5000[crackle];`;
    fc += `[vo1][duck][crackle]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]`;
    args.push("-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", `${OUT}/${name}.mp4`);
    const mix = spawnSync(FF, args, { encoding: "utf8" });
    if (mix.status) console.log("ошибка сведения:", mix.stderr.slice(-800));
    else fs.unlinkSync(vid);
    console.log("готово", (fs.statSync(`${OUT}/${name}.mp4`).size / 1048576).toFixed(1), "МБ");
  }
  await b.close();
})();
