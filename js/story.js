/* Раздел «Истории»: сценарий, сбор вырезок под сцены, плеер с переходами, фильм */
(function (V) {
  "use strict";
  const U = V.U,
    h = U.h,
    $ = U.$,
    S = V.Scene,
    P = V.Proc;
  const St = (V.Story = { story: null, t: 0, playing: false, abort: null });
  const TR = 0.8; // длительность перехода, с

  St.TRANS = {
    tear: "разрыв бумаги",
    fade: "наплыв",
    iris: "диафрагма",
    slide: "сдвиг",
    shutter: "жалюзи",
    flip: "переворот",
    cut: "склейка",
  };
  St.CAPS = {
    intertitle: "интертитр",
    label: "машинка",
    ransom: "анонимка",
    headline: "заголовок",
    comic: "плашка комикса",
    band: "плашка внизу",
    none: "без подписи",
  };

  /** Стилистики: одна визуальная манера на всю историю */
  St.LOOKS = {
    auto: { label: "по настроению сцен" },
    dada: { label: "Дада-кабаре", palette: "news", cap: "band", trans: ["tear", "cut"] },
    constr: { label: "Конструктивизм", palette: "news", cap: "band", trans: ["slide", "flip"] },
    silent: { label: "Немое кино", palette: "sepia", cap: "intertitle", trans: ["iris", "fade"] },
    noir: { label: "Нуар", palette: "night", cap: "band", trans: ["shutter", "fade"] },
    zine: { label: "Панк-зин", palette: "auto", cap: "band", trans: ["cut", "tear"] },
    popart: { label: "Поп-арт комикс", palette: "pop", cap: "band", trans: ["flip", "slide"] },
    theatre: { label: "Бумажный театр", palette: "auto", cap: "band", trans: ["slide", "iris"] },
    blueprint: { label: "Ретрофутуризм", palette: "blue", cap: "band", trans: ["iris", "shutter"] },
    album: { label: "Альбом путешественника", palette: "sepia", cap: "band", trans: ["fade", "slide"] },
    newsreel: { label: "Киножурнал", palette: "news", cap: "band", trans: ["shutter", "cut", "slide"] },
    chronicle: { label: "Хроника дня", palette: "news", cap: "band", trans: ["tear", "slide", "tear", "fade"] },
  };
  for (const [k, l] of Object.entries(St.LOOKS)) l.id = k;
  /** Плашки подписей: шрифт и цвета каждой стилистики (чистый шрифт, сплошной фон — ради читаемости) */
  St.BANDS = {
    default: { bg: "#141210", fg: "#f3efe4", font: P.FONTS.serif, weight: 400 },
    dada: { bg: "#f3efe4", fg: "#141210", font: P.FONTS.serif, weight: 700, border: "#141210" },
    constr: { bg: "#d7261e", fg: "#ffffff", font: P.FONTS.grotesk, weight: 500, upper: true },
    noir: { bg: "#0d0c0b", fg: "#e8e2d2", font: P.FONTS.mono, weight: 400, border: "#8a8272", size: 0.04 },
    zine: { bg: "#141210", fg: "#f3efe4", font: P.FONTS.russo, weight: 400, upper: true, size: 0.04 },
    popart: { bg: "#f7d548", fg: "#141210", font: P.FONTS.russo, weight: 400, upper: true, border: "#141210", size: 0.04 },
    theatre: { bg: "#3b3127", fg: "#f1ead6", font: P.FONTS.serif, weight: 400 },
    blueprint: { bg: "#0b2a52", fg: "#ffffff", font: P.FONTS.mono, weight: 400, border: "#9fb7d6", size: 0.04 },
    album: { bg: "#f1ead6", fg: "#2b1d0e", font: P.FONTS.mono, weight: 400, border: "#2b1d0e", size: 0.04 },
    newsreel: { bg: "#f3efe4", fg: "#141210", font: P.FONTS.grotesk, weight: 700, upper: true },
    chronicle: { bg: "#141210", fg: "#f3efe4", font: P.FONTS.serif, weight: 400, size: 0.044 },
  };
  /** Раскладка кадра по месту сцены в повествовании: общий план — персонажи (чередуя стороны) — кульминация крупно — финальный общий план */
  St.layoutFor = (sc, i, n) => {
    if (i === 0 || i === n - 1) return "establish";
    if (sc.mood === "chaos" || i === n - 2) return "center";
    if (sc.mood === "tense" && i % 3 === 0) return "pair";
    return i % 2 ? "right" : "left";
  };
  /** Время на чтение подписи: ~14 знаков в секунду плюс время на картинку */
  St.readTime = (text) => Math.max(5, String(text || "").length / 14 + 2.8);
  /** Сцена истории из плана и набора вырезок (используется и сочинителем, и сборщиком примеров) */
  St.buildScene = (sc, ids, i, { look = St.LOOKS.auto, aspect = "16:9", seed = Date.now(), caption, n = 6 } = {}) => {
    const r = U.rng(seed);
    const text = caption != null ? caption : sc.caption || "";
    const lib = ids.map((id) => V.Lib.get(id)).filter(Boolean);
    const phraseWords = String(sc.phrase || "").toLowerCase().split(/\s+/);
    const words = [
      ...lib.filter((s) => s.kind === "word").map((s) => s.id),
      ...V.Lib.list("word").filter((s) => s.meta.text && phraseWords.includes(String(s.meta.text).toLowerCase())).map((s) => s.id),
    ];
    let scene;
    const heads = lib.filter((s) => s.meta && s.meta.headline).map((s) => s.id);
    if ((look.id === "chronicle" || look.id === "newsreel") && heads.length) {
      const pics = lib.filter((s) => !(s.meta && s.meta.headline) && s.kind !== "word").map((s) => s.id);
      const actors = pics.filter((id) => (V.Lib.get(id).meta || {}).character);
      scene = V.Gen.chronicle({ headlines: heads.slice(0, 2), pool: actors.length ? actors : pics.filter((id) => (V.Lib.get(id).meta || {}).silhouette), layout: i % 2 ? "right" : "left", seed: r.int(1, 1e9), aspect });
    } else if (look.id && look.id !== "auto" && V.Gen.FLAVORS[look.id]) {
      scene = V.Gen.frame({ look: look.id, layout: St.layoutFor(sc, i, n), pool: ids, words, phrase: sc.phrase || "", seed: r.int(1, 1e9), aspect, palette: look.palette, capZone: look.cap === "intertitle" ? 0.06 : 0.22 });
    } else {
      const style = V.Gen.STYLES[sc.style] ? (sc.style === "ransom" && !sc.phrase ? "dada" : sc.style) : "dada";
      scene = V.Gen.compose({ style, seed: r.int(1, 1e9), count: ids.length, aspect, pool: ids, phrase: sc.phrase || "", words, anim: (V.Gen.MOOD[sc.mood] || V.Gen.MOOD.calm).anim, palette: look.palette || "auto", autoText: false });
    }
    const trans = look.trans ? look.trans[i % look.trans.length] : St.TRANS[sc.transition] ? sc.transition : "tear";
    const visual = Math.max(5, scene.anim.dur || 5);
    const dur = look.cap === "intertitle" ? visual : Math.max(visual, St.readTime(text));
    scene.anim.dur = dur;
    return { id: "sc_" + U.uid(), scene, caption: text, dur, trans };
  };

  /* ============ модель ============ */
  const blank = () => ({
    id: "p_" + U.uid(),
    title: "Без названия",
    aspect: "16:9",
    capStyle: "intertitle",
    scenes: [],
    credits: [],
    updated: Date.now(),
  });
  const persist = U.debounce(async () => {
    if (!St.story) return;
    St.story.updated = Date.now();
    await V.Store.put("projects", St.story);
    U.ls.set("storyId", St.story.id);
    savedList();
  }, 700);
  St.changed = () => {
    persist();
    film();
    draw();
  };
  St.addScene = (scene, caption = "") => {
    const st = St.story;
    if (!st.scenes.length) st.aspect = scene.aspect;
    st.scenes.push({
      id: "sc_" + U.uid(),
      scene: S.clone(scene),
      caption,
      dur: Math.max(4, scene.anim.dur || 6),
      trans: U.rng(Date.now()).pick(Object.keys(St.TRANS).slice(0, 6)),
    });
    for (const id of S.scrapIds(scene)) addCredit(V.Lib.get(id));
    St.changed();
  };
  St.replaceScene = (i, scene) => {
    const sc = St.story.scenes[i];
    if (!sc) return St.addScene(scene);
    sc.scene = S.clone(scene);
    sc.dur = Math.max(sc.dur, scene.anim.dur || 0);
    St.changed();
  };
  function addCredit(src) {
    const m = (src && (src.meta || src)) || {};
    if (!m.title && !m.source) return;
    if (m.source === "typo") m.title = m.title || "Типография";
    const key = [m.title, m.date].join("|");
    if (St.story.credits.some((c) => [c.title, c.date].join("|") === key))
      return;
    St.story.credits.push({
      title: m.title || "",
      date: m.date || "",
      source: m.source || "",
      link: m.link || "",
      license: m.license || "",
    });
  }
  St.addCredit = addCredit;
  St.open = (story) => {
    St.story = story;
    St.t = 0;
    St.playing = false;
    $("#sTitle").value = story.title;
    $("#sCap").value = story.capStyle || "intertitle";
    $("#sAspect").value = story.aspect || "16:9";
    U.ls.set("storyId", story.id);
    film();
    savedList();
    resize();
  };

  /* ============ шкала времени ============ */
  const capLead = (sc) =>
    St.story.capStyle === "intertitle" && sc.caption && sc.caption.trim()
      ? Math.min(7, 1.4 + sc.caption.length / 14)
      : 0;
  const TITLE = 3.2;
  const VOICE_AT = 0.5; // голос вступает через полсекунды после начала сцены
  const vdur = (v) => (v && v.dur ? v.dur : 0);
  function timeline() {
    const st = St.story,
      segs = [],
      sv = st.voice || {};
    let t = 0;
    if (st.scenes.length && st.title) {
      const total = Math.max(TITLE, vdur(sv.title) ? VOICE_AT + vdur(sv.title) + 0.9 : 0);
      segs.push({ title: true, start: 0, lead: 0, total, voice: sv.title });
      t = total - TR;
    }
    st.scenes.forEach((sc, i) => {
      const lead = capLead(sc);
      // сцена длится не меньше, чем звучит её озвучка
      const total = lead + Math.max(1.5, sc.dur || 5, vdur(sc.voice) ? VOICE_AT + vdur(sc.voice) + 1.1 : 0);
      segs.push({ i, sc, start: t, lead, total, voice: sc.voice });
      t += total - TR;
    });
    if (st.credits.length && st.scenes.length) {
      const total = Math.max(4, vdur(sv.end) ? VOICE_AT + vdur(sv.end) + 1.6 : 0);
      segs.push({ credits: true, start: t, lead: 0, total, voice: sv.end });
      t += total - TR;
    }
    return { segs, total: segs.length ? t + TR : 0 };
  }
  /** Когда вступает каждый голос: [{at, voice}] — для плеера и для сведения звука в фильм */
  St.voiceCues = () =>
    timeline().segs.filter((g) => g.voice && g.voice.data).map((g) => ({ at: g.start + (g.lead || 0) + VOICE_AT, voice: g.voice }));
  St.totalDuration = () => timeline().total;

  /* ============ отрисовка кадра истории ============ */
  const bufs = {};
  const buf = (k, w, hh) => {
    let b = bufs[k];
    if (!b || b.width !== w || b.height !== hh) b = bufs[k] = U.canvas(w, hh);
    return b;
  };
  const capCache = new Map();
  function capBlock(text, style, size, maxW) {
    const key = [text, style, size | 0, maxW | 0].join("|");
    if (!capCache.has(key)) {
      const b =
        style === "ransom"
          ? P.ransom(text, { size, maxW, seed: U.hashStr(text) })
          : P.textBlock(text, {
              style: style === "headline" ? "headline" : style === "comic" ? "caption" : "label",
              size,
              maxW,
              seed: U.hashStr(text),
            });
      capCache.set(key, b);
      if (capCache.size > 80) capCache.delete(capCache.keys().next().value);
    }
    return capCache.get(key);
  }
  function wrap(x, text, maxW) {
    const lines = [];
    for (const para of String(text).split("\n")) {
      let cur = "";
      for (const w of para.split(/\s+/)) {
        const t = cur ? cur + " " + w : w;
        if (x.measureText(t).width > maxW && cur) {
          lines.push(cur);
          cur = w;
        } else cur = t;
      }
      lines.push(cur);
    }
    return lines;
  }
  function filmGrain(x, w, hh, t, seed = 1) {
    const f = Math.floor(t * 12);
    x.save();
    x.globalCompositeOperation = "overlay";
    x.globalAlpha = 0.25;
    const ox = Math.floor(U.hash2(f, seed) * 256),
      oy = Math.floor(U.hash2(f, seed + 1) * 256);
    x.translate(-ox, -oy);
    x.fillStyle = x.createPattern(P.noiseTile(256, 5), "repeat");
    x.fillRect(ox, oy, w, hh);
    x.restore();
    // царапины плёнки
    x.save();
    x.strokeStyle = "rgba(255,255,255,.18)";
    x.lineWidth = 1;
    for (let i = 0; i < 2; i++)
      if (U.hash2(f, i + 40) > 0.55) {
        const sx = U.hash2(f, i + 50) * w;
        x.beginPath();
        x.moveTo(sx, 0);
        x.lineTo(sx + (U.hash2(f, i + 60) - 0.5) * 20, hh);
        x.stroke();
      }
    x.restore();
  }
  function intertitle(x, text, w, hh, t) {
    x.fillStyle = "#0d0c0b";
    x.fillRect(0, 0, w, hh);
    const m = Math.min(w, hh);
    x.strokeStyle = "rgba(240,234,220,.85)";
    x.lineWidth = Math.max(1, m * 0.004);
    x.strokeRect(m * 0.05, m * 0.05, w - m * 0.1, hh - m * 0.1);
    x.lineWidth = Math.max(1, m * 0.0015);
    x.strokeRect(m * 0.065, m * 0.065, w - m * 0.13, hh - m * 0.13);
    // угловые завитки
    x.fillStyle = "rgba(240,234,220,.85)";
    for (const [cx, cy] of [
      [m * 0.065, m * 0.065],
      [w - m * 0.065, m * 0.065],
      [m * 0.065, hh - m * 0.065],
      [w - m * 0.065, hh - m * 0.065],
    ]) {
      x.beginPath();
      x.arc(cx, cy, m * 0.012, 0, 7);
      x.fill();
    }
    let fs = m * 0.068;
    x.font = `400 ${fs}px ${P.FONTS.serif}`;
    let lines = wrap(x, text, w * 0.74);
    while (lines.length * fs * 1.3 > hh * 0.7 && fs > m * 0.03) {
      fs *= 0.9;
      x.font = `400 ${fs}px ${P.FONTS.serif}`;
      lines = wrap(x, text, w * 0.74);
    }
    x.fillStyle = "#f0eadc";
    x.textAlign = "center";
    x.textBaseline = "middle";
    const y0 = hh / 2 - ((lines.length - 1) * fs * 1.3) / 2;
    lines.forEach((l, i) => x.fillText(l, w / 2, y0 + i * fs * 1.3));
    x.textAlign = "start";
    x.globalAlpha = 1;
    filmGrain(x, w, hh, t, 3);
    if (U.hash2(Math.floor(t * 12), 9) > 0.8) {
      x.fillStyle = "rgba(255,255,255,.04)";
      x.fillRect(0, 0, w, hh);
    }
  }
  const TXT = {
    ru: { end: "Конец", from: "Вырезано из:", made: "Собрано в «Вырезке» из открытых архивов", kicker: "«ВЫРЕЗКА» ПОКАЗЫВАЕТ" },
    en: { end: "The End", from: "Clipped from:", made: "Made with Vyrezka from open archives", kicker: "VYREZKA PRESENTS" },
  };
  const tx = (k) => (TXT[St.story.lang] || TXT.ru)[k];
  function credits(x, w, hh, t) {
    x.fillStyle = "#141210";
    x.fillRect(0, 0, w, hh);
    const m = Math.min(w, hh);
    x.fillStyle = "#f0eadc";
    x.textAlign = "center";
    x.globalAlpha = U.clamp(t * 1.5, 0, 1);
    x.font = `700 ${m * 0.11}px ${P.FONTS.serif}`;
    x.fillText(tx("end"), w / 2, hh * 0.2);
    x.globalAlpha = 1;
    x.font = `500 ${m * 0.035}px ${P.FONTS.grotesk}`;
    x.fillStyle = "#b8ad97";
    x.fillText(tx("from"), w / 2, hh * 0.31);
    x.fillStyle = "#f0eadc";
    const list = St.story.credits.slice(0, 12);
    const fs = Math.min(
      m * 0.035,
      (hh * 0.48) / Math.max(1, list.length) / 1.35,
    );
    x.font = `400 ${fs}px ${P.FONTS.mono}`;
    const over = Math.max(0, list.length * fs * 1.35 - hh * 0.48);
    const scroll = Math.min(over, Math.max(0, t - 1) * fs * 0.6);
    list.forEach((c, i) => {
      const line = [c.title, c.date, V.Src.label(c.source)]
        .filter(Boolean)
        .join(" · ");
      x.globalAlpha = U.clamp((t - i * 0.12) * 2, 0, 1);
      x.fillText(
        line.length > 80 ? line.slice(0, 78) + "…" : line,
        w / 2,
        hh * 0.39 + i * fs * 1.35 - scroll,
      );
    });
    x.globalAlpha = 1;
    x.font = `400 ${m * 0.028}px ${P.FONTS.serif}`;
    x.fillStyle = "#b8ad97";
    x.fillText(tx("made"), w / 2, hh * (hh > w * 1.2 ? 0.8 : 0.93));
    x.textAlign = "start";
    filmGrain(x, w, hh, t, 7);
  }
  /** Холодное открытие: не пустая карточка, а самый сильный кадр фильма крупно (тизер кульминации),
      поверх — название, слово за словом. Зритель с первой секунды видит, про что фильм. */
  function titleCard(x, w, hh, t) {
    const st = St.story, Bd = St.BANDS[st.look] || St.BANDS.default, ds = V.DS.look(st.look);
    const n = st.scenes.length;
    const tz = st.scenes[st.teaser != null ? st.teaser : n >= 3 ? n - 2 : 0];
    const m = Math.min(w, hh);
    if (tz) {
      const plan = V.Beats.plan(tz.scene, 8, st.look || "default");
      const hero = plan.head || plan.pic;
      const a = hero ? { s: 1.6, fx: hero.x, fy: hero.y } : { s: 1.2, fx: tz.scene.w / 2, fy: tz.scene.h / 2 };
      const k = t / 4;
      S.render(x, tz.scene, 6, 0, 0, w, hh, { res: w / tz.scene.w, cam: { s: a.s * (1.08 - 0.08 * k), fx: a.fx, fy: a.fy } });
    } else {
      x.drawImage(P.paper(Math.round(w), Math.round(hh), "newsprint", 11), 0, 0);
    }
    // затемнение слева — место для названия
    const vert = hh > w * 1.2;
    const g = vert ? x.createLinearGradient(0, 0, 0, hh) : x.createLinearGradient(0, 0, w, 0);
    if (vert) {
      g.addColorStop(0, "rgba(10,9,8,.9)");
      g.addColorStop(0.42, "rgba(10,9,8,.82)");
      g.addColorStop(0.62, "rgba(10,9,8,.25)");
      g.addColorStop(1, "rgba(10,9,8,.15)");
    } else {
      g.addColorStop(0, "rgba(10,9,8,.93)");
      g.addColorStop(0.6, "rgba(10,9,8,.78)");
      g.addColorStop(1, "rgba(10,9,8,.3)");
    }
    x.fillStyle = g;
    x.fillRect(0, 0, w, hh);
    const yrs = st.credits.map((c) => U.yearOf(c.date)).filter(Boolean).sort();
    const span = yrs.length ? (yrs[0] === yrs[yrs.length - 1] ? String(yrs[0]) : yrs[0] + "–" + yrs[yrs.length - 1]) : "";
    x.save();
    const L = w * V.DS.GRID.margin * 1.3;
    // кикер
    const kf = U.clamp(t / 0.3, 0, 1);
    x.globalAlpha = kf;
    x.font = `600 ${m * V.DS.TYPE.tag * 1.15}px ${ds.tag}`;
    x.fillStyle = "#f3efe4";
    const KY = vert ? 0.12 : 0.3, TY = vert ? 0.16 : 0.37, TW = vert ? 0.84 : 0.7;
    x.fillText(tx("kicker") + (span ? "   ·   " + span : ""), L, hh * KY);
    x.fillStyle = ds.accent === "#e8e2d2" || ds.dark ? "#f3efe4" : ds.accent;
    x.fillRect(L, hh * (KY + 0.035 * (vert ? 0.6 : 1)), w * 0.12 * U.ease.outCubic(kf), m * 0.01);
    // название — по словам, каждое «штампуется» за 0.18 с
    let fs = m * V.DS.TYPE.title;
    const title = Bd.upper ? st.title.toUpperCase() : st.title;
    x.font = `700 ${fs}px ${ds.display}`;
    let lines = wrap(x, title, w * TW);
    while (lines.length > (vert ? 5 : 3) && fs > m * 0.05) { fs *= 0.9; x.font = `700 ${fs}px ${ds.display}`; lines = wrap(x, title, w * TW); }
    x.textBaseline = "top";
    x.fillStyle = "#f6f1e4";
    let wi = 0;
    lines.forEach((l, li) => {
      let cx = L;
      for (const word of l.split(" ")) {
        const q = U.clamp((t - 0.35 - wi * 0.14) / V.DS.MOTION.snap, 0, 1);
        wi++;
        const ww = x.measureText(word + " ").width;
        if (q > 0) {
          const sc = 1.25 - 0.25 * U.ease.outBack(q);
          x.save();
          x.globalAlpha = Math.min(1, q * 1.5);
          x.translate(cx, hh * TY + li * fs * 1.08);
          x.scale(sc, sc);
          x.fillText(word, 0, 0);
          x.restore();
        }
        cx += ww;
      }
    });
    x.restore();
    x.textBaseline = "alphabetic";
    filmGrain(x, w, hh, t, 5);
  }
  /** Подпись-плашка: до 2 строк, не шире ~68% кадра. Слова появляются вслед за диктором (или с темпом чтения),
      ключевая цифра или «цитата» — под маркером, датлайн — отдельной меткой над плашкой. Длинная подпись идёт частями. */
  const capLayout = new Map();
  function bandParts(text, seg) {
    const key = text + "|" + (seg.voice ? seg.voice.dur : 0) + "|" + St.story.look;
    if (capLayout.has(key)) return capLayout.get(key);
    const dl = V.Beats.dateline(text), body = dl.rest, off0 = text.indexOf(body);
    const keyP = V.Beats.keyPhrase(body);
    const kA = keyP ? body.indexOf(keyP) : -1, kB = kA + keyP.length;
    const vd = seg.voice && seg.voice.dur;
    const total = text.length || 1;
    const timeAt = (off) => (vd ? VOICE_AT + vd * ((off0 + off) / total) - V.DS.MOTION.wordLead : 0.35 + off / 30);
    // слова с их временем и признаком «ключ»
    const words = [];
    const re = /\S+/g;
    let m;
    while ((m = re.exec(body))) words.push({ w: m[0], off: m.index, t: timeAt(m.index), key: kA >= 0 && m.index >= kA && m.index < kB });
    // части: по предложениям, не длиннее ~90 знаков
    const parts = [];
    let cur = [];
    const len = (ws) => ws.reduce((a, b) => a + b.w.length + 1, 0);
    words.forEach((wd, i) => {
      cur.push(wd);
      const endSent = /[.!?»…]$/.test(wd.w) && i < words.length - 1;
      if ((endSent && len(cur) > 34) || len(cur) > 92) { parts.push(cur); cur = []; }
    });
    if (cur.length) parts.length && len(cur) < 18 ? parts[parts.length - 1].push(...cur) : parts.push(cur);
    const res = { tag: dl.tag, parts };
    capLayout.set(key, res);
    if (capLayout.size > 60) capLayout.delete(capLayout.keys().next().value);
    return res;
  }
  function band(x, text, ts, w, hh, seg) {
    const Bd = St.BANDS[St.story.look] || St.BANDS.default, ds = V.DS.look(St.story.look);
    const { tag, parts } = bandParts(text, seg || {});
    if (!parts.length) return hh;
    // какая часть сейчас
    let pi = 0;
    for (let i = 1; i < parts.length; i++) if (ts >= parts[i][0].t - 0.12) pi = i;
    const part = parts[pi];
    const nextT = pi < parts.length - 1 ? parts[pi + 1][0].t - 0.12 : Infinity;
    const up = (s) => (Bd.upper ? s.toUpperCase() : s);
    const vert = hh > w * 1.2;
    let fs = vert ? w * 0.062 : hh * Math.max(Bd.size || 0, V.DS.TYPE.caption);
    const maxW = w * (vert ? 0.8 : 0.68);
    const layout = () => {
      x.font = `${Bd.weight} ${fs}px ${Bd.font}`;
      const sp = x.measureText(" ").width, lines = [[]];
      let lw = 0;
      for (const wd of part) {
        const ww = x.measureText(up(wd.w)).width;
        if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
        lines[lines.length - 1].push({ wd, x: lw, ww });
        lw += ww + sp;
      }
      return lines;
    };
    let lines = layout();
    while (lines.length > (vert ? 3 : 2) && fs > (vert ? w * 0.04 : hh * 0.03)) { fs *= 0.92; lines = layout(); }
    const lh = fs * 1.3, pad = fs * 0.7;
    const bw = Math.max(...lines.map((l) => { const e = l[l.length - 1]; return e ? e.x + e.ww : 0; })) + pad * 2;
    const bh = lines.length * lh + pad * 1.2;
    const bx = w * (vert ? 0.07 : V.DS.GRID.margin), by = hh - bh - hh * (vert ? 0.2 : 0.045);
    const a = U.clamp((ts - (part[0].t - 0.25)) / 0.25, 0, 1) * U.clamp((nextT - ts) / 0.12, 0, 1);
    if (a <= 0) return by;
    x.save();
    x.globalAlpha = a;
    x.shadowColor = "rgba(0,0,0,.35)";
    x.shadowBlur = 10;
    x.shadowOffsetY = 3;
    x.fillStyle = Bd.bg;
    x.fillRect(bx, by, bw, bh);
    x.shadowColor = "transparent";
    if (Bd.border) { x.strokeStyle = Bd.border; x.lineWidth = Math.max(1.5, fs * 0.07); x.strokeRect(bx, by, bw, bh); }
    x.textBaseline = "middle";
    x.font = `${Bd.weight} ${fs}px ${Bd.font}`;
    lines.forEach((l, li) => {
      const cy = by + pad * 0.6 + lh * li + lh / 2;
      // маркер под ключевыми словами: протягивается слева направо, пока слово звучит
      l.forEach((it, k) => {
        if (!it.wd.key) return;
        const q = U.clamp((ts - it.wd.t) / V.DS.MOTION.quick, 0, 1);
        if (q <= 0) return;
        const nx = l[k + 1] && l[k + 1].wd.key ? l[k + 1].x - it.x : it.ww + fs * 0.12;
        x.fillStyle = ds.mark;
        x.fillRect(bx + pad + it.x - fs * 0.08, cy - fs * 0.62, (nx + fs * 0.08) * U.ease.outCubic(q), fs * 1.2);
      });
      l.forEach((it) => {
        const q = U.clamp((ts - it.wd.t) / 0.18, 0, 1);
        if (q <= 0) return;
        x.globalAlpha = a * q;
        x.fillStyle = it.wd.key && ts > it.wd.t ? ds.markFg || "#141210" : Bd.fg;
        x.fillText(up(it.wd.w), bx + pad + it.x, cy + (1 - U.ease.outCubic(q)) * fs * 0.25);
      });
    });
    x.globalAlpha = a;
    // датлайн-метка: где и когда — сразу, ещё до первых слов
    if (tag && pi === 0) {
      const ta = U.clamp((ts - 0.15) / 0.25, 0, 1);
      const tf = vert ? w * 0.042 : hh * V.DS.TYPE.tag;
      x.font = `600 ${tf}px ${ds.tag}`;
      const tw = x.measureText(tag.toUpperCase()).width + tf * 1.4;
      x.globalAlpha = a * ta;
      x.fillStyle = ds.accent === "#e8e2d2" || ds.dark ? ds.ink : ds.accent;
      x.fillRect(bx, by - tf * 1.75, tw * U.ease.outCubic(ta), tf * 1.75);
      x.fillStyle = ds.dark ? "#0d0c0b" : "#ffffff";
      x.fillText(tag.toUpperCase(), bx + tf * 0.7, by - tf * 0.86);
    }
    x.restore();
    return by;
  }
  /** Полоса-прогресс сверху, как в сторис: сколько сцен и где мы сейчас */
  function ticker(x, seg, ts, w, hh) {
    const st = St.story, n = st.scenes.length;
    if (n < 3 || st.look === "silent") return;
    const ds = V.DS.look(st.look);
    const first = st.scenes[0] && st.scenes[0].scene;
    const dark = ds.dark || (first && V.DS.darkPaper(first.bg && first.bg.type));
    const m = w * V.DS.GRID.margin, gap = hh * 0.008, th = Math.max(2, Math.min(hh, w) * 0.006), y = hh * (hh > w * 1.2 ? 0.045 : 0.03);
    const sw = (w - m * 2 - gap * (n - 1)) / n;
    const D = seg.total - seg.lead;
    x.save();
    for (let i = 0; i < n; i++) {
      const sx = m + i * (sw + gap);
      x.fillStyle = dark ? "rgba(255,255,255,.28)" : "rgba(20,18,16,.18)";
      x.fillRect(sx, y, sw, th);
      const f = i < seg.i ? 1 : i === seg.i ? U.clamp(ts / D, 0, 1) : 0;
      if (f > 0) { x.fillStyle = dark ? "rgba(255,255,255,.9)" : ds.accent; x.fillRect(sx, y, sw * f, th); }
    }
    x.restore();
  }
  function caption(x, sc, ts, w, hh, seg) {
    if (St.story.capStyle === "band") { const tx = (sc.caption || "").trim(); return tx ? band(x, tx, ts, w, hh, seg) : hh; }
    const style = St.story.capStyle;
    const text = (sc.caption || "").trim();
    if (!text || style === "intertitle" || style === "none") return;
    const m = Math.min(w, hh);
    if (style === "label") {
      const b = capBlock(text, "label", m * 0.06, w * 0.82);
      const k = Math.min(1, (w * 0.86) / b.canvas.width),
        bw = b.canvas.width * k,
        bh = b.canvas.height * k;
      const n = Math.floor(Math.max(0, ts - 0.4) * 30);
      x.save();
      x.translate(w / 2, hh - bh / 2 - m * 0.04);
      x.rotate(-0.012);
      x.shadowColor = "rgba(0,0,0,.35)";
      x.shadowBlur = 8;
      x.shadowOffsetY = 3;
      x.beginPath();
      const pad = 6;
      x.rect(-bw / 2 - pad, -bh / 2 - pad, bw + pad * 2, bh + pad * 2);
      x.clip();
      // фон «бумажки» виден сразу, буквы печатаются
      x.fillStyle = "#f1ead6";
      x.fillRect(-bw / 2 + 2, -bh / 2 + 2, bw - 4, bh - 4);
      x.beginPath();
      b.boxes
        .slice(0, n)
        .forEach((bx) =>
          x.rect(
            -bw / 2 + bx.x * k - 1,
            -bh / 2 + bx.y * k - 2,
            bx.w * k + 2,
            bx.h * k + 4,
          ),
        );
      x.clip();
      x.shadowColor = "transparent";
      x.drawImage(b.canvas, -bw / 2, -bh / 2, bw, bh);
      x.restore();
    } else if (style === "ransom") {
      const b = capBlock(text, "ransom", m * 0.065, (w * 0.84) / 0.9);
      const k = Math.min(
          1,
          (w * 0.9) / b.canvas.width,
          (hh * 0.42) / b.canvas.height,
        ),
        bw = b.canvas.width * k,
        bh = b.canvas.height * k;
      const n = Math.floor(Math.max(0, ts - 0.3) * 16);
      x.save();
      x.translate(w / 2 - bw / 2, hh - bh - m * 0.05);
      x.beginPath();
      b.boxes
        .slice(0, n)
        .forEach((bx) =>
          x.rect(bx.x * k - 3, bx.y * k - 3, bx.w * k + 6, bx.h * k + 6),
        );
      x.clip();
      x.drawImage(b.canvas, 0, 0, bw, bh);
      x.restore();
    } else if (style === "headline") {
      const b = capBlock(text, "headline", m * 0.055, w * 0.8);
      const k = Math.min(1, (w * 0.86) / b.canvas.width),
        bw = b.canvas.width * k,
        bh = b.canvas.height * k;
      const f = U.ease.outCubic(U.clamp((ts - 0.2) / 0.6, 0, 1));
      x.save();
      x.translate(
        m * 0.05 - (1 - f) * (bw + m * 0.1) + bw / 2,
        m * 0.06 + bh / 2,
      );
      x.rotate(-0.025);
      x.shadowColor = "rgba(0,0,0,.4)";
      x.shadowBlur = 10;
      x.shadowOffsetY = 4;
      x.drawImage(b.canvas, -bw / 2, -bh / 2, bw, bh);
      x.restore();
    } else if (style === "comic") {
      const b = capBlock(text, "comic", m * 0.085, w * 0.55);
      const k = Math.min(1, (w * 0.6) / b.canvas.width),
        bw = b.canvas.width * k,
        bh = b.canvas.height * k;
      const f = U.ease.outBack(U.clamp((ts - 0.15) / 0.4, 0, 1));
      x.save();
      x.translate(m * 0.04 + bw / 2, m * 0.04 + bh / 2);
      x.scale(Math.max(0.01, f), Math.max(0.01, f));
      x.rotate(-0.02);
      x.drawImage(b.canvas, -bw / 2, -bh / 2, bw, bh);
      x.restore();
    }
  }
  function renderSeg(x, seg, tl, w, hh) {
    if (seg.credits) return credits(x, w, hh, tl);
    if (seg.title) return titleCard(x, w, hh, tl);
    const sc = seg.sc;
    if (tl < seg.lead) {
      intertitle(x, sc.caption, w, hh, tl);
      const fadeIn = seg.lead - 0.35;
      if (tl > fadeIn) {
        x.save();
        x.globalAlpha = (tl - fadeIn) / 0.35;
        S.render(x, sc.scene, 0, 0, 0, w, hh, { res: w / sc.scene.w });
        x.restore();
      }
      return;
    }
    const ts = tl - seg.lead;
    const look = St.story.look || "default", ds = V.DS.look(look);
    const D = Math.max(1, seg.total - seg.lead);
    const plan = V.Beats.plan(sc.scene, D, look);
    const seed = (seg.i || 0) * 17 + 3;
    S.render(x, sc.scene, ts, 0, 0, w, hh, {
      res: w / sc.scene.w,
      cam: V.Beats.camAt(plan, ts),
      overlay: (sx, t) => V.Beats.overlay(sx, plan, t, ds, seed),
    });
    ticker(x, seg, ts, w, hh);
    const top = caption(x, sc, ts, w, hh, seg);
    // главная цифра сцены: штамп на бите после крупного заголовка
    const fact = sc.fact === false ? null : sc.fact || V.Beats.fact(sc.caption);
    if (fact && !fact.year && St.story.capStyle !== "none") {
      const bi = plan.beats.findIndex((b) => b.kind === "read");
      let at = plan.beats[bi + 1] ? plan.beats[bi + 1].t0 + 0.25 : bi >= 0 ? plan.beats[bi].t0 + 1.1 : D * 0.45;
      // с диктором цифра падает ровно тогда, когда её произносят
      const vd = seg.voice && seg.voice.dur, pos = (sc.caption || "").indexOf(fact.match);
      if (vd && pos >= 0) at = VOICE_AT + (vd * pos) / Math.max(1, sc.caption.length);
      if (ts > at) {
        // место выбираем один раз на бит — штамп не прыгает, пока камера едет
        const bt = V.Beats.beatAt(plan, at + 0.05);
        const avoid = V.Beats.screenRects(plan, V.Beats.camAt(plan, Math.min(bt.t1 - 0.01, at + 1.2)), sc.scene, w, hh);
        V.Beats.stamp(x, fact, ts - at, w, hh, ds, avoid, top);
      }
    }
  }
  function tornEdge(p, w, hh, seed) {
    const r = U.rng(seed),
      pts = [];
    const ex = (1 - p) * w * 1.2 - w * 0.1;
    let walk = 0;
    for (let y = -10; y <= hh + 10; y += 9) {
      walk = walk * 0.7 + (r() - 0.5) * 14;
      pts.push([ex + walk + (y / hh) * w * 0.08, y]);
    }
    return pts;
  }
  function transition(x, type, A, B, p, w, hh, seed) {
    const e = U.ease.inOutCubic(p);
    x.save();
    switch (type) {
      case "cut":
        x.drawImage(p < 0.5 ? A : B, 0, 0);
        break;
      case "fade":
        x.drawImage(A, 0, 0);
        x.globalAlpha = e;
        x.drawImage(B, 0, 0);
        break;
      case "slide":
        x.drawImage(A, -e * w, 0);
        x.drawImage(B, (1 - e) * w, 0);
        break;
      case "iris": {
        x.drawImage(A, 0, 0);
        x.beginPath();
        x.arc(w / 2, hh / 2, e * Math.hypot(w, hh) * 0.55, 0, 7);
        x.clip();
        x.drawImage(B, 0, 0);
        break;
      }
      case "flip": {
        x.fillStyle = "#0d0c0b";
        x.fillRect(0, 0, w, hh);
        const k = p < 0.5 ? 1 - p * 2 : p * 2 - 1;
        x.translate(w / 2, 0);
        x.scale(Math.max(0.001, k), 1);
        x.drawImage(p < 0.5 ? A : B, -w / 2, 0);
        break;
      }
      case "shutter": {
        x.drawImage(A, 0, 0);
        const n = 8,
          sh = hh / n;
        x.beginPath();
        for (let i = 0; i < n; i++)
          x.rect(0, i * sh, w, sh * U.clamp(e * 1.3 - (i / n) * 0.3, 0, 1));
        x.clip();
        x.drawImage(B, 0, 0);
        break;
      }
      default: {
        // разрыв бумаги
        x.drawImage(B, 0, 0);
        const pts = tornEdge(e, w, hh, seed);
        const poly = [[-20, -20], ...pts, [-20, hh + 20]];
        x.save();
        P.pathPts(x, poly);
        x.clip();
        x.drawImage(A, 0, 0);
        x.restore();
        x.shadowColor = "rgba(0,0,0,.45)";
        x.shadowBlur = 12;
        x.shadowOffsetX = 4;
        x.strokeStyle = "#f2eee4";
        x.lineWidth = Math.max(4, w * 0.008);
        x.lineJoin = "round";
        x.beginPath();
        pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)));
        x.stroke();
      }
    }
    x.restore();
  }
  /** Кадр истории в момент T */
  St.renderAt = (x, T, w, hh) => {
    const { segs } = timeline();
    x.fillStyle = "#0d0c0b";
    x.fillRect(0, 0, w, hh);
    if (!segs.length) return;
    const act = segs.filter((s) => T >= s.start && T < s.start + s.total);
    if (!act.length) {
      const last = segs[segs.length - 1];
      renderSeg(x, last, Math.min(T - last.start, last.total), w, hh);
      return;
    }
    if (act.length === 1) {
      renderSeg(x, act[0], T - act[0].start, w, hh);
      return;
    }
    const [a, b] = act;
    const A = buf("A", w, hh),
      B = buf("B", w, hh);
    const ax = A.getContext("2d"),
      bx = B.getContext("2d");
    ax.clearRect(0, 0, w, hh);
    bx.clearRect(0, 0, w, hh);
    renderSeg(ax, a, T - a.start, w, hh);
    renderSeg(bx, b, T - b.start, w, hh);
    const p = U.clamp((T - b.start) / TR, 0, 1);
    transition(
      x,
      b.credits ? "fade" : (a.sc && a.sc.trans) || "fade",
      A,
      B,
      p,
      w,
      hh,
      (a.i || 0) * 31 + 7,
    );
  };

  /* ============ плеер ============ */
  let cv,
    ctx,
    dpr = 1,
    raf = 0,
    lastTs = 0;
  function resize() {
    if (!cv) return;
    const r = cv.parentElement.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = Math.max(1, Math.round(r.height * dpr));
    draw();
  }
  function aspectWH() {
    const [w, hh] = S.ASPECTS[St.story.aspect] || S.ASPECTS["16:9"];
    return [w, hh];
  }
  function draw() {
    if (!ctx || !St.story || cv.width < 40 || cv.height < 40) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    $("#storyEmpty").hidden = St.story.scenes.length > 0;
    if (!St.story.scenes.length) return;
    const [aw, ah] = aspectWH();
    const k = Math.min((cv.width - 24 * dpr) / aw, (cv.height - 24 * dpr) / ah);
    const w = Math.round(aw * k),
      hh = Math.round(ah * k);
    const ox = Math.round((cv.width - w) / 2),
      oy = Math.round((cv.height - hh) / 2);
    const F = buf("F", w, hh),
      fx = F.getContext("2d");
    St.renderAt(fx, St.t, w, hh);
    ctx.shadowColor = "rgba(0,0,0,.5)";
    ctx.shadowBlur = 24 * dpr;
    ctx.drawImage(F, ox, oy);
    const { total, segs } = timeline();
    $("#pScrub").value = String(total ? Math.round((St.t / total) * 1000) : 0);
    const mm = Math.floor(St.t / 60),
      ss = Math.floor(St.t % 60);
    $("#pTime").textContent =
      `${mm}:${String(ss).padStart(2, "0")} / ${Math.floor(total / 60)}:${String(Math.floor(total % 60)).padStart(2, "0")}`;
    const cur = segs.filter((s) => s.sc && St.t >= s.start).pop();
    U.$$("#film .scene-card").forEach((c, i) =>
      c.classList.toggle("on", !!cur && cur.i === i),
    );
  }
  function loop(ts) {
    raf = 0;
    if (!St.playing) return;
    const dt = lastTs ? (ts - lastTs) / 1000 : 0;
    lastTs = ts;
    St.t += dt;
    const { total } = timeline();
    if (St.t >= total) {
      St.t = total;
      play(false);
    }
    draw();
    if (St.playing) raf = requestAnimationFrame(loop);
  }
  function play(on) {
    St.playing = on == null ? !St.playing : on;
    if (St.playing) {
      const { total } = timeline();
      if (St.t >= total - 0.05) St.t = 0;
      lastTs = 0;
      if (!raf) raf = requestAnimationFrame(loop);
      startAudio();
    } else stopAudio();
    $("#pPlay").replaceChildren(V.svgUse(St.playing ? "i-pause" : "i-play"));
    $("#pPlay").setAttribute("aria-label", St.playing ? "Пауза" : "Смотреть");
    draw();
  }
  St.play = play;
  St.onShow = () => {
    resize();
  };
  function jump(dir) {
    const { segs } = timeline();
    const i = segs.findIndex((s) => St.t < s.start + s.total - TR);
    const target =
      segs[U.clamp((i < 0 ? segs.length - 1 : i) + dir, 0, segs.length - 1)];
    if (target) St.t = target.start + 0.01;
    if (St.playing) startAudio();
    draw();
  }

  /* ============ лента сцен ============ */
  /* ---------- озвучка ---------- */
  const hasAudio = () => St.voiceCues().length > 0 || !!(St.story.music && St.story.music.data);
  function stopAudio() {
    if (St.audio) { St.audio.stop(); St.audio = null; }
  }
  async function startAudio() {
    stopAudio();
    if (!hasAudio()) return;
    const hnd = await V.Voice.start(St.voiceCues(), St.story.music, St.t);
    if (St.playing) St.audio = hnd; else hnd.stop();
  }
  /** Озвучить сцену (или заставку/финал): текст — подпись сцены, если не задан свой */
  async function voiceScene(i, btn, quiet) {
    const sc = St.story.scenes[i];
    const text = (sc.narration || sc.caption || "").trim();
    if (!text) { if (!quiet) U.toast("У сцены нет текста для диктора"); return; }
    if (btn) { btn.disabled = true; btn.textContent = "…"; }
    try { sc.voice = await V.Voice.tts(text); if (!quiet) { St.changed(); U.toast(`Сцена ${i + 1} озвучена: ${sc.voice.dur.toFixed(1)} с`, "ok"); } }
    catch (e) { if (quiet) throw e; U.toast(e.message, "err", 6000); }
    finally { if (btn) btn.disabled = false; if (!quiet) film(); }
  }
  St.voiceAll = async () => {
    if (!V.Voice.ready()) { U.toast("Впишите ключ ElevenLabs в настройках — или загрузите свои файлы озвучки в карточки сцен", "err", 7000); return; }
    const st = St.story, btn = $("#pVoice"), label = btn.textContent;
    st.voice = st.voice || {};
    btn.disabled = true;
    try {
      btn.textContent = "Заставка…";
      if (st.title) st.voice.title = await V.Voice.tts(st.title);
      for (let i = 0; i < st.scenes.length; i++) { btn.textContent = `Сцена ${i + 1}/${st.scenes.length}…`; await voiceScene(i, null, true); }
      U.toast(`Озвучено: заставка и ${st.scenes.length} сцен`, "ok");
    } catch (e) { U.toast(e.message, "err", 6000); }
    finally { btn.disabled = false; btn.textContent = label; }
    St.changed();
  };
  function voiceRow(sc, i) {
    const file = h("input", { type: "file", accept: "audio/*", hidden: true });
    file.addEventListener("change", async () => {
      const f = file.files[0];
      if (!f) return;
      try { sc.voice = await V.Voice.fromFile(f); St.changed(); } catch (e) { U.toast("Не получилось прочитать звук: " + e.message, "err"); }
    });
    const v = sc.voice;
    return h("div", { class: "ctl voice" },
      h("span", { class: "muted small", title: v ? v.voice || "" : "" }, v ? `♪ ${v.dur.toFixed(1)} с` : "без голоса"),
      h("button", { title: "Озвучить подпись (ElevenLabs)", onclick: (e) => voiceScene(i, e.currentTarget) }, v ? "Заново" : "Голос"),
      h("button", { title: "Свой аудиофайл", onclick: () => file.click() }, "Файл"),
      v ? h("button", { title: "Убрать голос", "aria-label": "Убрать голос", onclick: () => { sc.voice = null; St.changed(); } }, "✕") : null,
      file);
  }
  function film() {
    const box = $("#film");
    const st = St.story;
    box.replaceChildren(
      ...st.scenes.map((sc, i) => {
        const th = S.thumb(sc.scene, 220);
        th.title = "Смотреть с этой сцены";
        th.addEventListener("click", () => {
          const seg = timeline().segs.find((g) => g.i === i);
          St.t = seg.start + 0.01;
          draw();
        });
        const ta = h(
          "textarea",
          {
            "aria-label": `Подпись сцены ${i + 1}`,
            placeholder: "Подпись к сцене",
          },
          sc.caption || "",
        );
        ta.addEventListener("input", () => {
          sc.caption = ta.value;
          persist();
          draw();
        });
        const dur = h("input", {
          type: "number",
          min: 1,
          max: 60,
          step: 0.5,
          value: sc.dur,
          title: "Длительность сцены, с",
          "aria-label": "Длительность",
        });
        dur.addEventListener("change", () => {
          sc.dur = U.clamp(+dur.value || 5, 1, 60);
          St.changed();
        });
        const tr = h(
          "select",
          { title: "Переход к следующей сцене", "aria-label": "Переход" },
          Object.entries(St.TRANS).map(([k, l]) =>
            h("option", { value: k }, l),
          ),
        );
        tr.value = sc.trans || "fade";
        tr.addEventListener("change", () => {
          sc.trans = tr.value;
          persist();
        });
        const move = (d) => {
          const j = i + d;
          if (j < 0 || j >= st.scenes.length) return;
          [st.scenes[i], st.scenes[j]] = [st.scenes[j], st.scenes[i]];
          St.changed();
        };
        return h(
          "div",
          { class: "scene-card" },
          h("span", { class: "num" }, String(i + 1)),
          th,
          ta,
          h(
            "div",
            { class: "ctl" },
            dur,
            h("span", { class: "muted small" }, "с"),
            tr,
          ),
          voiceRow(sc, i),
          h(
            "div",
            { class: "ctl" },
            h(
              "button",
              {
                title: "Левее",
                "aria-label": "Левее",
                onclick: () => move(-1),
              },
              "◀",
            ),
            h(
              "button",
              {
                title: "Правее",
                "aria-label": "Правее",
                onclick: () => move(1),
              },
              "▶",
            ),
            h(
              "button",
              {
                title: "Открыть на Столе и поправить",
                onclick: () => {
                  V.Desk.load(sc.scene, { storyRef: i });
                  V.App.go("desk");
                },
              },
              "На стол",
            ),
            h(
              "button",
              {
                title: "Удалить сцену",
                "aria-label": "Удалить сцену",
                onclick: () => {
                  st.scenes.splice(i, 1);
                  St.changed();
                },
              },
              "✕",
            ),
          ),
        );
      }),
    );
  }
  async function savedList() {
    const all = (await V.Store.all("projects")).sort(
      (a, b) => b.updated - a.updated,
    );
    $("#sSaved").replaceChildren(
      ...all.map((p) =>
        h(
          "li",
          {},
          h(
            "button",
            {
              class: "open" + (St.story && p.id === St.story.id ? " on" : ""),
              onclick: () => St.open(p),
            },
            `${p.title} · ${p.scenes.length} сц.`,
          ),
          h(
            "button",
            {
              class: "iconbtn",
              title: "Удалить историю",
              "aria-label": "Удалить историю",
              onclick: async () => {
                await V.Store.del("projects", p.id);
                if (St.story && St.story.id === p.id) St.open(blank());
                savedList();
              },
            },
            V.svgUse("i-trash"),
          ),
        ),
      ),
    );
  }

  /* ============ сочинитель ============ */
  const HEROES = [
    "изобретатель Шмидт",
    "телеграфистка Вера",
    "капитан дирижабля",
    "кот редактора",
    "фокусник Арнольд",
    "юная репортёрша",
    "профессор Ламбер",
    "почтальон Тихон",
  ];
  const PLACES = [
    "Одесса",
    "Париж",
    "Нью-Йорк",
    "уездный город N",
    "Петербург",
    "Чикаго",
    "остров Буян",
  ];
  const THINGS = [
    "полёт на Луну",
    "чертёж летающей машины",
    "письмо без подписи",
    "золотые часы",
    "граммофон",
    "старая карта",
    "хвост кометы",
  ];
  St.GENRES = {
    fairy: {
      label: "Сказка",
      kw: [
        "castle",
        "king",
        "princess",
        "forest",
        "dragon",
        "palace",
        "magic",
        "wedding",
      ],
      phrases: ["ЖИЛИ-БЫЛИ", "ЧУДО!", "СКАЗКА СБЫЛАСЬ"],
      beats: [
        [
          "calm",
          "{Y} год. {P}. Здесь начинается сказка, а её герой — {h}.",
          "В некотором царстве, в городе {P}, начинается наша сказка. Герой — {h}.",
        ],
        [
          "joy",
          "У героя была мечта, и называлась она так: {t}.",
          "Все мечты героя умещались в одну строку: {t}.",
        ],
        [
          "mystery",
          "Но однажды утренние газеты напечатали: «{Q}».",
          "Всё изменила одна короткая заметка: «{Q}».",
        ],
        [
          "tense",
          "Дорогу преградили заголовки, чёрные, как вороны.",
          "Первое испытание пришло по телеграфу: «{Q}».",
        ],
        [
          "chaos",
          "И тогда буквы сошли со страниц и закружились вихрем.",
          "Ночью типография ожила: станки запели, и всё перепуталось.",
        ],
        [
          "tense",
          "«{Q}» — гремело над городом. Отступать было некуда.",
          "Казалось, сказка вот-вот закончится плохо.",
        ],
        [
          "joy",
          "И случилось чудо: {t} — здесь, наяву!",
          "Утренний выпуск вышел с огромной шапкой: «СКАЗКА СБЫЛАСЬ».",
        ],
        [
          "calm",
          "С тех пор эту историю вырезают и хранят в старых альбомах.",
          "Мораль: не верь заголовкам — верь ножницам.",
        ],
      ],
    },
    detective: {
      label: "Детектив",
      kw: [
        "detective",
        "police",
        "robbery",
        "mystery",
        "jewels",
        "chase",
        "arrest",
        "murder",
      ],
      phrases: ["РАЗЫСКИВАЕТСЯ", "УЛИКА", "ДЕЛО №13"],
      beats: [
        [
          "mystery",
          "{P}, {Y}. Полночь. В редакции звонит телефон.",
          "{Y} год. {P} спит, не спит только ночной выпуск.",
        ],
        [
          "tense",
          "Пропало главное: {t}. Свидетелей нет.",
          "Утром обнаружили пропажу: {t}. Сейф открыт, следов нет.",
        ],
        [
          "mystery",
          "Единственная улика — газетная вырезка: «{Q}».",
          "На месте происшествия нашли клочок газеты: «{Q}».",
        ],
        [
          "tense",
          "Подозреваемый номер один: {h}. Алиби — сомнительное.",
          "Все нити ведут к одному имени: {h}.",
        ],
        [
          "chaos",
          "Ложный след! И снова газета: «{Q}».",
          "Погоня: трамваи, крыши, типографские станки.",
        ],
        [
          "tense",
          "Ловушка захлопнулась. Сыщик раскладывает вырезки на столе.",
          "Нужна последняя улика. Она — в старом номере.",
        ],
        [
          "joy",
          "Разгадка была напечатана с самого начала — мелким шрифтом на последней полосе.",
          "Преступник пойман. Наутро весь город читает: «{Q}».",
        ],
        [
          "calm",
          "Дело закрыто. Вырезки — в папку, папку — в архив.",
          "Город спит спокойно. До следующего выпуска.",
        ],
      ],
    },
    scifi: {
      label: "Фантастика",
      kw: [
        "radio",
        "moon",
        "rocket",
        "airship",
        "planet",
        "invention",
        "telescope",
        "electricity",
      ],
      phrases: ["СИГНАЛ", "К ЗВЁЗДАМ!", "КОНЕЦ СВЕТА ОТМЕНЯЕТСЯ"],
      beats: [
        [
          "mystery",
          "{Y} год. Радиостанция в городе {P} принимает странный сигнал.",
          "{Y} год. Над городом {P} зажглась новая звезда.",
        ],
        [
          "mystery",
          "Сигнал складывается в слова: «{Q}».",
          "Учёные спорят. Газеты кричат: «{Q}».",
        ],
        [
          "joy",
          "Экспедиция готова. В багаже — {t}. Командир — {h}.",
          "Командир экспедиции — {h}. Цель — {t}.",
        ],
        [
          "calm",
          "Над облаками — то, о чём не писала ни одна газета.",
          "Земля внизу становится похожей на газетную полосу.",
        ],
        [
          "tense",
          "Встреча. Пришельцы говорят заголовками: «{Q}».",
          "Они знают о нас всё — из старых газет: «{Q}».",
        ],
        [
          "chaos",
          "Катастрофа: всё, что напечатано, начинает сбываться!",
          "Машины выходят из-под контроля. Типографии печатают сами.",
        ],
        [
          "tense",
          "Последний шанс — перепечатать будущее.",
          "Командир берёт ножницы. Времени — до утреннего выпуска.",
        ],
        [
          "calm",
          "Возвращение. Утренние газеты выходят с пустыми полосами: новости ещё не придуманы.",
          "Сигнал стих. Но в архиве осталась вырезка: «{Q}».",
        ],
      ],
    },
    romance: {
      label: "Мелодрама",
      kw: [
        "love",
        "wedding",
        "letter",
        "station",
        "dance",
        "flowers",
        "storm",
        "romance",
      ],
      phrases: ["ЛЮБОВЬ", "ЖДИ МЕНЯ", "НАВСЕГДА"],
      beats: [
        [
          "calm",
          "{P}, {Y}. Вокзал, дождь и случайный взгляд.",
          "{Y} год. {P}. Танцевальный вечер в городском саду.",
        ],
        [
          "joy",
          "Первое письмо — из газетных букв: «{Q}».",
          "Записка в рекламном объявлении: «{Q}».",
        ],
        [
          "joy",
          "Танцы до утра. В моде — {t}.",
          "Целое лето счастья. Даже газеты пишут только хорошее.",
        ],
        [
          "sad",
          "Разлука. Между ними — тысяча газетных страниц.",
          "Поезд уходит. Остаётся только вырезка с расписанием.",
        ],
        [
          "chaos",
          "Буря! Заголовки рвёт ветер: «{Q}».",
          "Всё против них: война заголовков, шторм и опоздавшие поезда.",
        ],
        [
          "sad",
          "Письма возвращаются нераспечатанными.",
          "Зима. Тишина. Старые номера на чердаке.",
        ],
        [
          "joy",
          "И всё же — встреча. Оркестр, конфетти из вырезок.",
          "Тот же вокзал, тот же дождь — и тот же взгляд.",
        ],
        [
          "calm",
          "Объявление в утреннем номере: «Счастливы. Просим не беспокоить».",
          "Их история теперь хранится в архиве — между прогнозом погоды и рекламой чая.",
        ],
      ],
    },
    newsreel: {
      label: "Киножурнал",
      kw: [
        "extra",
        "fire",
        "parade",
        "record",
        "aviator",
        "circus",
        "election",
        "flood",
      ],
      phrases: ["СРОЧНО", "СЕНСАЦИЯ", "ЭКСТРЕННЫЙ ВЫПУСК"],
      beats: [
        ["tense", "СРОЧНО. {P}: «{Q}».", "Экстренный выпуск! {P}, {Y} год."],
        [
          "joy",
          "Наш корреспондент сообщает: {h} снова в центре событий.",
          "Герой дня — {h}. Публика в восторге.",
        ],
        [
          "chaos",
          "Молния: «{Q}».",
          "Происшествие на главной площади! Подробности — в вечернем номере.",
        ],
        ["calm", "Биржевая сводка: {t} — в цене.", "Новинки сезона: {t}."],
        [
          "joy",
          "Спорт: новый рекорд! Стадион ревёт.",
          "Парад, оркестр, воздушные шары.",
        ],
        [
          "mystery",
          "Загадка недели: «{Q}».",
          "Редакция получила письмо без подписи.",
        ],
        [
          "calm",
          "Погода: облачно, местами заголовки.",
          "Объявления: меняю граммофон на велосипед.",
        ],
        [
          "joy",
          "Конец выпуска. Вырезайте и сохраняйте!",
          "Смотрите в следующем номере!",
        ],
      ],
    },
    chronicle: {
      label: "Хроника по годам",
      kw: [
        "city",
        "people",
        "machine",
        "street",
        "crowd",
        "harbor",
        "factory",
        "theater",
      ],
      phrases: [],
      auto: true,
    },
    cutup: {
      label: "Нарезка (метод Берроуза)",
      kw: [
        "dream",
        "mystery",
        "night",
        "wonder",
        "storm",
        "moon",
        "ghost",
        "electric",
      ],
      phrases: ["ГОЛОСА", "ПЕРЕМЕШАТЬ", "ЧИТАЙ МЕЖДУ СТРОК"],
      auto: true,
    },
  };
  const DICT = {
    дирижабл: "airship",
    аэроплан: "aeroplane",
    самолёт: "airplane",
    самолет: "airplane",
    лун: "moon",
    цирк: "circus",
    любов: "love",
    кот: "cat",
    кош: "cat",
    собак: "dog",
    поезд: "train",
    паровоз: "locomotive",
    пароход: "steamer",
    войн: "war",
    мор: "sea",
    город: "city",
    изобрет: "invention",
    полиц: "police",
    сыщик: "detective",
    детектив: "detective",
    тайн: "mystery",
    золот: "gold",
    корабл: "ship",
    автомоб: "automobile",
    радио: "radio",
    телеграф: "telegraph",
    телефон: "telephone",
    театр: "theater",
    кино: "movie",
    мод: "fashion",
    бал: "ball",
    свадьб: "wedding",
    бур: "storm",
    пожар: "fire",
    наводн: "flood",
    комет: "comet",
    звезд: "star",
    ракет: "rocket",
    робот: "robot",
    электр: "electricity",
    лес: "forest",
    корол: "king",
    принцесс: "princess",
    дракон: "dragon",
    призрак: "ghost",
    ведьм: "witch",
    клад: "treasure",
    пират: "pirate",
    остров: "island",
    париж: "Paris",
    лондон: "London",
    москв: "Moscow",
    петербург: "Petersburg",
    одесс: "Odessa",
    америк: "America",
    полюс: "pole",
    экспедиц: "expedition",
    учён: "scientist",
    профессор: "professor",
    доктор: "doctor",
    газет: "newspaper",
    письм: "letter",
    час: "clock",
    граммофон: "phonograph",
    фотограф: "photograph",
    выставк: "exposition",
    ярмарк: "fair",
    зоопарк: "zoo",
    слон: "elephant",
    кит: "whale",
    лев: "lion",
    льв: "lion",
    обезьян: "monkey",
    балет: "ballet",
    балерин: "ballet",
    музык: "music",
    спорт: "sport",
    футбол: "football",
    бокс: "boxing",
    велосипед: "bicycle",
    шахмат: "chess",
    маги: "magic",
    фокус: "magician",
    гипноз: "hypnotism",
    сон: "dream",
    марс: "Mars",
    вулкан: "volcano",
    землетряс: "earthquake",
    банк: "bank",
    ограбл: "robbery",
    тюрьм: "prison",
    суд: "court",
    президент: "president",
    цар: "czar",
    революц: "revolution",
    снег: "snow",
    зим: "winter",
    лет: "summer",
    весн: "spring",
    осен: "autumn",
    рождеств: "christmas",
    ангел: "angel",
    чёрт: "devil",
    черт: "devil",
    машин: "machine",
    завод: "factory",
    фабрик: "factory",
    рабоч: "workers",
    деньг: "money",
    ресторан: "restaurant",
    кофе: "coffee",
    чай: "tea",
    шляп: "hat",
    плать: "dress",
    солдат: "soldier",
    моряк: "sailor",
    лётчик: "aviator",
    летчик: "aviator",
    авиатор: "aviator",
    воздушн: "balloon",
    шар: "balloon",
    телескоп: "telescope",
    планет: "planet",
    космос: "space",
    будущ: "future",
  };
  St.toEnglish = (text) => {
    const out = [];
    for (const raw of String(text || "")
      .toLowerCase()
      .split(/[^\p{L}-]+/u)) {
      if (!raw || raw.length < 3) continue;
      if (/^[a-z-]+$/.test(raw)) {
        out.push(raw);
        continue;
      }
      const key = Object.keys(DICT)
        .filter((k) => raw.startsWith(k) && (k.length > 4 || raw.length <= k.length + 3))
        .sort((a, b) => b.length - a.length)[0];
      if (key) out.push(DICT[key]);
    }
    return [...new Set(out)];
  };

  /** План истории без ИИ: сцены с подписями-шаблонами (кавычки {Q} заполнятся текстом найденных страниц) */
  St.templatePlan = ({ theme, genre, count, from, to }) => {
    const G = St.GENRES[genre] || St.GENRES.fairy;
    const r = U.rng(Date.now());
    const tokens = String(theme || "")
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const hero = tokens[0] || r.pick(HEROES);
    const place =
      tokens.find((t) => t !== hero && /^[A-ZА-ЯЁ]/.test(t)) ||
      tokens[1] ||
      r.pick(PLACES);
    const thing =
      tokens.find((t) => t !== hero && t !== place) || r.pick(THINGS);
    const en = St.toEnglish(theme);
    const moods = [
      "calm",
      "mystery",
      "tense",
      "joy",
      "chaos",
      "tense",
      "joy",
      "calm",
    ];
    const scenes = [];
    for (let i = 0; i < count; i++) {
      let beat;
      if (G.beats) {
        const B = G.beats.length;
        const bi =
          count <= B
            ? Math.round((i * (B - 1)) / Math.max(1, count - 1))
            : i < B - 1
              ? i
              : B - 2 - ((i - B + 1) % 3);
        beat = G.beats[U.clamp(bi, 0, B - 1)];
      } else
        beat = [
          moods[i % moods.length],
          genre === "chronicle" ? "{Y}. «{N}» пишет: «{Q}»." : "{CUT}",
        ];
      const mood = beat[0];
      const cap = beat.length > 2 ? r.pick(beat.slice(1)) : beat[1];
      const style = r.pick(V.Gen.MOOD[mood].styles);
      const phrase =
        G.phrases.length && r.chance(0.35) ? r.pick(G.phrases) : "";
      scenes.push({
        caption: cap
          .replace(/\{h\}/g, hero)
          .replace(/\{P\}/g, place)
          .replace(/\{t\}/g, thing),
        keywords_en: [
          en.length ? en[i % en.length] : null,
          G.kw[i % G.kw.length],
        ].filter(Boolean),
        keywords_ru: tokens.slice(0, 2),
        mood,
        style,
        phrase,
        transition: r.pick([
          "tear",
          "fade",
          "iris",
          "slide",
          "shutter",
          "flip",
          "tear",
        ]),
      });
    }
    if (genre === "chronicle") {
      const a = from || 1880,
        b = to || 1950;
      scenes.forEach(
        (s, i) =>
          (s.year = Math.round(a + ((b - a) * i) / Math.max(1, count - 1))),
      );
    }
    const titles = {
      fairy: `Сказка про ${hero}`,
      detective: `Дело: ${thing}`,
      scifi: `Сигнал из ${place === "Одесса" ? "Одессы" : "архива"}`,
      romance: `${place}. Любовь в газетах`,
      newsreel: "Киножурнал «Вырезка»",
      chronicle: `Хроника ${from || 1880}–${to || 1950}`,
      cutup: "Голоса из газет",
    };
    return {
      title: theme
        ? U.cap(tokens.join(", "))
        : titles[genre] || "История из вырезок",
      scenes,
    };
  };

  /* --- сбор материала для сцены --- */
  const SRC_OPTS = [
    ["loc", "Газеты США (Библиотека Конгресса)", true],
    ["ia_ru", "Советские журналы (Internet Archive)", false],
    ["ia_pulp", "Pulp-журналы (Internet Archive)", false],
    ["commons", "Плакаты и обложки (Wikimedia)", true],
    ["typo", "Типография (без интернета)", true],
    ["lib", "Моя библиотека вырезок", false],
  ];
  async function gatherFrom(sid, sc, i, cx) {
    const r = cx.r;
    const n = 6;
    const kw =
      sc.keywords_en && sc.keywords_en.length ? sc.keywords_en : ["city"];
    const year = sc.year || r.int(cx.from || 1890, cx.to || 1940);
    const pickItem = (items) => {
      const fresh = items.filter((it) => !cx.used.has(it.key));
      const it = r.pick(fresh.length ? fresh : items);
      if (it) cx.used.add(it.key);
      return it;
    };
    if (sid === "lib") {
      const pool =
        V.Lib.picked().length >= 4
          ? V.Lib.picked()
          : V.Lib.list().filter((s) => s.kind !== "word");
      if (pool.length < 3) throw new Error("в библиотеке мало вырезок");
      const ids = r
        .shuffle(pool)
        .slice(0, n)
        .map((s) => s.id);
      const m = V.Lib.get(ids[0]).meta || {};
      return {
        ids,
        doc: {
          title: m.title || "Моя библиотека",
          date: m.date,
          source: m.source || "lib",
          text: ids
            .map((id) => (V.Lib.get(id).meta || {}).title || "")
            .join(". "),
        },
      };
    }
    if (sid === "typo") {
      await P.fontsReady;
      const np = P.newspaper({
        seed: r.int(1, 1e9),
        lang: "ru",
        year,
        headline: sc.phrase || (cx.theme ? cx.theme.split(/[,;]/)[0] : ""),
      });
      const doc = {
        title: np.title,
        date: np.date,
        year,
        source: "typo",
        license: "Типография",
        text: np.text,
      };
      const ids = [];
      for (const pts of V.Cut.auto(np.canvas, n, r)) {
        const c = V.Cut.make(np.canvas, pts, {
          edge: r.pick(["torn", "torn", "clean", "pinking"]),
          seed: r.int(1, 1e9),
        });
        ids.push(
          await V.Lib.add(
            c,
            {
              title: np.title,
              date: np.date,
              source: "typo",
              license: "Типография",
            },
            "cut",
          ),
        );
      }
      return { ids, doc };
    }
    let src, query;
    if (sid === "loc") {
      src = V.Src.byId.loc;
      query = {
        q: kw[i % kw.length] || kw[0],
        from: cx.from,
        to: cx.to,
        page: r.int(1, 2),
      };
    } else if (sid === "ia_ru") {
      src = V.Src.byId.ia;
      query = {
        preset: r.pick(["soviet", "krokodil", "ogonek"]),
        from: cx.from,
        to: cx.to,
        page: r.int(1, 3),
      };
    } else if (sid === "ia_pulp") {
      src = V.Src.byId.ia;
      query = {
        preset: r.pick(["pulp", "mechanics"]),
        from: cx.from,
        to: cx.to,
        page: r.int(1, 3),
      };
    } else {
      src = V.Src.byId.commons;
      query = {
        preset: "",
        q: `${kw[0]} ${r.pick(["poster", "illustration", "engraving", "newspaper", "magazine"])}`,
        from: cx.from,
        to: cx.to,
        page: 1,
      };
    }
    let res = await src.search(query);
    if (!res.items.length && query.page > 1)
      res = await src.search({ ...query, page: 1 });
    if (!res.items.length && sid === "loc")
      res = await src.search({
        ...query,
        q: St.GENRES[cx.genre].kw[0],
        page: 1,
      });
    if (!res.items.length) throw new Error("архив ничего не нашёл");
    const item = pickItem(res.items);
    const doc = await src.open(item);
    let page = doc.pages[0];
    if (doc.pages.length > 3)
      page =
        doc.pages[
          r.chance(0.25) ? 0 : r.int(1, Math.min(doc.pages.length - 1, 40))
        ];
    const ids = await V.Cutter.autoCutPage(doc, page, n, {
      seed: r.int(1, 1e9),
    });
    // настоящий заголовок полосы — по ключевым словам сцены, иначе самый крупный
    if (page.wordsFn) {
      try {
        const hid = await St.cutHeadline(doc, page, kw, r);
        if (hid) ids.unshift(hid);
      } catch (e) {
        /* без заголовка — тоже сцена */
      }
    }
    // слова лозунга — из этой же страницы, если есть распознанный текст
    if (sc.style === "ransom" && sc.phrase && page.wordsFn) {
      try {
        const words = await V.Src.words(page);
        for (const w of sc.phrase.split(/\s+/)) {
          const hit = words
            .filter(
              (x) =>
                x.text.toLowerCase().replace(/[^\p{L}]/gu, "") ===
                w.toLowerCase(),
            )
            .sort((a, b) => b.h - a.h)[0];
          if (!hit) continue;
          const pad = hit.h * 0.2;
          const { canvas } = await V.Src.cropRegion(
            page,
            {
              x: hit.x - pad,
              y: hit.y - pad,
              w: hit.w + pad * 2,
              h: hit.h + pad * 2,
            },
            600,
          );
          const c = V.Cut.make(
            canvas,
            V.Cut.rect(0, 0, canvas.width, canvas.height),
            { edge: "clean", border: 0, seed: r.int(1, 1e9) },
          );
          await V.Lib.add(
            c,
            {
              text: w,
              title: doc.title,
              date: doc.date,
              source: doc.source,
              link: doc.link,
              license: doc.license,
            },
            "word",
          );
        }
      } catch (e) {
        /* без слов — тоже хорошо */
      }
    }
    return { ids, doc };
  }
  /** Вырезать заголовок полосы: блок с ключевым словом сцены или самый крупный читаемый */
  St.cutHeadline = async (doc, page, kws = [], r = U.rng(Date.now())) => {
    const hs = await V.Src.headlines(page, { limit: 25, minRatio: 1.6 });
    if (!hs.length) return null;
    const ok = (h) => h.text.replace(/[^\p{L}]/gu, "").length >= 8 && h.text.split(" ").length >= 3 && h.w / h.h > 1.6 && h.y > (page.height || 1e9) * 0.08;
    const low = kws.map((k) => String(k).toLowerCase()).filter((k) => k.length > 2);
    const byKw = hs.filter(ok).find((h) => low.some((k) => h.text.toLowerCase().includes(k.slice(0, Math.max(4, k.length - 2)))));
    // без совпадения по теме заголовок не берём: случайный (реклама, объявление, шапка) только путает
    const b = byKw;
    if (!b) return null;
    const { canvas } = await V.Src.cutBlock(page, b, { pad: 0.22, maxSide: 1400 });
    const c = V.Cut.make(canvas, V.Cut.rect(0, 0, canvas.width, canvas.height), { edge: "clean", border: Math.max(4, canvas.height * 0.03), seed: r.int(1, 1e9) });
    return V.Lib.add(c, { title: doc.title, date: doc.date, source: doc.source, link: doc.link, license: doc.license, text: b.text, headline: true, byKeyword: !!byKw }, "cut");
  };
  function fillCaption(sc, doc, all, r) {
    const kws = [...(sc.keywords_en || []), ...(sc.keywords_ru || [])];
    const fr = U.fragments(doc.text || "", { keywords: kws });
    const quote = () => {
      const f = fr.length
        ? fr[Math.min(fr.length - 1, r.int(0, 2))]
        : r.pick(P.CORPUS.ru.heads);
      return f.replace(/[.,;:]+$/, "");
    };
    let cap = sc.caption || "";
    if (cap === "{CUT}") {
      const other = all[r.int(0, all.length - 1)];
      const fr2 = U.fragments((other && other.doc && other.doc.text) || "", {});
      const a = fr.length ? r.pick(fr.slice(0, 4)) : r.pick(P.CORPUS.ru.heads);
      const b = fr2.length ? r.pick(fr2.slice(0, 6)) : r.pick(P.CORPUS.ru.body);
      const wa = a.split(" "),
        wb = b.split(" ");
      cap =
        U.cap(
          [
            ...wa.slice(0, Math.ceil(wa.length / 2)),
            "—",
            ...wb.slice(Math.floor(wb.length / 2)),
          ]
            .join(" ")
            .replace(/[.,;:]+$/, ""),
        ) + "…";
    }
    const year = sc.year || doc.year || U.yearOf(doc.date) || "";
    return cap
      .replace(/\{Q\}/g, quote)
      .replace(/\{Y\}/g, year)
      .replace(/\{N\}/g, doc.title || "газета");
  }

  /** Полный цикл: план → материалы → коллажи → история */
  St.compose = async (o) => {
    const ctl = new AbortController();
    St.abort = ctl;
    const log = (msg, cls = "") => {
      $("#sLog").append(h("li", { class: cls }, msg));
      $("#sLog").lastChild.scrollIntoView({ block: "nearest" });
    };
    $("#sLog").replaceChildren();
    $("#sGo").disabled = true;
    $("#sStop").hidden = false;
    const r = U.rng(Date.now());
    const cx = {
      r,
      from: o.from,
      to: o.to,
      theme: o.theme,
      genre: o.genre,
      used: new Set(),
    };
    try {
      await P.fontsReady;
      let plan;
      if (o.les) {
        plan = V.Les.toPlan(o.les, { count: o.count });
        log(`Проект Les.Story «${plan.title}»: ${plan.scenes.length} сцен по битам, персонажей в кадре — ${plan.cast.length}`, "ok");
        if (o.useAI) {
          log("Claude сжимает биты в подписи для диктора…");
          try {
            plan = await V.AI.adaptLes(plan, { signal: ctl.signal });
            log("Подписи и поисковые слова готовы", "ok");
          } catch (e) {
            if (ctl.signal.aborted) throw new Error("Отменено");
            log("Claude недоступен (" + e.message + ") — беру подписи из битов как есть", "err");
          }
        }
      } else if (o.useAI) {
        log("Ищу в архивах материал для Claude…");
        const snippets = [];
        const en = St.toEnglish(o.theme);
        const q = en.slice(0, 2).join(" ") || St.GENRES[o.genre].kw[0];
        try {
          const res = await V.Src.byId.loc.search({
            q,
            from: o.from,
            to: o.to,
            page: 1,
          });
          for (const it of res.items.slice(0, 15)) {
            const f = U.fragments(it.text, { keywords: en })[0];
            if (f) snippets.push({ date: it.date, title: it.title, text: f });
          }
          log(`Нашлось обрывков: ${snippets.length}`, "ok");
        } catch (e) {
          log("Архив молчит — Claude будет сочинять по теме", "err");
        }
        if (ctl.signal.aborted) throw new Error("Отменено");
        log("Claude пишет сценарий…");
        const styles = Object.entries(V.Gen.STYLES).map(([k, s]) => [
          k,
          s.hint,
        ]);
        plan = await V.AI.planStory({
          theme: o.theme,
          genre: St.GENRES[o.genre].label,
          count: o.count,
          from: o.from,
          to: o.to,
          snippets,
          styles,
          transitions: Object.keys(St.TRANS),
          signal: ctl.signal,
        });
        log(`Сценарий готов: «${plan.title}»`, "ok");
      } else {
        plan = St.templatePlan(o);
        log(
          `Сюжет: ${St.GENRES[o.genre].label.toLowerCase()}, сцен — ${plan.scenes.length}`,
          "ok",
        );
      }
      const story = blank();
      story.title = plan.title || "История из вырезок";
      story.aspect = o.aspect;
      story.capStyle = o.capStyle;
      story.look = o.look;
      story.years = [o.from, o.to];
      St.open(story);
      const scenes = plan.scenes.slice(0, o.les ? plan.scenes.length : o.count);
      const castIds = {};
      if (o.cast !== false && plan.cast && plan.cast.length) {
        log(`Кастинг: ищу в газетах «актёров» для ${plan.cast.length} персонажей…`);
        const got = await V.Cast.all(plan.cast, { from: o.from, to: o.to, used: cx.used, log, signal: ctl.signal });
        for (const [k, v] of Object.entries(got)) {
          castIds[k] = v.id;
          if (v.doc) addCredit(v.doc);
        }
        story.cast = plan.cast.map((c) => ({ id: c.id, name: c.name, scrap: castIds[c.id] || null }));
      }
      // сцены собираются параллельно (по три), но каждая со своим источником
      const lim = U.limiter(3);
      const withTimeout = (pr, ms) =>
        Promise.race([pr, new Promise((_, rej) => setTimeout(() => rej(new Error("архив не ответил вовремя")), ms))]);
      const gathered = await Promise.all(
        scenes.map((sc, i) =>
          lim(async () => {
            if (ctl.signal.aborted) throw new Error("Отменено");
            const sid = o.sources[i % o.sources.length];
            log(`Сцена ${i + 1}: ищу вырезки — ${SRC_OPTS.find((s) => s[0] === sid)[1]}…`);
            let got;
            try {
              got = await withTimeout(gatherFrom(sid, sc, i, cx), 120000);
            } catch (e) {
              if (ctl.signal.aborted) throw new Error("Отменено");
              log(`Сцена ${i + 1}: ${e.message}; печатаю в Типографии`, "err");
              got = await gatherFrom("typo", sc, i, cx);
            }
            log(`Сцена ${i + 1}: вырезано из «${got.doc.title}»`, "ok");
            return got;
          }),
        ),
      );
      if (ctl.signal.aborted) throw new Error("Отменено");
      gathered.forEach((g) => addCredit(g.doc));
      log("Склеиваю коллажи и подписи…");
      const look = St.LOOKS[o.look] || St.LOOKS.auto;
      scenes.forEach((sc, i) => {
        const got = gathered[i];
        const actors = (sc.cast || []).map((id) => castIds[id]).filter(Boolean);
        if (actors.length) got.ids = [...actors, ...got.ids.filter((id) => !actors.includes(id))].slice(0, 7);
        const built = St.buildScene(sc, got.ids, i, { look, aspect: o.aspect, seed: r.int(1, 1e9), caption: fillCaption(sc, got.doc, gathered, r) });
        // для пакета запросов к Higgsfield: о чём сцена и в каком она настроении
        built.full = sc.full || sc.caption || "";
        built.kw = (sc.keywords_en || []).slice(0, 4);
        built.mood = sc.mood || "";
        built.place = sc.place || "";
        built.castIds = (sc.cast || []).slice();
        story.scenes.push(built);
      });
      log("Готово! Нажмите «Смотреть».", "ok");
      St.changed();
      St.t = 0;
      play(true);
    } catch (e) {
      log(
        e.message === "Отменено" ? "Остановлено" : "Ошибка: " + e.message,
        "err",
      );
      if (St.story && St.story.scenes.length) St.changed();
    } finally {
      $("#sGo").disabled = false;
      $("#sStop").hidden = true;
      St.abort = null;
    }
  };

  /* ============ экспорт ============ */
  function exportDims(maxSide) {
    const [aw, ah] = aspectWH();
    const k = maxSide / Math.max(aw, ah);
    return [Math.round((aw * k) / 2) * 2, Math.round((ah * k) / 2) * 2];
  }
  function progress(title, note) {
    const bar = h("i");
    const ctl = new AbortController();
    V.App.dialog(
      h(
        "div",
        {},
        h("h3", {}, title),
        h("div", { class: "progress" }, bar),
        h("p", { class: "muted" }, note),
        h(
          "div",
          { class: "foot" },
          h(
            "button",
            { class: "btn", value: "cancel", onclick: () => ctl.abort() },
            "Отмена",
          ),
        ),
      ),
    );
    return {
      set: (p) => (bar.style.width = Math.round(p * 100) + "%"),
      signal: ctl.signal,
      done: () => V.App.closeDialog(),
    };
  }
  async function exportVideo() {
    if (!St.story.scenes.length) return U.toast("История пуста");
    play(false);
    const [w, hh] = exportDims(1280);
    const { total } = timeline();
    const pd = progress(
      "Записываю фильм…",
      `Запись идёт в реальном времени: ${Math.ceil(total)} с. Не уходите со вкладки.`,
    );
    try {
      const { blob, ext } = await V.Export.video({
        render: (x, t) => St.renderAt(x, t, w, hh),
        duration: total,
        w,
        h: hh,
        fps: 30,
        audio: hasAudio() ? (ac, dest) => V.Voice.start(St.voiceCues(), St.story.music, 0, { ctx: ac, dest }) : null,
        onProgress: pd.set,
        signal: pd.signal,
      });
      U.download(blob, `${slug(St.story.title)}.${ext}`);
      U.toast("Фильм сохранён", "ok");
    } catch (e) {
      if (!pd.signal.aborted) U.toast(e.message, "err");
    } finally {
      pd.done();
    }
  }
  async function exportGif() {
    if (!St.story.scenes.length) return U.toast("История пуста");
    play(false);
    const { total } = timeline();
    const [w, hh] = exportDims(total > 40 ? 400 : 520);
    const pd = progress(
      "Склеиваю GIF…",
      total > 40
        ? "История длинная — GIF получится тяжёлым. Видео будет легче."
        : "Кадры рисуются по одному.",
    );
    try {
      const blob = await V.Export.gif({
        render: (x, t) => St.renderAt(x, t, w, hh),
        duration: total,
        w,
        h: hh,
        fps: 10,
        onProgress: pd.set,
        signal: pd.signal,
      });
      U.download(blob, `${slug(St.story.title)}.gif`);
      U.toast(`GIF готов: ${(blob.size / 1048576).toFixed(1)} МБ`, "ok");
    } catch (e) {
      if (!pd.signal.aborted) U.toast(e.message, "err");
    } finally {
      pd.done();
    }
  }
  const slug = (s) =>
    String(s || "istoriya")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "istoriya";
  const blobToData = (b) =>
    new Promise((res) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.readAsDataURL(b);
    });
  async function exportJson() {
    const st = St.story;
    const ids = [...new Set(st.scenes.flatMap((sc) => S.scrapIds(sc.scene)))];
    const scraps = [];
    for (const id of ids) {
      const s = V.Lib.get(id);
      if (s)
        scraps.push({
          id,
          kind: s.kind,
          meta: s.meta,
          created: s.created,
          data: await blobToData(s.blob),
        });
    }
    U.download(
      new Blob(
        [
          JSON.stringify({
            format: "vyrezka-story",
            version: 1,
            story: st,
            scraps,
          }),
        ],
        { type: "application/json" },
      ),
      `${slug(st.title)}.json`,
    );
  }
  async function importJson(file) {
    const data = JSON.parse(await file.text());
    if (data.format !== "vyrezka-story")
      throw new Error("Это не файл истории «Вырезки»");
    for (const s of data.scraps || []) await V.Lib.importData(s);
    const st = Object.assign(blank(), data.story, {
      id: "p_" + U.uid(),
      updated: Date.now(),
    });
    St.open(st);
    St.changed();
    U.toast(`История «${st.title}» загружена`, "ok");
  }

  St.init = async () => {
    cv = $("#playerCanvas");
    ctx = cv.getContext("2d");
    new ResizeObserver(resize).observe(cv.parentElement);
    $("#sLook").replaceChildren(...Object.entries(St.LOOKS).map(([k, l]) => h("option", { value: k }, l.label)));
    $("#sLook").addEventListener("change", (e) => { const l = St.LOOKS[e.target.value]; if (l && l.cap) $("#sCap").value = l.cap; });
    $("#sGenre").replaceChildren(
      ...Object.entries(St.GENRES).map(([k, g]) =>
        h("option", { value: k }, g.label),
      ),
    );
    const savedSrc = U.ls.get("storySrc", null);
    $("#sSources").replaceChildren(
      ...SRC_OPTS.map(([id, label, def]) => {
        const c = h("input", { type: "checkbox", value: id });
        c.checked = savedSrc ? savedSrc.includes(id) : def;
        c.addEventListener("change", () =>
          U.ls.set(
            "storySrc",
            U.$$("#sSources input:checked").map((x) => x.value),
          ),
        );
        return h("label", { class: "check" }, c, label);
      }),
    );
    const aiHint = () => {
      const ok = V.AI.ready();
      $("#sAI").disabled = !ok;
      if (!ok) $("#sAI").checked = false;
      $("#sAIHint").textContent = ok
        ? `(${(V.AI.MODELS.find((m) => m[0] === V.AI.model()) || [0, V.AI.model()])[1]})`
        : "(нужен ключ Claude API в настройках)";
    };
    aiHint();
    V.bus.on("settings", aiHint);
    $("#sGo").addEventListener("click", () => {
      const sources = U.$$("#sSources input:checked").map((x) => x.value);
      if (!sources.length)
        return U.toast("Отметьте хотя бы один источник вырезок");
      St.compose({
        theme: $("#sTheme").value.trim(),
        genre: $("#sGenre").value,
        count: U.clamp(+$("#sCount").value || 5, 2, 12),
        from: +$("#sFrom").value || null,
        to: +$("#sTo").value || null,
        sources,
        capStyle: $("#sCap").value, look: $("#sLook").value,
        aspect: $("#sAspect").value,
        useAI: $("#sAI").checked,
        les: St.les || null,
        cast: $("#sCast").checked,
      });
    });
    $("#sStop").addEventListener("click", () => St.abort && St.abort.abort());
    // этап проработки в Les.Story
    const lesShow = () => {
      const P = St.les;
      $("#lesStage").classList.toggle("on", !!P);
      $("#lesDrop").hidden = !P;
      $("#sTheme").disabled = !!P;
      if (!P) {
        $("#lesInfo").textContent = "Продумайте структуру, персонажей и места в Les.Story, сохраните проект (Файл → JSON) и загрузите сюда: сцены соберутся по битам, а у каждого персонажа будет свой «актёр» из старых газет.";
        return;
      }
      const plan = V.Les.toPlan(P);
      $("#lesInfo").textContent = `«${plan.title}» — сцен: ${plan.scenes.length}, персонажей в кадре: ${plan.cast.length}${plan.cast.length ? " (" + plan.cast.map((c) => c.name).join(", ") + ")" : ""}. Нажмите «Сочинить и собрать».`;
      $("#sCount").value = plan.scenes.length;
    };
    $("#lesFile").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      if (!f) return;
      try {
        const P = JSON.parse(await f.text());
        if (!V.Les.is(P)) throw new Error("Это не проект Les.Story");
        V.Les.toPlan(P);
        St.les = P;
        lesShow();
        U.toast("Проект Les.Story загружен", "ok");
      } catch (er) {
        U.toast(er.message, "err");
      }
    });
    $("#lesDrop").addEventListener("click", () => { St.les = null; lesShow(); });
    $("#lesSend").addEventListener("click", () => {
      const st = St.story;
      if (!st || !st.scenes.length) return U.toast("Сначала соберите историю — её можно будет доработать в Les.Story");
      V.Les.download({ title: st.title, scenes: st.scenes.map((sc) => ({ caption: sc.caption, full: sc.full || sc.caption })), cast: st.cast || [] });
    });
    $("#sCap").addEventListener("change", (e) => {
      St.story.capStyle = e.target.value;
      St.changed();
    });
    $("#sAspect").addEventListener("change", (e) => {
      St.story.aspect = e.target.value;
      St.story.scenes.forEach((sc) => S.setAspect(sc.scene, e.target.value));
      St.changed();
    });
    $("#sTitle").addEventListener("input", (e) => {
      St.story.title = e.target.value;
      persist();
    });
    $("#sNew").addEventListener("click", () => St.open(blank()));
    $("#sExport").addEventListener("click", () =>
      St.story.scenes.length ? exportJson() : U.toast("История пуста"),
    );
    $("#sImport").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      if (f)
        try {
          await importJson(f);
        } catch (er) {
          U.toast(er.message, "err");
        }
    });
    $("#pPlay").addEventListener("click", () => play());
    $("#pPrev").addEventListener("click", () => jump(-1));
    $("#pNext").addEventListener("click", () => jump(1));
    $("#pScrub").addEventListener("input", (e) => {
      play(false);
      St.t = (+e.target.value / 1000) * timeline().total;
      draw();
    });
    $("#pFull").addEventListener("click", () => {
      const el = $("#player");
      (document.fullscreenElement
        ? document.exitFullscreen()
        : el.requestFullscreen()
      ).catch(() => U.toast("Полноэкранный режим недоступен"));
    });
    $("#pVideo").addEventListener("click", exportVideo);
    $("#pGif").addEventListener("click", exportGif);
    $("#pVoice").addEventListener("click", () => St.voiceAll());
    $("#pMusic").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      if (!f) return;
      try { St.story.music = { ...(await V.Voice.fromFile(f)), gain: 0.18 }; St.changed(); U.toast("Музыка добавлена — под голосом она будет тише", "ok"); }
      catch (er) { U.toast("Не получилось прочитать музыку: " + er.message, "err"); }
    });
    document.addEventListener("keydown", (e) => {
      if (
        V.App.tab !== "story" ||
        /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)
      )
        return;
      if (e.key === " ") {
        e.preventDefault();
        play();
      } else if (e.key === "ArrowRight") jump(1);
      else if (e.key === "ArrowLeft") jump(-1);
    });
    const id = U.ls.get("storyId", null);
    const st = id ? await V.Store.get("projects", id) : null;
    St.open(st || blank());
  };
})(window.V);
