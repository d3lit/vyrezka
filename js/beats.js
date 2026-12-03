/* Биты: внутри сцены камера меняет план каждые 2–3 с (общий → заголовок крупно → лицо/деталь),
   поверх ложатся пометки (обвод красным карандашом, подчёркивание) и главная цифра сцены.
   Всё вычисляется из готовой сцены, поэтому старые истории тоже оживают без пересборки. */
(function (V) {
  "use strict";
  const U = V.U,
    S = V.Scene,
    DS = V.DS;
  const B = (V.Beats = {});

  /* ---------- герои кадра ---------- */
  B.heroes = (scene) => {
    const W = scene.w,
      H = scene.h,
      out = [];
    for (const L of scene.layers) {
      if (L.hidden || (L.type !== "scrap" && L.type !== "text")) continue;
      if (L.type === "scrap" && !V.Lib.get(L.scrapId)) continue;
      const d = S.dims(L),
        w = d.w * Math.abs(L.sx || 1),
        h = d.h * Math.abs(L.sy || 1);
      const area = (w * h) / (W * H);
      // шапка газеты в углу, мелкие обрывки — фон, а не герои
      if (area < 0.012) continue;
      if (L.y > H * 0.82 && area < 0.04) continue;
      if (L.y < H * 0.1 && area < 0.04) continue; // шапка газеты сверху (вертикаль)
      const item = L.type === "scrap" ? V.Lib.get(L.scrapId) : null;
      const wide = w / h > 2.3;
      const pic =
        !wide &&
        L.type === "scrap" &&
        ((item.meta && item.meta.silhouette) ||
          item.kind === "pic" ||
          w / h < 1.6);
      out.push({ L, x: L.x, y: L.y, w, h, area, wide, pic });
    }
    return out.sort((a, b) => b.area - a.area);
  };

  /* ---------- факты из подписи ---------- */
  const UNIT =
    "(?:лет|года?|годов|дней|дня|день|час(?:а|ов)?|минут[а-яё]*|миль|милях|км|метр[а-яё]*|тонн[а-яё]*|доллар[а-яё]*|цент[а-яё]*|человек|пассажир[а-яё]*|раз|этаж[а-яё]*|миллион[а-яё]*|тысяч[а-яё]*|солдат[а-яё]*|корабл[а-яё]*|страниц[а-яё]*|букв[а-яё]*|копе[а-яё]*|руб[а-яё]*|градус[а-яё]*|ships?|boats?|days?|years?|dollars?|miles?|people|men|passengers?|tons?|hours?|degrees?|times|soldiers?|troops|pages?)";
  const NUM_RE = new RegExp(
    "([−–-]\\s?)?(\\$\\s?)?(\\d+(?:[\\s,]\\d{3})*(?:[.,]\\d+)?)(?:\\s?(°\\s?[CСF]?|%))?(?:\\s(" +
      UNIT +
      ")(?![а-яёa-z])((?:\\s[а-яё]{2,14}){0,2}))?",
    "gi",
  );
  /** Главная цифра сцены: {num, label, match} или null. Число с единицей важнее голого года. */
  B.fact = (text) => {
    const t = String(text || "");
    let best = null;
    for (const m of t.matchAll(NUM_RE)) {
      const digits = m[3].replace(/\s+/g, " ").trim();
      const en = /^[a-z]/i.test(m[5] || "") || /[a-z]{3}/i.test(t) && !/[а-яё]/i.test(t);
      if (!/\d/.test(digits)) continue;
      const year = /^(1[5-9]\d\d|20\d\d)$/.test(digits);
      const unit = m[5] || "";
      const deg = m[4] ? m[4].replace(/\s/g, "").replace("С", "C") : "";
      const score =
        (unit ? 3 : 0) +
        (deg ? 3 : 0) +
        (m[1] ? 1 : 0) +
        (year ? -1 : 1) +
        (m[2] ? 2 : 0);
      if (!unit && !deg && !m[2] && !year && digits.length < 2) continue;
      const num =
        (m[1] ? "−" : "") +
        (m[2] ? "$" : "") +
        digits +
        (deg ? (deg === "%" ? "%" : "°") : "");
      let label = unit
        ? (unit + (m[6] || "")).trim()
        : deg && deg !== "%"
          ? deg.includes("F")
            ? en ? "Fahrenheit" : "по Фаренгейту"
            : en ? "below zero" : "мороза"
          : year
            ? en ? "year" : "год"
            : "";
      if (deg && deg !== "%" && !m[1]) label = en ? "degrees" : "градусов";
      const f = { num, label, match: m[0].trim(), score, year };
      if (!best || f.score > best.score) best = f;
    }
    return best;
  };
  /** Датлайн: «Голливуд. Лита Грей…» → {tag:"Голливуд", rest:"Лита Грей…"} */
  B.dateline = (text) => {
    const m = String(text || "").match(
      /^\s*([А-ЯЁA-Z0-9][^.!?:\n]{1,24})\.\s+(\S[\s\S]*)$/,
    );
    if (!m || m[1].split(/\s+/).length > 3 || /^(И|А|Но|Вот|Это|Тогда|And|But|Then|So|Meanwhile|Today|That)\s/.test(m[1]))
      return { tag: "", rest: String(text || "").trim() };
    return { tag: m[1].trim(), rest: m[2].trim() };
  };
  /** Ключ подписи: то, что выделим маркером (цифра, «цитата» или ничего) */
  B.keyPhrase = (text) => {
    const f = B.fact(text);
    if (f && !f.year) return f.match;
    const q = String(text || "").match(/«[^»]{2,40}»/);
    return q ? q[0] : f ? f.match : "";
  };

  /* ---------- план битов ---------- */
  const CUT_LOOKS = new Set([
    "chronicle",
    "newsreel",
    "zine",
    "popart",
    "constr",
    "dada",
  ]);
  function frameOn(hero, W, H, maxS, eye) {
    let s = Math.min((W * 0.8) / hero.w, (H * 0.56) / hero.h);
    s = U.clamp(s, 1.22, maxS);
    // герой — на «линии взгляда», выше зоны подписи
    return { s, fx: hero.x, fy: hero.y + (H / 2 - H * eye) / s };
  }
  const cache = new WeakMap();
  /**
   * План битов сцены длиной D секунд: [{t0, t1, kind, a:{s,fx,fy}, b:{s,fx,fy}, hero}]
   * kind: wide | read | face | medium
   */
  B.plan = (scene, D, look = "default") => {
    const key = D.toFixed(2) + look;
    const c = cache.get(scene);
    if (c && c.key === key) return c.plan;
    const W = scene.w,
      H = scene.h,
      M = DS.MOTION,
      G = DS.GRID;
    const heroes = B.heroes(scene);
    const head = heroes.find((h) => h.wide) || null;
    const pic =
      heroes.find((h) => h.pic && h !== head) ||
      heroes.find((h) => h !== head) ||
      null;
    const n = U.clamp(Math.ceil(D / 3.2), 2, 5);
    const kinds = ["wide"];
    const seq = [
      head && "read",
      pic && "face",
      "medium",
      head && "read",
      pic && "face",
    ].filter(Boolean);
    while (kinds.length < n && seq.length) kinds.push(seq.shift());
    // первый бит — пока сцена собирается из вырезок (≈2 с), остальные — поровну
    const first = U.clamp(D * 0.3, M.beatMin, 2.6);
    const rest = (D - first) / Math.max(1, kinds.length - 1);
    const beats = [];
    let t = 0;
    kinds.forEach((k, i) => {
      const len = i === 0 ? (kinds.length === 1 ? D : first) : rest;
      let a,
        hero = null;
      if (k === "wide") a = { s: 1, fx: W / 2, fy: H / 2 };
      else if (k === "read") {
        hero = head;
        a = frameOn(head, W, H, 2.4, G.eye);
      } else if (k === "face") {
        hero = pic;
        a = frameOn(pic, W, H, 2.1, G.eye + 0.02);
      } else {
        // средний план: оба героя вместе
        const hs = [head, pic].filter(Boolean);
        if (hs.length) {
          const x0 = Math.min(...hs.map((h) => h.x - h.w / 2)),
            x1 = Math.max(...hs.map((h) => h.x + h.w / 2));
          const y0 = Math.min(...hs.map((h) => h.y - h.h / 2)),
            y1 = Math.max(...hs.map((h) => h.y + h.h / 2));
          a = frameOn(
            { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 },
            W,
            H,
            1.45,
            G.eye + 0.04,
          );
          a.s = Math.max(1.08, a.s);
        } else a = { s: 1.12, fx: W / 2, fy: H / 2 };
      }
      // внутри бита — медленный наезд (эффект Кена Бёрнса) и лёгкий дрейф в сторону героя
      const push = k === "wide" ? 1.035 : 1.05;
      const b = {
        s: a.s * push,
        fx: a.fx + (i % 2 ? 1 : -1) * W * 0.006,
        fy: a.fy,
      };
      beats.push({ t0: t, t1: t + len, kind: k, a, b, hero });
      t += len;
    });
    const plan = { beats, cut: CUT_LOOKS.has(look), head, pic };
    cache.set(scene, { key, plan });
    return plan;
  };
  const lerp = (a, b, k) => a + (b - a) * k;
  const mix = (A, Bc, k) => ({
    s: lerp(A.s, Bc.s, k),
    fx: lerp(A.fx, Bc.fx, k),
    fy: lerp(A.fy, Bc.fy, k),
  });
  /** Камера в момент t: внутри бита — наезд, между битами — склейка (документальная) или проезд */
  B.camAt = (plan, t) => {
    const bs = plan.beats;
    let i = bs.findIndex((b) => t < b.t1);
    if (i < 0) i = bs.length - 1;
    const b = bs[i],
      len = b.t1 - b.t0;
    const u = U.clamp((t - b.t0) / len, 0, 1);
    const cam = mix(b.a, b.b, U.ease.inOutCubic(u) * 0.6 + u * 0.4);
    if (!plan.cut && i > 0) {
      const g = DS.MOTION.base,
        k = U.clamp((t - b.t0) / g, 0, 1);
      if (k < 1) return mix(bs[i - 1].b, cam, U.ease.inOutCubic(k));
    }
    return cam;
  };
  B.beatAt = (plan, t) =>
    plan.beats.find((b) => t < b.t1) || plan.beats[plan.beats.length - 1];

  /* ---------- пометки поверх вырезок (координаты сцены) ---------- */
  /** Рукописный овал вокруг заголовка: рисуется за 0.45 с, линия чуть не сходится — как карандашом */
  function penEllipse(x, h, p, color, seed) {
    const r = U.rng(seed);
    const pad = Math.min(h.h * 0.22, 26);
    const rx = h.w / 2 + pad,
      ry = h.h / 2 + pad * 1.2;
    const a0 = -2.4 + r() * 0.3,
      sweep = Math.PI * 2.12 * p;
    x.save();
    x.translate(h.x, h.y);
    x.rotate(((h.L.rot || 0) * Math.PI) / 180 + (r() - 0.5) * 0.04);
    x.strokeStyle = color;
    x.lineCap = "round";
    x.lineJoin = "round";
    x.lineWidth = Math.max(3, h.h * 0.07);
    x.globalAlpha = 0.92;
    x.beginPath();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (sweep * i) / steps;
      const wob = 1 + Math.sin(a * 3 + seed) * 0.025 + (i / steps) * 0.05;
      const px = Math.cos(a) * rx * wob,
        py = Math.sin(a) * ry * wob;
      i ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.stroke();
    x.restore();
  }
  /** Подчёркивание двумя штрихами — для длинных строк заголовка */
  function penUnderline(x, h, p, color, seed) {
    const r = U.rng(seed);
    x.save();
    x.translate(h.x, h.y);
    x.rotate(((h.L.rot || 0) * Math.PI) / 180);
    x.strokeStyle = color;
    x.lineCap = "round";
    x.lineWidth = Math.max(3, h.h * 0.08);
    x.globalAlpha = 0.92;
    const y = h.h / 2 + h.h * 0.16,
      x0 = -h.w / 2 - h.h * 0.1;
    for (let k = 0; k < 2; k++) {
      const q = U.clamp(p * 2 - k, 0, 1);
      if (q <= 0) continue;
      const yy = y + k * h.h * 0.16,
        len = (h.w + h.h * 0.2) * (k ? 0.7 : 1) * q;
      x.beginPath();
      x.moveTo(x0 + (k ? h.w * 0.08 : 0), yy + (r() - 0.5) * 2);
      x.quadraticCurveTo(
        x0 + len / 2,
        yy + h.h * 0.05 * (k ? -1 : 1),
        x0 + (k ? h.w * 0.08 : 0) + len,
        yy - h.h * 0.03,
      );
      x.stroke();
    }
    x.restore();
  }
  /** Пометки сцены в момент t (вызывается из S.render, камера уже применена) */
  B.overlay = (x, plan, t, ds, seed = 1) => {
    // карандашом помечаем только настоящие газетные вырезки — не наши надписи и пузыри
    if (!plan.head || plan.head.L.type !== "scrap") return;
    const read = plan.beats.find((b) => b.kind === "read");
    if (!read) return;
    const p = U.clamp((t - read.t0 - 0.35) / 0.45, 0, 1);
    if (p <= 0) return;
    const h = plan.head;
    (h.w / h.h > 5 ? penUnderline : penEllipse)(
      x,
      h,
      U.ease.outCubic(p),
      ds.pen,
      seed,
    );
  };

  /* ---------- главная цифра сцены (координаты экрана) ---------- */
  /** Штамп-цифра: падает с перелётом за 0.18 с, держится до конца сцены. side: -1 слева, 1 справа */
  /** Где поставить штамп: угол или край, который меньше всего закрывает героев (avoid — прямоугольники на экране) */
  function placeStamp(bw, bh, w, hh, avoid, bandTop) {
    const vert = hh > w * 1.2, M = w * (vert ? 0.08 : DS.GRID.margin), top = hh * (vert ? 0.1 : 0.075), low = (bandTop || hh) - bh / 2 - hh * 0.03;
    const C = [
      [w - M - bw / 2, top + bh / 2, 1],
      [M + bw / 2, top + bh / 2, -1],
      [w - M - bw / 2, low, 1],
      [w - M - bw / 2, (top + bh / 2 + low) / 2, 1],
      [M + bw / 2, (top + bh / 2 + low) / 2, -1],
    ];
    let best = C[0], bs = Infinity;
    C.forEach((c, i) => {
      const x0 = c[0] - bw / 2, y0 = c[1] - bh / 2;
      let o = 0;
      for (const r of avoid || []) o += Math.max(0, Math.min(x0 + bw, r.x + r.w) - Math.max(x0, r.x)) * Math.max(0, Math.min(y0 + bh, r.y + r.h) - Math.max(y0, r.y)) * (r.k || 1);
      o += i * bw * bh * 0.02;
      if (o < bs) { bs = o; best = c; }
    });
    return best;
  }
  /** Прямоугольники героев на экране при данной камере */
  B.screenRects = (plan, cam, scene, w, hh) => {
    const k = w / scene.w, s = Math.max(1, cam.s || 1);
    const fx = U.clamp(cam.fx, scene.w / (2 * s), scene.w - scene.w / (2 * s)), fy = U.clamp(cam.fy, scene.h / (2 * s), scene.h - scene.h / (2 * s));
    return B.heroes(scene).map((h) => ({ x: (scene.w / 2 + (h.x - h.w / 2 - fx) * s) * k, y: (scene.h / 2 + (h.y - h.h / 2 - fy) * s) * k, w: h.w * s * k, h: h.h * s * k, k: h.pic ? 1.6 : 1 }));
  };
  B.stamp = (x, fact, ts, w, hh, ds, avoid, bandTop) => {
    if (ts <= 0) return;
    const m = Math.min(hh, w * 0.8);
    const k = U.clamp(ts / DS.MOTION.snap, 0, 1);
    const sc = k < 1 ? 1.5 - 0.5 * U.ease.outBack(k) : 1;
    const a = U.clamp(ts / 0.1, 0, 1);
    const ns = m * DS.TYPE.number;
    x.save();
    x.font = `700 ${ns}px ${ds.num}`;
    const nw = x.measureText(fact.num).width;
    x.font = `600 ${m * DS.TYPE.tag}px ${ds.tag}`;
    const label = fact.label.toUpperCase();
    const lw = label ? x.measureText(label).width : 0;
    const pad = m * 0.028;
    const bw = Math.max(nw, lw) + pad * 2,
      bh = ns * 0.92 + (label ? m * DS.TYPE.tag * 1.5 : 0) + pad * 1.4;
    const [cx, cy, side] = placeStamp(bw, bh, w, hh, avoid, bandTop);
    x.translate(cx, cy);
    x.rotate(side > 0 ? 0.035 : -0.035);
    x.scale(sc, sc);
    x.globalAlpha = a;
    x.shadowColor = "rgba(0,0,0,.35)";
    x.shadowBlur = m * 0.02;
    x.shadowOffsetY = m * 0.006;
    x.fillStyle = ds.dark ? "#0d0c0b" : "#f6f1e4";
    x.fillRect(-bw / 2, -bh / 2, bw, bh);
    x.shadowColor = "transparent";
    x.strokeStyle = ds.accent;
    x.lineWidth = Math.max(2, m * 0.005);
    x.strokeRect(
      -bw / 2 + m * 0.008,
      -bh / 2 + m * 0.008,
      bw - m * 0.016,
      bh - m * 0.016,
    );
    x.fillStyle = ds.accent === "#e8e2d2" || ds.dark ? ds.ink : ds.accent;
    x.textAlign = "center";
    x.textBaseline = "top";
    x.font = `700 ${ns}px ${ds.num}`;
    x.fillText(fact.num, 0, -bh / 2 + pad * 0.8);
    if (label) {
      x.fillStyle = ds.dark ? ds.ink : "#141210";
      x.font = `600 ${m * DS.TYPE.tag}px ${ds.tag}`;
      x.fillText(label, 0, -bh / 2 + pad * 0.8 + ns * 0.95);
    }
    x.restore();
  };
})(window.V);
