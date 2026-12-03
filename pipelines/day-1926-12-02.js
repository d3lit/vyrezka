// «Что писали газеты 2 декабря 1926 года»: настоящие заголовки + силуэты → фильм, постер и файл истории
const { chromium } = require("playwright");
const fs = require("fs");
const { spawn, execFileSync } = require("child_process");
const dir = __dirname,
  S = dir + "/..";
const OUT = "/home/user/vyrezka/stories/1926-12-02";
const FF = execFileSync("python3", [
  "-c",
  "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())",
])
  .toString()
  .trim();
const W = 1280,
  H = 720,
  FPS = 24;
const mode = process.argv[2] || "probe";

const PAPERS = [
  "evening star",
  "washington times",
  "washington daily news",
  "daily worker",
  "rassvet",
  "montgomery",
  "alaska daily",
];
// шапки газет: прямоугольник в долях ширины/высоты полосы
// шапки газет: прямоугольник в пикселях миниатюры шириной 420
const MAST = {
  "evening star": [100, 12, 310, 48],
  "washington times": [108, 140, 328, 176],
  "washington daily news": [98, 8, 322, 57],
  "daily worker": [72, 12, 338, 52],
  rassvet: [72, 18, 332, 82],
  montgomery: [58, 12, 372, 52],
  "alaska daily": [38, 12, 388, 47],
};
const SCENES = [
  {
    h1: ["washington times", ["chaplin", "wife"]],
    h2: ["washington daily news", [["lita"], ["grey", "divorce"]]],
    mast: "washington times",
    sil: "chaplin",
    layout: "left",
    caption:
      "Голливуд. Лита Грей ушла от Чарли Чаплина и забрала сыновей: «На этот раз — навсегда».",
  },
  {
    h1: ["washington times", ["hall", "defense", "accuses"]],
    h2: ["washington daily news", ["pig", "woman"]],
    mast: "washington daily news",
    sil: "lawyers",
    layout: "right",
    caption:
      "Нью-Джерси. Процесс года: кто убил священника Холла? Защита зовёт рассказ «Свинарки» вздором.",
  },
  {
    h1: ["rect", "daily worker", [0, 47, 420, 67]],
    h2: ["rect", "rassvet", [2, 104, 124, 131]],
    mast: "rassvet",
    sil: null,
    layout: "left",
    caption:
      "Китай. К Ханькоу идут американские эсминцы. Чикагский «Рассвет»: «Иностранные войска занимают Ханькоу».",
  },
  {
    h1: ["washington daily news", ["capital", "escape", "zero"]],
    extend: 1.18,
    h2: ["evening star", ["riviera"]],
    mast: "evening star",
    sil: null,
    layout: "right",
    caption:
      "Погода. Запад сковал мороз до −32 °C, а на Ривьере — худшие ливни за 50 лет.",
  },
  {
    h1: ["evening star", [["ileana", "mother"], ["with", "cadet"]]],
    h2: null,
    mast: "evening star",
    sil: "ileana",
    layout: "left",
    caption:
      "Светская хроника. Принцесса Илеана весь вечер танцевала с кадетом из Вест-Пойнта.",
  },
  {
    h1: ["rassvet", ["dvorets"]],
    extend: 1.28,
    h2: null,
    mast: "rassvet",
    sil: null,
    layout: "right",
    caption:
      "Лондон. В Кардингтоне строят «дворец-дирижабль» на 100 пассажиров — с каютами, как на пароходе.",
  },
  {
    h1: ["ad:shop"],
    h2: null,
    mast: "alaska daily",
    sil: "es_cartoon",
    layout: "right",
    caption:
      "И главное: до Рождества осталось 19 дней для покупок. «Покупайте заранее!»",
  },
];

(async () => {
  const day = JSON.parse(fs.readFileSync(S + "/day.json", "utf8"));
  const issues = {};
  for (const r of day) {
    const t = (r.partof_title || [""])[0];
    const k = PAPERS.find((p) => t.includes(p));
    if (k && !issues[k]) issues[k] = r;
  }
  const b = await chromium.launch({
    proxy: { server: process.env.HTTPS_PROXY },
  });
  const page = await b.newPage({ viewport: { width: 1280, height: 800 } });
  page.on("pageerror", (e) => console.log("PAGEERR", e.message));
  await page.goto("file:///home/user/vyrezka/index.html#story");
  await page.waitForTimeout(1200);
  await page.keyboard.press("Escape");
  await page.evaluate(() => V.Proc.fontsReady);
  // открыть полосы и найти заголовки
  const heads = await page.evaluate(async (issues) => {
    const LOC = V.Src.byId.loc;
    window.__pg = {};
    window.__doc = {};
    const out = {};
    for (const [k, r] of Object.entries(issues)) {
      const doc = await LOC.open(LOC.fromResult(r));
      window.__doc[k] = doc;
      window.__pg[k] = doc.pages[0];
      const hs = await V.Src.headlines(doc.pages[0], {
        limit: 80,
        minRatio: 1.5,
      });
      window.__pg[k]._heads = hs;
      out[k] = hs.map((h) => Math.round(h.size) + ": " + h.text.slice(0, 60));
    }
    return out;
  }, issues);
  if (mode === "probe") {
    for (const [k, v] of Object.entries(heads))
      console.log("== " + k + "\n  " + v.slice(0, 30).join("\n  "));
    await b.close();
    return;
  }

  // силуэты → библиотека
  const sils = {};
  for (const n of [
    "chaplin",
    "lawyers",
    "ileana",
    "santa",
    "es_cartoon",
    "cartoon_ind",
  ])
    sils[n] =
      "data:image/png;base64," +
      fs.readFileSync(`${dir}/s_${n}.png`).toString("base64");
  const shop =
    "data:image/png;base64," +
    fs.readFileSync(`${S}/seg/c_shop_ad.png`).toString("base64");
  const built = await page.evaluate(
    async ({ SCENES, MAST, sils, shop, issues }) => {
      const U = V.U,
        Lib = V.Lib;
      const meta = (k) => {
        const d = window.__doc[k];
        return {
          title: d.title,
          date: d.date,
          source: "loc",
          link: d.link,
          license: d.license,
        };
      };
      const addData = async (data, m, kind) => {
        const blob = await (await fetch(data)).blob();
        const c = await U.blobToCanvas(blob);
        return Lib.add(c, m, kind);
      };
      const silIds = {};
      const silSrc = {
        chaplin: "washington daily news",
        lawyers: "washington times",
        ileana: "evening star",
        santa: "montgomery",
        es_cartoon: "evening star",
        cartoon_ind: "montgomery",
      };
      for (const [n, d] of Object.entries(sils))
        silIds[n] = await addData(d, meta(silSrc[n]), "cut");
      const shopId = await addData(shop, meta("alaska daily"), "cut");
      const norm = (t) => t.toLowerCase();
      // terms: список слов или список списков (заголовок в несколько колонок склеивается в один вырез)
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
        const pg = window.__pg[k],
          [x0, y0, x1, y1] = MAST[k];
        const { canvas } = await V.Src.cropRegion(
          pg,
          {
            x: (x0 * pg.width) / 420,
            y: (y0 * pg.width) / 420,
            w: ((x1 - x0) * pg.width) / 420,
            h: ((y1 - y0) * pg.width) / 420,
          },
          900,
        );
        const c = V.Cut.make(
          canvas,
          V.Cut.rect(0, 0, canvas.width, canvas.height),
          { edge: "torn", seed: 3 },
        );
        return (masts[k] = await Lib.add(c, meta(k), "page"));
      };
      const scenes = [],
        log = [],
        credits = new Map();
      for (const [i, sc] of SCENES.entries()) {
        const hs = [];
        if (sc.h1[0] === "ad:shop") hs.push(shopId);
        else if (sc.h1[0] === "rect") {
          const pg = window.__pg[sc.h1[1]], [a0, b0, a1, b1] = sc.h1[2], f = pg.width / 420;
          const { canvas } = await V.Src.cropRegion(pg, { x: a0 * f, y: b0 * f, w: (a1 - a0) * f, h: (b1 - b0) * f }, 1500);
          const c = V.Cut.make(canvas, V.Cut.rect(0, 0, canvas.width, canvas.height), { edge: "clean", border: Math.max(4, canvas.height * 0.03), seed: 9 });
          hs.push(await Lib.add(c, meta(sc.h1[1]), "word"));
          credits.set(sc.h1[1], meta(sc.h1[1]));
        }
        else {
          const r = await cutHead(sc.h1[0], sc.h1[1], sc.extend || 1);
          if (r.err) log.push(r.err);
          else {
            hs.push(r.id);
            log.push("H1 " + r.text);
          }
        }
        if (sc.h2 && sc.h2[0] === "rect") {
          const pg = window.__pg[sc.h2[1]], [a0, b0, a1, b1] = sc.h2[2], f = pg.width / 420;
          const { canvas } = await V.Src.cropRegion(pg, { x: a0 * f, y: b0 * f, w: (a1 - a0) * f, h: (b1 - b0) * f }, 1500);
          const c = V.Cut.make(canvas, V.Cut.rect(0, 0, canvas.width, canvas.height), { edge: "clean", border: Math.max(4, canvas.height * 0.03), seed: 11 });
          hs.push(await Lib.add(c, meta(sc.h2[1]), "word"));
        } else if (sc.h2) {
          const r = await cutHead(sc.h2[0], sc.h2[1]);
          if (r.err) log.push(r.err);
          else {
            hs.push(r.id);
            log.push("H2 " + r.text);
          }
        }
        for (const k of [
          sc.h1[0],
          sc.h2 && sc.h2[0],
          sc.mast,
          sc.sil && silSrc[sc.sil],
        ].filter((k) => k && window.__doc[k]))
          credits.set(k, meta(k));
        if (!hs.length) { log.push("пропуск сцены " + i); continue; }
        (window.__heads = window.__heads || []).push(hs);
        const scene = V.Gen.chronicle({
          headlines: hs,
          masthead: await cutMast(sc.mast),
          pool: sc.sil ? [silIds[sc.sil]] : [],
          layout: sc.layout,
          seed: 100 + i,
        });
        const dur = V.Story.readTime(sc.caption);
        scene.anim.dur = dur;
        scenes.push({
          id: "sc_" + U.uid(),
          scene,
          caption: sc.caption,
          dur,
          trans: V.Story.LOOKS.chronicle.trans[i % 4],
        });
      }
      const story = {
        id: "p_1926_12_02",
        title: "Что писали газеты 2 декабря 1926 года",
        aspect: "16:9",
        capStyle: "band",
        look: "chronicle",
        scenes,
        credits: [...credits.values()],
        updated: Date.now(),
      };
      V.Story.open(story);
      V.Story.changed();
      window.__ids = { silIds, masts };
      return { log, total: V.Story.totalDuration() };
    },
    { SCENES, MAST, sils, shop, issues },
  );
  console.log(built.log.join("\n"), "\nдлительность", built.total.toFixed(1));
  // озвучка: голос на заставку, на каждую сцену и на финал + музыкальная подложка
  const VO = __dirname + "/../vo";
  const durOf = (f) => { const o = require("child_process").spawnSync(FF, ["-i", f], { encoding: "utf8" }).stderr; const m = o.match(/Duration: (\d+):(\d+):([\d.]+)/); return +m[1] * 3600 + +m[2] * 60 + +m[3]; };
  const vo = (n) => ({ data: "data:audio/mpeg;base64," + fs.readFileSync(`${VO}/${n}.mp3`).toString("base64"), dur: durOf(`${VO}/${n}.mp3`), voice: "Rodion Zaytsev · ElevenLabs v4" });
  const voices = { title: vo("v0"), end: vo("v8"), scenes: [1, 2, 3, 4, 5, 6, 7].map((i) => vo("v" + i)), music: { ...vo("music"), gain: 0.16 } };
  const total2 = await page.evaluate((v) => {
    const st = V.Story.story;
    st.voice = { title: v.title, end: v.end };
    st.music = v.music;
    st.scenes.forEach((sc, i) => (sc.voice = v.scenes[i]));
    V.Story.changed();
    return V.Story.totalDuration();
  }, voices);
  built.total = total2;
  const cues = await page.evaluate(() => V.Story.voiceCues().map((c) => ({ at: c.at, dur: c.voice.dur })));
  console.log("с озвучкой:", total2.toFixed(1), "с; реплик:", cues.length);
  fs.mkdirSync(OUT, { recursive: true });
  // файл истории
  const json = await page.evaluate(() => {
    const st = V.Story.story;
    const ids = [
      ...new Set(st.scenes.flatMap((sc) => V.Scene.scrapIds(sc.scene))),
    ];
    const scraps = ids.map((id) => {
      const s = V.Lib.get(id);
      return {
        id,
        kind: s.kind,
        meta: s.meta,
        created: s.created,
        data: s.img.toDataURL("image/webp", 0.88),
      };
    });
    return JSON.stringify({
      format: "vyrezka-story",
      version: 1,
      story: st,
      scraps,
    });
  });
  fs.writeFileSync(OUT + "/1926-12-02.json", json);
  // кадры для проверки
  for (const t of [8, 22, 31, 47, 55, 58, 63]) {
    const d = await page.evaluate(
      ([t, w, h]) => {
        const c = V.U.canvas(w, h);
        V.Story.renderAt(c.getContext("2d"), t, w, h);
        return c.toDataURL("image/jpeg", 0.85).split(",")[1];
      },
      [t, 640, 360],
    );
    fs.writeFileSync(`${dir}/frame_${t}.jpg`, Buffer.from(d, "base64"));
  }
  // постер дня: одна доминанта (Чаплины), дата-заголовок, диагональ, 4 заголовка, шапки газет внизу
  const posterData = await page.evaluate(() => {
    const S = V.Scene, U = V.U, sc = S.create("16:9"), W = sc.w, H = sc.h;
    const { silIds, masts } = window.__ids, hd = window.__heads;
    sc.bg = { type: "newsprint", seed: 26, color: null };
    sc.fx = { grain: 0.3, halftone: 0, xerox: 0, sepia: 0.2, contrast: 0.05, vignette: 0.35, tint: "#d7261e", tintAmt: 0 };
    const L = sc.layers;
    const fit = (id, mw, mh) => { const s = V.Lib.get(id); const k = Math.min(mw / s.w, mh / s.h); return Math.max(s.w, s.h) * k; };
    L.push(S.shapeLayer("rect", { x: W * 0.55, y: H * 0.6, w: W * 1.5, h: H * 0.16, rot: -16, color: "#d7261e" }));
    L.push(S.textLayer("2 декабря 1926", { style: "poster", x: W * 0.3, y: H * 0.09, fontSize: 44, maxW: W * 0.7, color: "#141210" }));
    L.push(S.textLayer("что писали газеты", { style: "label", x: W * 0.17, y: H * 0.19, fontSize: 38, maxW: W * 0.4, rot: -2 }));
    L.push(S.scrapLayer(silIds.es_cartoon, { x: W * 0.12, y: H * 0.66, size: fit(silIds.es_cartoon, W * 0.2, H * 0.4), rot: -4 }));
    L.push(S.scrapLayer(hd[2][0], { x: W * 0.27, y: H * 0.33, size: fit(hd[2][0], W * 0.44, H * 0.08), rot: -3 }));
    L.push(S.scrapLayer(hd[3][1], { x: W * 0.38, y: H * 0.78, size: fit(hd[3][1], W * 0.22, H * 0.14), rot: 3 }));
    L.push(S.scrapLayer(silIds.ileana, { x: W * 0.88, y: H * 0.3, size: fit(silIds.ileana, W * 0.16, H * 0.42), rot: 4 }));
    L.push(S.scrapLayer(silIds.chaplin, { x: W * 0.68, y: H * 0.6, size: fit(silIds.chaplin, W * 0.34, H * 0.56), rot: -2 }));
    L.push(S.scrapLayer(hd[0][0], { x: W * 0.64, y: H * 0.2, size: fit(hd[0][0], W * 0.36, H * 0.17), rot: 2 }));
    L.push(S.scrapLayer(hd[1][0], { x: W * 0.3, y: H * 0.48, size: fit(hd[1][0], W * 0.32, H * 0.09), rot: -5 }));
    const mk = Object.values(masts);
    mk.slice(0, 5).forEach((id, i) => L.push(S.scrapLayer(id, { x: W * (0.58 + i * 0.09), y: H * 0.95, size: fit(id, W * 0.085, H * 0.05), rot: 0, shadow: false })));
    const c = U.canvas(1920, 1080);
    S.render(c.getContext("2d"), sc, 99, 0, 0, 1920, 1080, { still: true, res: 1920 / W });
    return c.toDataURL("image/jpeg", 0.92).split(",")[1];
  });
  fs.writeFileSync(OUT + "/1926-12-02-poster.jpg", Buffer.from(posterData, "base64"));
  if (mode === "render" && !process.env.NOVIDEO) {
    const total = built.total,
      frames = Math.ceil(total * FPS);
    const ff = spawn(FF, [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "image2pipe",
      "-framerate",
      String(FPS),
      "-i",
      "-",
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      "27",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      OUT + "/video-only.mp4",
    ]);
    const done = new Promise((res) => ff.on("close", res));
    await page.evaluate(
      ([w, h]) => {
        window.__c = V.U.canvas(w, h);
      },
      [W, H],
    );
    for (let f = 0; f < frames; f += 12) {
      const batch = await page.evaluate(
        ([f0, n, fps, w, h]) => {
          const out = [],
            x = window.__c.getContext("2d");
          for (let k = f0; k < f0 + n; k++) {
            V.Story.renderAt(x, k / fps, w, h);
            out.push(window.__c.toDataURL("image/jpeg", 0.92).split(",")[1]);
          }
          return out;
        },
        [f, Math.min(12, frames - f), FPS, W, H],
      );
      for (const x of batch)
        if (!ff.stdin.write(Buffer.from(x, "base64")))
          await new Promise((r) => ff.stdin.once("drain", r));
    }
    ff.stdin.end();
    await done;
    // сведение: голоса по своим местам, музыка тише и приседает под речью, лёгкий треск плёнки
    const files = ["v0", ...cues.slice(1, -1).map((_, i) => "v" + (i + 1)), "v8"];
    const args = ["-y", "-loglevel", "error", "-i", OUT + "/video-only.mp4"];
    files.forEach((f) => args.push("-i", `${VO}/${f}.mp3`));
    args.push("-stream_loop", "-1", "-i", `${VO}/music.mp3`);
    const n = files.length, mi = n + 1;
    let fc = "";
    files.forEach((f, i) => { const ms = Math.round(cues[i].at * 1000); fc += `[${i + 1}:a]aresample=44100,adelay=${ms}|${ms},apad[v${i}];`; });
    fc += files.map((_, i) => `[v${i}]`).join("") + `amix=inputs=${n}:normalize=0:duration=longest,atrim=0:${total.toFixed(2)}[voice];`;
    fc += `[voice]asplit=2[vo1][vo2];`;
    fc += `[${mi}:a]aresample=44100,atrim=0:${total.toFixed(2)},volume=0.32,afade=t=in:d=1.5,afade=t=out:st=${(total - 3).toFixed(2)}:d=3[mus];`;
    fc += `[mus][vo2]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=600[duck];`;
    fc += `anoisesrc=color=brown:amplitude=0.012:d=${total.toFixed(2)},highpass=f=900,lowpass=f=5000[crackle];`;
    fc += `[vo1][duck][crackle]amix=inputs=3:normalize=0,alimiter=limit=0.95[a]`;
    args.push("-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", OUT + "/1926-12-02.mp4");
    const mix = require("child_process").spawnSync(FF, args, { encoding: "utf8" });
    if (mix.status) console.log("ошибка сведения:", mix.stderr.slice(-800));
    fs.unlinkSync(OUT + "/video-only.mp4");
    console.log("видео со звуком", (fs.statSync(OUT + "/1926-12-02.mp4").size / 1048576).toFixed(1), "МБ");
  }
  await b.close();
})();
