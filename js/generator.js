/* Генератор коллажей: стили композиции */
(function (V) {
  "use strict";
  const U = V.U,
    S = V.Scene;
  const G = (V.Gen = {});

  G.PALETTES = {
    auto: { label: "по стилю" },
    news: {
      label: "газета",
      bg: "newsprint",
      ink: "#141210",
      a: "#d7261e",
      b: "#141210",
      paper: "#f3efe4",
    },
    sepia: {
      label: "сепия",
      bg: "kraft",
      ink: "#2b1d0e",
      a: "#8c3b1c",
      b: "#2b1d0e",
      paper: "#efe2c4",
      fx: { sepia: 0.55 },
    },
    blue: {
      label: "синька",
      bg: "blueprint",
      ink: "#ffffff",
      a: "#f2c230",
      b: "#ffffff",
      paper: "#e9eef5",
    },
    pop: {
      label: "поп-арт",
      bg: "white",
      ink: "#111111",
      a: "#e6007e",
      b: "#0098d8",
      paper: "#ffe600",
    },
    night: {
      label: "ночь",
      bg: "black",
      ink: "#f3efe4",
      a: "#d7261e",
      b: "#f3efe4",
      paper: "#f3efe4",
    },
    red: {
      label: "кумач",
      bg: "red",
      ink: "#111111",
      a: "#111111",
      b: "#f3efe4",
      paper: "#f3efe4",
    },
  };

  G.STYLES = {
    dada: {
      label: "Дада",
      hint: "Хаос обрывков, скотч и буквы вразнобой",
      bg: "newsprint",
      anim: "assemble",
    },
    constr: {
      label: "Конструктивизм",
      hint: "Диагонали, красный круг, чёрные балки",
      bg: "white",
      anim: "assemble",
    },
    grid: {
      label: "Сетка",
      hint: "Альбом-архив: карточки, подписи машинкой",
      bg: "kraft",
      anim: "stopmotion",
    },
    surreal: {
      label: "Сюрреализм",
      hint: "Огромное и крошечное, сепия и туман",
      bg: "newsprint",
      anim: "float",
    },
    ransom: {
      label: "Анонимка",
      hint: "Фраза из газетных слов и букв",
      bg: "newsprint",
      anim: "stopmotion",
    },
    strips: {
      label: "Шредер",
      hint: "Сканы, нарезанные полосами и перемешанные",
      bg: "black",
      anim: "assemble",
    },
    zine: {
      label: "Панк-зин",
      hint: "Ксерокс, жирный трафарет, много скотча",
      bg: "white",
      anim: "chaos",
    },
    poster: {
      label: "Агитплакат",
      hint: "Лозунг, диагональный клин, главный герой",
      bg: "newsprint",
      anim: "assemble",
    },
    theatre: {
      label: "Бумажный театр",
      hint: "Персонажи качаются на шарнирах над холмом",
      bg: "kraft",
      anim: "theatre",
    },
    frame: {
      label: "Кадр",
      hint: "Один герой, детали и слово — по правилу третей",
      bg: "white",
      anim: "assemble",
    },
    comic: {
      label: "Комикс",
      hint: "Кадры, облачка реплик и «БАМ!»",
      bg: "white",
      anim: "stopmotion",
    },
  };

  const PHRASES = [
    "ВСЁ БУДЕТ ИНАЧЕ",
    "ВНИМАНИЕ: ЧУДО",
    "ЖДИТЕ НАС ЗАВТРА",
    "ГОРОД НЕ СПИТ",
    "НОВОСТИ ИЗ БУДУЩЕГО",
    "ТАЙНА РАСКРЫТА",
    "ЛЕТИМ!",
    "ПЕЧАТАТЬ НЕМЕДЛЕННО",
    "ВОЗДУХ, ПАР И ЭЛЕКТРИЧЕСТВО",
    "СЕНСАЦИЯ ВЕКА",
  ];

  /** Если вырезок мало — нарезать из «Типографии», чтобы генератор всегда работал */
  G.ensurePool = async (min = 6) => {
    const have = V.Lib.list().filter(
      (s) => s.kind !== "word" && s.kind !== "text",
    ).length;
    if (have >= min) return 0;
    await V.Proc.fontsReady;
    let added = 0;
    const r = U.rng(Date.now());
    for (let p = 0; p < 2; p++) {
      const np = V.Proc.newspaper({
        seed: r.int(1, 1e6),
        lang: r.chance(0.7) ? "ru" : "en",
        year: r.int(1890, 1935),
      });
      for (const pts of V.Cut.auto(np.canvas, 7, r)) {
        const c = V.Cut.make(np.canvas, pts, {
          edge: r.pick(["torn", "torn", "clean", "pinking"]),
          seed: r.int(1, 1e9),
          process: r.chance(0.15) ? "sepia" : "none",
        });
        await V.Lib.add(
          c,
          {
            title: np.title,
            date: np.date,
            source: "typo",
            license: "Типография",
          },
          "cut",
        );
        added++;
      }
    }
    return added;
  };

  /**
   * Собрать коллаж.
   * opts: {style, count, seed, phrase, palette, aspect, pool:[scrapId], words:[scrapId], scene}
   */
  G.compose = (opts = {}) => {
    const style = opts.style || "dada";
    const r = U.rng(opts.seed || Date.now());
    if (style === "frame") {
      // композиционный кадр: один герой, детали, слово, свободная зона под подпись
      const pool = (opts.pool && opts.pool.length ? opts.pool : (V.Lib.picked().length >= 2 ? V.Lib.picked() : V.Lib.list()).map((s) => s.id));
      const sc = G.frame({ look: { news: "dada", sepia: "album", blue: "blueprint", pop: "popart", night: "noir", red: "constr" }[opts.palette] || "constr", layout: r.pick(["left", "right", "center"]), pool, words: opts.words || V.Lib.list("word").slice(0, 3).map((s) => s.id), phrase: opts.phrase, seed: r.int(1, 1e9), aspect: opts.aspect, palette: opts.palette, capZone: 0.08 });
      return sc;
    }
    const scene = opts.scene
      ? S.create(opts.scene.aspect)
      : S.create(opts.aspect || "16:9");
    if (opts.scene) {
      scene.anim.dur = opts.scene.anim.dur;
    }
    const W = scene.w,
      H = scene.h,
      m = Math.min(W, H);
    const stDef = G.STYLES[style] || G.STYLES.dada;
    const pal =
      opts.palette && opts.palette !== "auto" ? G.PALETTES[opts.palette] : null;
    const C = Object.assign(
      { ink: "#141210", a: "#d7261e", b: "#141210", paper: "#f3efe4" },
      pal || {},
    );
    scene.bg = {
      type: (pal && pal.bg) || stDef.bg,
      seed: r.int(1, 999),
      color: null,
    };
    scene.fx = {
      grain: 0.3,
      halftone: 0,
      xerox: 0,
      sepia: 0,
      contrast: 0,
      vignette: 0.25,
      tint: C.a,
      tintAmt: 0,
    };

    let pool =
      (opts.pool && opts.pool.length ? opts.pool : null) ||
      (() => {
        const fav = V.Lib.picked().filter((s) => s.kind !== "word");
        const all = V.Lib.list().filter((s) => s.kind !== "word");
        return (fav.length >= 2 ? fav : all).map((s) => s.id);
      })();
    pool = r.shuffle(pool.filter((id) => V.Lib.get(id)));
    const count = Math.max(1, Math.min(opts.count || 9, 40));
    const take = (n) => {
      const out = [];
      for (let i = 0; i < n && pool.length; i++)
        out.push(pool[i % pool.length]);
      return out;
    };
    const words = (opts.words || V.Lib.list("word").map((s) => s.id)).filter(
      (id) => V.Lib.get(id),
    );
    const phrase = opts.phrase != null ? String(opts.phrase).trim() : "";
    const autoText = opts.autoText !== false;
    // когда кусков мало, они крупнее — чтобы коллаж не выглядел пустым
    const boost = Math.sqrt(U.clamp(10 / Math.max(1, opts.count || 9), 1, 2));
    const say = () => phrase || (autoText ? r.pick(PHRASES) : "");
    const add = (L) => {
      if (L.type === "text" && !String(L.text || "").trim()) return L;
      scene.layers.push(L);
      return L;
    };
    const scrapAt = (id, x, y, size, rot, extra = {}) =>
      add(S.scrapLayer(id, { x, y, size, rot, ...extra }));
    const tapeOn = (L, rr = r) => {
      const d = S.dims(L),
        s = L.scale || 1,
        a = ((L.rot || 0) * Math.PI) / 180;
      const side = rr.pick([-1, 1]);
      const ox = 0,
        oy = (side * d.h * s) / 2;
      add(
        S.tapeLayer({
          x: L.x + ox * Math.cos(a) - oy * Math.sin(a),
          y: L.y + ox * Math.sin(a) + oy * Math.cos(a),
          w: Math.max(60, d.w * s * rr.range(0.25, 0.45)),
          h: Math.max(22, m * 0.035),
          rot: (L.rot || 0) + rr.range(-18, 18),
        }),
      );
    };
    const area = (id) => {
      const s = V.Lib.get(id);
      return s ? s.w * s.h : 0;
    };

    switch (style) {
      case "dada": {
        for (const id of take(count)) {
          const L = scrapAt(
            id,
            r.range(0.08, 0.92) * W,
            r.range(0.1, 0.9) * H,
            r.logRange(0.18, 0.55) * m * boost,
            r.range(-28, 28),
          );
          if (r.chance(0.3)) tapeOn(L);
        }
        for (const id of r.shuffle(words).slice(0, 4))
          scrapAt(
            id,
            r.range(0.15, 0.85) * W,
            r.range(0.15, 0.85) * H,
            m * 0.16,
            r.range(-12, 12),
          );
        if (phrase || (autoText && r.chance(0.6)))
          add(
            S.textLayer(say(), {
              x: r.range(0.35, 0.65) * W,
              y: r.range(0.3, 0.7) * H,
              fontSize: m * 0.07,
              maxW: W * 0.7,
              rot: r.range(-6, 6),
            }),
          );
        break;
      }
      case "constr": {
        const ang = -r.range(18, 32),
          ar = (ang * Math.PI) / 180;
        const dx = Math.cos(ar),
          dy = Math.sin(ar),
          px = -dy,
          py = dx;
        add(
          S.shapeLayer("circle", {
            x: r.range(0.55, 0.75) * W,
            y: r.range(0.35, 0.6) * H,
            w: m * r.range(0.55, 0.8),
            h: 0,
            color: C.a,
          }),
        ).h = scene.layers[scene.layers.length - 1].w;
        const nb = r.int(2, 3);
        for (let i = 0; i < nb; i++) {
          const off = (i - (nb - 1) / 2) * m * r.range(0.16, 0.26);
          add(
            S.shapeLayer("rect", {
              x: W / 2 + px * off,
              y: H / 2 + py * off,
              w: Math.hypot(W, H) * 1.1,
              h: m * r.range(0.03, 0.08),
              rot: ang,
              color: i === 1 ? C.a : C.b,
            }),
          );
        }
        const ids = take(Math.max(3, count));
        ids.forEach((id, i) => {
          const tt = ids.length > 1 ? i / (ids.length - 1) - 0.5 : 0;
          const side = r.range(-0.16, 0.16) * H;
          scrapAt(
            id,
            W / 2 + dx * tt * W * 0.85 + px * side,
            H / 2 + dy * tt * W * 0.85 + py * side,
            m * r.range(0.24, 0.48),
            ang + (r.chance(0.3) ? 90 : 0) + r.range(-3, 3),
            { shadow: false, filter: "grayscale(1) contrast(1.35)" },
          );
        });
        add(
          S.textLayer(say(), {
            style: "headline",
            x: W * 0.36,
            y: H * 0.22,
            fontSize: m * 0.07,
            maxW: W * 0.6,
            rot: ang,
            bg: r.chance(0.5) ? C.a : "#141210",
            color: "#f4efe3",
          }),
        );
        Object.assign(scene.fx, {
          xerox: 0,
          halftone: 0.2,
          grain: 0.25,
          vignette: 0.1,
        });
        break;
      }
      case "grid": {
        const ids = take(count);
        const n = ids.length;
        const cols = Math.max(1, Math.round(Math.sqrt((n * W) / H))),
          rows = Math.ceil(n / cols);
        const mg = m * 0.06,
          gap = m * 0.035;
        const cw = (W - mg * 2 - gap * (cols - 1)) / cols,
          ch = (H - mg * 2 - gap * (rows - 1)) / rows;
        ids.forEach((id, i) => {
          const c = i % cols,
            rw = Math.floor(i / cols),
            sc = V.Lib.get(id);
          const k = Math.min(cw / sc.w, ch / sc.h) * r.range(0.82, 0.96);
          const L = add(
            S.scrapLayer(id, {
              x: mg + c * (cw + gap) + cw / 2 + r.range(-4, 4),
              y: mg + rw * (ch + gap) + ch / 2 + r.range(-4, 4),
              size: Math.max(sc.w, sc.h) * k,
              rot: r.range(-2.5, 2.5),
            }),
          );
          if (r.chance(0.35)) tapeOn(L);
          const meta = sc.meta || {};
          if (r.chance(0.4) && (meta.date || meta.title)) {
            add(
              S.textLayer(String(meta.date || meta.title).slice(0, 28), {
                style: "label",
                x: L.x - L.w * 0.18,
                y: L.y + L.h * 0.42,
                fontSize: m * 0.045,
                maxW: cw,
                rot: r.range(-4, 4),
              }),
            );
          }
        });
        if (phrase)
          add(
            S.textLayer(phrase, {
              style: "label",
              x: W / 2,
              y: H - mg * 0.6,
              fontSize: m * 0.06,
              maxW: W * 0.8,
              rot: r.range(-2, 2),
            }),
          );
        Object.assign(scene.fx, { grain: 0.25, vignette: 0.3 });
        break;
      }
      case "surreal": {
        const ids = take(Math.max(3, count)).sort((a, b) => area(b) - area(a));
        const back = ids.shift(),
          sb = V.Lib.get(back);
        if (sb) {
          const k = Math.max(W / sb.w, H / sb.h) * 1.06;
          scrapAt(back, W / 2, H / 2, Math.max(sb.w, sb.h) * k, 0, {
            shadow: false,
          });
        }
        add(
          S.shapeLayer("circle", {
            x: r.range(0.15, 0.85) * W,
            y: H * r.range(0.15, 0.3),
            w: m * 0.22,
            h: m * 0.22,
            color: C.paper,
            opacity: 0.9,
            blend: "screen",
          }),
        );
        const fig = ids.shift();
        if (fig)
          scrapAt(
            fig,
            W * r.range(0.35, 0.65),
            H * 0.6,
            m * 0.72,
            r.range(-6, 6),
          );
        ids.forEach((id) =>
          scrapAt(
            id,
            r.range(0.1, 0.9) * W,
            r.range(0.1, 0.85) * H,
            m * r.pick([0.1, 0.14, 0.2, 0.55, 0.85]),
            r.range(-15, 15),
          ),
        );
        if (phrase)
          add(
            S.textLayer(phrase, {
              style: "label",
              x: W / 2,
              y: H * 0.88,
              fontSize: m * 0.05,
              maxW: W * 0.7,
            }),
          );
        Object.assign(scene.fx, { sepia: 0.5, vignette: 0.55, grain: 0.3 });
        break;
      }
      case "ransom": {
        const text = phrase || r.pick(PHRASES);
        // украшения по краям
        for (const id of take(Math.min(4, Math.max(0, count - 3)))) {
          const edge = r.int(0, 3);
          const ex = edge === 0 ? 0.05 : edge === 1 ? 0.95 : r.range(0.1, 0.9),
            ey = edge === 2 ? 0.06 : edge === 3 ? 0.94 : r.range(0.1, 0.9);
          scrapAt(id, ex * W, ey * H, m * r.range(0.25, 0.4), r.range(-25, 25));
        }
        // чем меньше слов, тем крупнее буквы
        const nWords = text.split(/\s+/).filter(Boolean).length;
        const fs = m * U.clamp(0.15 - nWords * 0.013, 0.05, 0.11);
        const items = text
          .split(/\s+/)
          .filter(Boolean)
          .map((wd) => {
            const wsc = V.Lib.findWord(wd);
            if (wsc && words.includes(wsc.id)) {
              const hgt = fs * 1.6,
                wd2 = (hgt * wsc.w) / wsc.h;
              return { kind: "scrap", id: wsc.id, w: wd2, h: hgt };
            }
            const L = S.textLayer(wd, { fontSize: fs, maxW: W * 0.8 });
            const d = S.dims(L);
            return { kind: "text", L, w: d.w, h: d.h };
          });
        const maxW = W * 0.84,
          lines = [[]];
        let lw = 0;
        for (const it of items) {
          if (lw + it.w > maxW && lines[lines.length - 1].length) {
            lines.push([]);
            lw = 0;
          }
          lines[lines.length - 1].push(it);
          lw += it.w + fs * 0.3;
        }
        const lh = fs * 1.9;
        let y0 = H / 2 - ((lines.length - 1) * lh) / 2;
        for (const line of lines) {
          const tw =
            line.reduce((a, it) => a + it.w, 0) + fs * 0.3 * (line.length - 1);
          let x0 = W / 2 - tw / 2;
          for (const it of line) {
            const cx = x0 + it.w / 2,
              cy = y0 + r.range(-0.12, 0.12) * fs;
            if (it.kind === "scrap")
              scrapAt(it.id, cx, cy, Math.max(it.w, it.h), r.range(-5, 5));
            else {
              it.L.x = cx;
              it.L.y = cy;
              it.L.rot = r.range(-4, 4);
              add(it.L);
            }
            x0 += it.w + fs * 0.3;
          }
          y0 += lh;
        }
        Object.assign(scene.fx, { grain: 0.3, vignette: 0.2 });
        break;
      }
      case "strips": {
        const src = take(Math.min(3, Math.max(2, Math.ceil(count / 4)))).sort(
          (a, b) => area(b) - area(a),
        );
        const n = r.int(7, 12),
          vert = W >= H * 0.9;
        for (let i = 0; i < n; i++) {
          const id = src[i % src.length],
            sc = V.Lib.get(id);
          if (!sc) continue;
          if (vert) {
            const slotW = W / n,
              ch = Math.min(1, (sc.w * H) / (W * sc.h));
            const crop = { x: i / n, y: r.range(0, 1 - ch), w: 1 / n, h: ch };
            const pw = sc.w * crop.w,
              phh = sc.h * crop.h,
              k = (slotW * 1.04) / pw;
            add(
              S.scrapLayer(id, {
                x: (i + 0.5) * slotW + r.range(-3, 3),
                y: H / 2 + r.range(-0.04, 0.04) * H,
                size: Math.max(pw, phh) * k,
                rot: r.range(-1.5, 1.5),
                crop,
                shadow: true,
              }),
            );
          } else {
            const slotH = H / n,
              cw = Math.min(1, (sc.h * W) / (H * sc.w));
            const crop = { x: r.range(0, 1 - cw), y: i / n, w: cw, h: 1 / n };
            const pw = sc.w * crop.w,
              phh = sc.h * crop.h,
              k = (slotH * 1.04) / phh;
            add(
              S.scrapLayer(id, {
                x: W / 2 + r.range(-0.04, 0.04) * W,
                y: (i + 0.5) * slotH,
                size: Math.max(pw, phh) * k,
                rot: r.range(-1.5, 1.5),
                crop,
              }),
            );
          }
        }
        if (phrase || (autoText && r.chance(0.5)))
          add(
            S.textLayer(say(), {
              style: "headline",
              x: W / 2,
              y: H * r.range(0.4, 0.6),
              fontSize: m * 0.075,
              maxW: W * 0.8,
              rot: r.range(-4, 4),
              bg: C.a,
            }),
          );
        Object.assign(scene.fx, { grain: 0.3, vignette: 0.2 });
        break;
      }
      case "zine": {
        scene.bg.type =
          (pal && pal.bg) || r.pick(["white", "black", "newsprint"]);
        for (let i = 0; i < r.int(1, 3); i++)
          add(
            S.shapeLayer("circle", {
              x: r.range(0.1, 0.9) * W,
              y: r.range(0.1, 0.9) * H,
              w: m * r.range(0.2, 0.45),
              h: m * r.range(0.2, 0.45),
              color: scene.bg.type === "black" ? "#f3efe4" : "#141210",
            }),
          );
        for (const id of take(count)) {
          const L = scrapAt(
            id,
            r.range(0.08, 0.92) * W,
            r.range(0.1, 0.9) * H,
            r.logRange(0.2, 0.5) * m * boost,
            r.range(-15, 15),
          );
          tapeOn(L);
          if (r.chance(0.4)) tapeOn(L);
        }
        add(
          S.textLayer(say(), {
            style: r.pick(["stencil", "hand"]),
            x: W * r.range(0.35, 0.65),
            y: H * r.range(0.3, 0.7),
            fontSize: m * 0.12,
            maxW: W * 0.8,
            rot: r.range(-10, 10),
            color: scene.bg.type === "black" ? "#f3efe4" : C.a,
          }),
        );
        Object.assign(scene.fx, {
          xerox: 0.85,
          grain: 0.6,
          contrast: 0.15,
          vignette: 0.2,
        });
        break;
      }
      case "poster": {
        add(
          S.shapeLayer("rect", {
            x: W * 0.2,
            y: H * 0.1,
            w: Math.hypot(W, H),
            h: H * 1.1,
            rot: r.range(28, 38),
            color: C.a,
          }),
        );
        const ids = take(Math.max(2, count)).sort((a, b) => area(b) - area(a));
        const main = ids.shift();
        if (main)
          scrapAt(
            main,
            W * r.range(0.45, 0.6),
            H * 0.58,
            m * 0.72,
            r.range(-4, 4),
          );
        ids
          .slice(0, 4)
          .forEach((id) =>
            scrapAt(
              id,
              r.range(0.12, 0.88) * W,
              r.range(0.4, 0.9) * H,
              m * r.range(0.14, 0.26),
              r.range(-12, 12),
            ),
          );
        add(
          S.shapeLayer("circle", {
            x: W * r.range(0.75, 0.9),
            y: H * r.range(0.25, 0.4),
            w: m * 0.18,
            h: m * 0.18,
            color: C.b,
          }),
        );
        add(
          S.shapeLayer("arrow", {
            x: W * 0.25,
            y: H * 0.7,
            w: m * 0.3,
            h: m * 0.12,
            rot: r.range(-35, -15),
            color: C.b,
          }),
        );
        add(
          S.textLayer(say(), {
            style: "poster",
            x: W / 2,
            y: H * 0.16,
            fontSize: m * 0.09,
            maxW: W * 0.9,
            rot: r.range(-4, 4),
            color: C.ink,
          }),
        );
        Object.assign(scene.fx, { halftone: 0.3, grain: 0.3, vignette: 0.15 });
        break;
      }
      case "theatre": {
        add(
          S.shapeLayer("circle", {
            x: W * r.range(0.65, 0.85),
            y: H * 0.22,
            w: m * 0.22,
            h: m * 0.22,
            color: C.a,
          }),
        );
        add(
          S.shapeLayer("half", {
            x: W * 0.3,
            y: H * 0.86,
            w: W * 1.1,
            h: H * 0.22,
            color: C.b === "#141210" ? "#3b3127" : C.b,
          }),
        );
        add(
          S.shapeLayer("half", {
            x: W * 0.8,
            y: H * 0.9,
            w: W * 0.9,
            h: H * 0.18,
            color: "#141210",
          }),
        );
        const ids = take(Math.max(3, count));
        const clouds = ids.splice(0, Math.min(2, Math.max(0, ids.length - 3)));
        clouds.forEach((id) =>
          scrapAt(
            id,
            r.range(0.1, 0.9) * W,
            H * r.range(0.12, 0.3),
            m * 0.22,
            r.range(-8, 8),
            { anim: { in: "none", loop: "float" } },
          ),
        );
        ids.forEach((id, i) => {
          const size = m * r.range(0.28, 0.45),
            sc = V.Lib.get(id);
          const hh = sc ? (size * sc.h) / Math.max(sc.w, sc.h) : size;
          scrapAt(
            id,
            ((i + 0.5) / ids.length) * W + r.range(-30, 30),
            H * 0.78 - hh / 2,
            size,
            r.range(-4, 4),
          );
        });
        if (phrase)
          add(
            S.textLayer(phrase, {
              style: "label",
              x: W / 2,
              y: H * 0.93,
              fontSize: m * 0.05,
              maxW: W * 0.7,
            }),
          );
        Object.assign(scene.fx, { grain: 0.35, vignette: 0.35 });
        break;
      }
      case "comic": {
        scene.bg.type = (pal && pal.bg) || "white";
        const ids = take(Math.max(3, Math.min(count, 4)));
        const mg = m * 0.04,
          gut = m * 0.025;
        const IW = W - mg * 2,
          IH = H - mg * 2;
        let panels;
        if (W >= H) {
          const v = r.int(0, 2);
          if (v === 0)
            panels = [
              [0, 0, 0.55, 1],
              [0.55, 0, 0.45, 0.5],
              [0.55, 0.5, 0.45, 0.5],
            ];
          else if (v === 1)
            panels = [
              [0, 0, 0.5, 0.5],
              [0.5, 0, 0.5, 0.5],
              [0, 0.5, 0.5, 0.5],
              [0.5, 0.5, 0.5, 0.5],
            ];
          else
            panels = [
              [0, 0, 1 / 3, 1],
              [1 / 3, 0, 1 / 3, 1],
              [2 / 3, 0, 1 / 3, 1],
            ];
        } else
          panels = [
            [0, 0, 1, 0.45],
            [0, 0.45, 0.5, 0.55],
            [0.5, 0.45, 0.5, 0.55],
          ];
        const rects = panels.map(([px, py, pw, ph]) => ({
          x: mg + px * IW + gut / 2,
          y: mg + py * IH + gut / 2,
          w: pw * IW - gut,
          h: ph * IH - gut,
        }));
        rects.forEach((p, i) => {
          const id = ids[i % ids.length],
            sc = V.Lib.get(id);
          if (!sc) return;
          const pa = p.w / p.h,
            sa = sc.w / sc.h;
          const crop = sa > pa ? { w: pa / sa, h: 1 } : { w: 1, h: sa / pa };
          crop.x = r.range(0, 1 - crop.w);
          crop.y = r.range(0, 1 - crop.h);
          const cw = sc.w * crop.w,
            chh = sc.h * crop.h,
            k = p.w / cw;
          add(
            S.scrapLayer(id, {
              x: p.x + p.w / 2,
              y: p.y + p.h / 2,
              size: Math.max(cw, chh) * k,
              rot: 0,
              crop,
              shadow: false,
            }),
          );
          add(
            S.shapeLayer("frame", {
              x: p.x + p.w / 2,
              y: p.y + p.h / 2,
              w: p.w,
              h: p.h,
              color: "#141210",
              lw: m * 0.012,
            }),
          );
        });
        const p0 = rects[0];
        const said = say();
        if (said)
          add(
            S.textLayer(said, {
              style: "bubble",
              x: p0.x + p0.w * 0.55,
              y: p0.y + p0.h * 0.22,
              fontSize: m * 0.07,
              maxW: p0.w * 0.8,
              rot: r.range(-3, 3),
            }),
          );
        if (autoText || phrase) {
          const pb = rects[rects.length - 1];
          add(
            S.textLayer(r.pick(["БАМ!", "ВЖУХ!", "ХЛОП!", "БУМ!", "ОГО!"]), {
              style: "burst",
              x: pb.x + pb.w * 0.7,
              y: pb.y + pb.h * 0.7,
              fontSize: m * 0.08,
              rot: r.range(-12, 12),
            }),
          );
        }
        const p1 = rects[1];
        const sm = V.Lib.get(ids[1 % ids.length]);
        const yr = sm && sm.meta ? U.yearOf(sm.meta.date) : null;
        const cap = yr ? yr + " ГОД." : "ТЕМ ВРЕМЕНЕМ…";
        add(
          S.textLayer(cap, {
            style: "caption",
            x: p1.x + m * 0.12,
            y: p1.y + m * 0.05,
            fontSize: m * 0.06,
            maxW: p1.w * 0.6,
          }),
        );
        Object.assign(scene.fx, { halftone: 0.3, grain: 0.15, vignette: 0 });
        break;
      }
      default:
        break;
    }
    if (pal && pal.fx) Object.assign(scene.fx, pal.fx);
    V.Anim.apply(scene, opts.anim || stDef.anim, r.int(1, 1e9));
    return scene;
  };

  /* ================= Кадр по законам композиции =================
     Один герой, иерархия «герой → детали → слово», правило третей,
     свободная зона внизу под подпись, сквозной мотив стилистики. */

  /** Насколько вырезка «картинная» (фото, рисунок), а не колонка текста: контраст крупных пятен */
  G.picScore = (id) => {
    const sc = V.Lib.get(id);
    if (!sc || !sc.img) return 0;
    if (sc._pic != null) return sc._pic;
    const n = 24,
      c = U.canvas(n, n),
      x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(sc.img, 0, 0, n, n);
    let d;
    try {
      d = x.getImageData(0, 0, n, n).data;
    } catch (e) {
      return (sc._pic = 0.1);
    }
    let s = 0,
      s2 = 0,
      k = 0,
      dark = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;
      const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
      s += l;
      s2 += l * l;
      k++;
      if (l < 0.35) dark++;
    }
    if (!k) return (sc._pic = 0);
    const m = s / k,
      sd = Math.sqrt(Math.max(0, s2 / k - m * m));
    // крупные тёмные пятна — признак картинки; слишком узкие полоски хуже как герой
    const aspect = Math.min(sc.w, sc.h) / Math.max(sc.w, sc.h);
    sc._pic = sd + (dark / k) * 0.35 + Math.min(0.15, aspect * 0.15) - (aspect < 0.4 ? 0.25 : 0) - (sc.kind === "word" ? 1 : 0);
    return sc._pic;
  };

  /** Сквозные мотивы и манера движения для каждой стилистики */
  G.FLAVORS = {
    dada: {
      bg: "newsprint",
      fps: 12,
      heroIn: "slap",
      heroLoop: "boil",
      k: 0.3,
      motif: "tape",
      rot: 12,
      slogan: "ransom",
    },
    constr: {
      bg: "white",
      fps: 12,
      heroIn: "fly",
      heroLoop: "none",
      motif: "constr",
      rot: 0,
      slogan: "headline",
      filter: "grayscale(1) contrast(1.3)",
    },
    silent: {
      bg: "newsprint",
      fps: 12,
      heroIn: "fade",
      heroLoop: "float",
      k: 0.25,
      motif: "none",
      rot: 4,
      slogan: "serif",
      fx: { sepia: 0.55, grain: 0.45, vignette: 0.6 },
    },
    noir: {
      bg: "black",
      fps: 0,
      heroIn: "fade",
      heroLoop: "none",
      motif: "spot",
      rot: 3,
      slogan: "label",
      filter: "grayscale(1) contrast(1.45)",
      fx: { grain: 0.4, vignette: 0.5 },
    },
    zine: {
      bg: "white",
      fps: 8,
      heroIn: "slap",
      heroLoop: "boil",
      k: 0.45,
      motif: "blob",
      rot: 10,
      slogan: "stencil",
      fx: { xerox: 0.75, grain: 0.45 },
    },
    popart: {
      bg: "white",
      fps: 8,
      heroIn: "pop",
      heroLoop: "none",
      motif: "pop",
      rot: 0,
      slogan: "bubble",
      fx: { halftone: 0.3 },
    },
    theatre: {
      bg: "kraft",
      fps: 12,
      heroIn: "fly",
      heroLoop: "swing",
      k: 0.35,
      motif: "hill",
      rot: 4,
      slogan: "label",
    },
    blueprint: {
      bg: "blueprint",
      fps: 0,
      heroIn: "fade",
      heroLoop: "float",
      k: 0.2,
      motif: "ring",
      rot: 2,
      slogan: "label",
      filter: "grayscale(1) contrast(1.15)",
    },
    album: {
      bg: "kraft",
      fps: 8,
      heroIn: "drop",
      heroLoop: "none",
      motif: "photo",
      rot: 5,
      slogan: "label",
      fx: { sepia: 0.45 },
    },
    newsreel: {
      bg: "black",
      fps: 12,
      heroIn: "wipe",
      heroLoop: "none",
      motif: "strips",
      rot: 2,
      slogan: "headline",
      fx: { grain: 0.5, vignette: 0.4 },
    },
  };

  /**
   * Кадр истории. layout: establish | left | right | center | pair
   * capZone — доля высоты снизу, свободная под подпись.
   */
  /**
   * Кадр-хроника: настоящий газетный заголовок — главный элемент, силуэт с той же полосы
   * «стоит» на линии подписи, шапка газеты — подпись-источник, красная линейка — диагональ движения.
   * o.headlines — [id заголовка, id второго заголовка?], o.masthead — id шапки, o.pool — силуэты.
   */
  G.chronicle = (o = {}) => {
    const r = U.rng(o.seed || Date.now());
    const scene = S.create(o.aspect || "16:9");
    const W = scene.w, H = scene.h, m = Math.min(W, H);
    scene.bg = { type: "newsprint", seed: r.int(1, 999), color: null };
    scene.fx = { grain: 0.3, halftone: 0, xerox: 0, sepia: 0.22, contrast: 0.05, vignette: 0.3, tint: "#d7261e", tintAmt: 0 };
    const top = H * 0.07, bottom = H * 0.76, UH = bottom - top;
    const right = o.layout === "right";
    const X = (f) => (right ? W * (1 - f) : W * f);
    const fit = (id, mw, mh) => { const sc = V.Lib.get(id); const k = Math.min(mw / sc.w, mh / sc.h); return { size: Math.max(sc.w, sc.h) * k, w: sc.w * k, h: sc.h * k }; };
    const L = [];
    const add = (layer, anim) => { layer.anim = Object.assign({ in: "none", loop: "none", delay: 0, dur: 0.6, k: 1 }, anim); L.push(layer); return layer; };
    const heads = (o.headlines || []).filter((id) => V.Lib.get(id));
    const sil = (o.pool || []).filter((id) => V.Lib.get(id)).sort((a, b) => G.picScore(b) - G.picScore(a))[0];
    const tilt = right ? 2.5 : -2.5;
    if (H > W * 1.2) {
      // вертикаль 9:16: сверху шапка газеты, ниже заголовок во всю ширину, силуэт стоит над зоной подписи.
      // безопасные зоны: верх ~8% (интерфейс), низ ~36% (подпись + панель приложения), справа ~11% (кнопки)
      const vTop = H * 0.1, vBot = H * 0.63, cx = W * 0.47;
      let y = vTop;
      if (o.masthead && V.Lib.get(o.masthead)) {
        const mh = fit(o.masthead, W * 0.6, H * 0.05);
        add(S.scrapLayer(o.masthead, { x: cx, y: H * 0.075, size: mh.size, rot: 0, shadow: false, opacity: 0.92 }), { in: "fade", delay: 0.1, dur: 0.6 });
        y = H * 0.075 + mh.h / 2 + H * 0.025;
      }
      if (!heads.length) { scene.layers = L; return scene; }
      const s0 = V.Lib.get(heads[0]), tall = s0.h > s0.w;
      const h1 = fit(heads[0], W * 0.86, sil ? (tall ? H * 0.3 : H * 0.17) : tall ? H * 0.4 : H * 0.24);
      const hy = y + h1.h / 2;
      add(S.scrapLayer(heads[0], { x: cx, y: hy, size: h1.size, rot: tilt * 0.6 }), { in: "wipe", delay: 0.3, dur: 0.8 });
      add(S.shapeLayer("rect", { x: cx, y: hy + h1.h / 2 + H * 0.014, w: h1.w * 1.04, h: H * 0.008, rot: tilt * 0.6, color: "#d7261e", shadow: false }), { in: "wipe", delay: 0.9, dur: 0.5 });
      y = hy + h1.h / 2 + H * 0.035;
      if (heads[1]) {
        const h2 = fit(heads[1], W * 0.74, sil ? H * 0.1 : H * 0.16);
        add(S.scrapLayer(heads[1], { x: right ? W * 0.52 : W * 0.42, y: y + h2.h / 2, size: h2.size, rot: -tilt * 0.5 }), { in: "slap", delay: 1.9, dur: 0.5 });
        y += h2.h + H * 0.02;
      }
      if (sil) {
        const room = Math.max(H * 0.2, vBot - y);
        const s = fit(sil, W * 0.8, room);
        add(S.scrapLayer(sil, { x: right ? W * 0.55 : W * 0.4, y: vBot - s.h / 2, size: s.size, rot: right ? -1.5 : 1.5 }), { in: "drop", delay: 1.1, dur: 0.9, loop: "float", k: 0.12 });
      }
      scene.layers = L;
      scene.anim = { dur: 6, fps: 12, camera: "zoomIn", camAmt: 0.12, shake: 0, style: "frame" };
      return scene;
    }
    if (sil) {
      // высокий вырез (реклама, колонка) может быть выше, чем строка заголовка
      const s0 = V.Lib.get(heads[0]);
      const h1 = fit(heads[0], W * 0.56, s0.h > s0.w ? UH * 0.62 : UH * 0.34);
      const hx = X(0.34), hy = top + h1.h / 2 + H * 0.02;
      add(S.shapeLayer("rect", { x: hx, y: hy + h1.h / 2 + H * 0.022, w: h1.w * 1.08, h: H * 0.013, rot: tilt, color: "#d7261e", shadow: false }), { in: "wipe", delay: 0.9, dur: 0.5 });
      add(S.scrapLayer(heads[0], { x: hx, y: hy, size: h1.size, rot: tilt }), { in: "wipe", delay: 0.3, dur: 0.8 });
      if (heads[1]) {
        const h2 = fit(heads[1], W * 0.44, UH * 0.2);
        add(S.scrapLayer(heads[1], { x: X(0.3), y: hy + h1.h / 2 + H * 0.07 + h2.h / 2, size: h2.size, rot: -tilt * 0.6 }), { in: "slap", delay: 1.9, dur: 0.5 });
      }
      const s = fit(sil, W * 0.42, UH * 0.98);
      add(S.scrapLayer(sil, { x: X(0.74), y: bottom - s.h / 2 + H * 0.02, size: s.size, rot: right ? -1.5 : 1.5 }), { in: "drop", delay: 1.1, dur: 0.9, loop: "float", k: 0.12 });
    } else {
      // без картинки — типографский кадр: заголовки — герои, крупно и по диагонали
      const h1 = fit(heads[0], W * 0.82, UH * 0.46);
      add(S.shapeLayer("rect", { x: W / 2, y: top + UH * 0.5, w: W * 1.3, h: H * 0.05, rot: tilt * 3, color: "#d7261e", shadow: false }), { in: "wipe", delay: 0.1, dur: 0.6 });
      add(S.scrapLayer(heads[0], { x: W / 2, y: top + UH * 0.3, size: h1.size, rot: tilt }), { in: "wipe", delay: 0.4, dur: 0.9 });
      if (heads[1]) {
        const h2 = fit(heads[1], W * 0.6, UH * 0.3);
        add(S.scrapLayer(heads[1], { x: X(0.6), y: top + UH * 0.78, size: h2.size, rot: -tilt }), { in: "slap", delay: 1.6, dur: 0.5 });
      }
    }
    if (o.masthead && V.Lib.get(o.masthead)) {
      // шапка газеты — справа внизу, как подпись-источник; слева внизу живёт подпись сцены
      const mh = fit(o.masthead, W * 0.22, H * 0.085);
      add(S.scrapLayer(o.masthead, { x: W * 0.975 - mh.w / 2, y: H - H * 0.045 - mh.h / 2, size: mh.size, rot: 0, shadow: false, opacity: 0.9 }), { in: "fade", delay: 0.1, dur: 0.6 });
    }
    scene.layers = L;
    scene.anim = { dur: 6, fps: 12, camera: "zoomIn", camAmt: 0.18, shake: 0, style: "frame" };
    return scene;
  };

  G.frame = (o = {}) => {
    const f = G.FLAVORS[o.look] || G.FLAVORS.dada;
    const r = U.rng(o.seed || Date.now());
    const scene = S.create(o.aspect || "16:9");
    const W = scene.w,
      H = scene.h,
      m = Math.min(W, H);
    const pal =
      G.PALETTES[o.palette] && o.palette !== "auto"
        ? G.PALETTES[o.palette]
        : {};
    const C = Object.assign(
      { ink: "#141210", a: "#d7261e", b: "#141210", paper: "#f3efe4" },
      pal,
    );
    scene.bg = { type: pal.bg || f.bg, seed: r.int(1, 999), color: null };
    scene.fx = Object.assign(
      {
        grain: 0.3,
        halftone: 0,
        xerox: 0,
        sepia: 0,
        contrast: 0,
        vignette: 0.25,
        tint: C.a,
        tintAmt: 0,
      },
      f.fx || {},
    );
    const capZone = o.capZone == null ? 0.22 : o.capZone;
    const top = H * 0.07,
      bottom = H * (1 - capZone) - H * 0.02,
      UH = bottom - top,
      cy = (top + bottom) / 2;
    const layers = [];
    const add = (L) => (layers.push(L), L);
    const ids = [
      ...new Set(
        (o.pool || []).filter(
          (id) => V.Lib.get(id) && V.Lib.get(id).kind !== "word",
        ),
      ),
    ].sort((a, b) => G.picScore(b) - G.picScore(a));
    if (!ids.length) return scene;
    const layout = o.layout || "right";
    const fit = (id, maxW, maxH) => {
      const sc = V.Lib.get(id);
      const k = Math.min(maxW / sc.w, maxH / sc.h);
      return { size: Math.max(sc.w, sc.h) * k, w: sc.w * k, h: sc.h * k };
    };
    // --- герой (или пара героев)
    const heroes =
      layout === "pair" && ids.length > 1 ? [ids[0], ids[1]] : [ids[0]];
    const slots =
      layout === "pair"
        ? [W * 0.3, W * 0.7]
        : [
            layout === "left"
              ? W / 3
              : layout === "right"
                ? (W * 2) / 3
                : W / 2,
          ];
    const maxW =
      layout === "establish"
        ? W * 0.78
        : layout === "center"
          ? W * 0.6
          : layout === "pair"
            ? W * 0.4
            : W * 0.5;
    const maxH = UH * (layout === "pair" ? 0.82 : 0.95);
    const heroBoxes = heroes.map((id, i) => {
      const d = fit(id, maxW, maxH);
      let y = cy;
      if (f.motif === "hill") y = bottom - d.h / 2 - H * 0.01;
      return { id, x: slots[i], y, ...d };
    });
    // --- мотив за героем
    const hb = heroBoxes[0];
    const motifs = [];
    switch (f.motif) {
      case "constr":
        motifs.push(
          S.shapeLayer("circle", {
            x: hb.x + hb.w * 0.25,
            y: hb.y - hb.h * 0.1,
            w: UH * 0.85,
            h: UH * 0.85,
            color: C.a,
          }),
        );
        motifs.push(
          S.shapeLayer("rect", {
            x: W / 2,
            y: cy + UH * 0.1,
            w: Math.hypot(W, H) * 1.1,
            h: m * 0.06,
            rot: -24,
            color: "#141210",
          }),
        );
        break;
      case "spot":
        motifs.push(
          S.shapeLayer("circle", {
            x: hb.x,
            y: hb.y,
            w: UH * 1.15,
            h: UH * 1.15,
            color: "#ffffff",
            opacity: 0.13,
            blend: "screen",
          }),
        );
        break;
      case "blob":
        motifs.push(
          S.shapeLayer("circle", {
            x: hb.x - hb.w * 0.2,
            y: hb.y + hb.h * 0.1,
            w: UH * 0.8,
            h: UH * 0.75,
            color: "#141210",
          }),
        );
        break;
      case "pop":
        motifs.push(
          S.shapeLayer("rect", {
            x: hb.x + m * 0.035,
            y: hb.y + m * 0.035,
            w: hb.w * 1.06,
            h: hb.h * 1.06,
            color: C.a,
          }),
        );
        motifs.push(
          S.shapeLayer("circle", {
            x: hb.x - hb.w * 0.55,
            y: top + UH * 0.15,
            w: m * 0.16,
            h: m * 0.16,
            color: C.b,
          }),
        );
        break;
      case "hill":
        motifs.push(
          S.shapeLayer("circle", {
            x: layout === "left" ? W * 0.8 : W * 0.2,
            y: top + UH * 0.18,
            w: m * 0.18,
            h: m * 0.18,
            color: C.a,
          }),
        );
        motifs.push(
          S.shapeLayer("half", {
            x: W * 0.5,
            y: bottom + H * 0.12,
            w: W * 1.2,
            h: H * 0.24,
            color: "#3b3127",
          }),
        );
        break;
      case "ring":
        motifs.push(
          S.shapeLayer("ring", {
            x: hb.x,
            y: hb.y,
            w: UH * 1.02,
            h: UH * 1.02,
            color: "#ffffff",
            opacity: 0.35,
          }),
        );
        break;
      default:
        break;
    }
    motifs.forEach((L) => {
      L.anim = { in: "fade", loop: "none", delay: 0, dur: 0.6, k: 1 };
      add(L);
    });
    // --- детали: в противоположной трети, в 3–4 раза мельче героя
    const accIds = ids
      .filter((id) => !heroes.includes(id))
      .slice(0, layout === "establish" ? 2 : 3);
    const accSide =
      layout === "left"
        ? [0.64, 0.9]
        : layout === "right"
          ? [0.1, 0.36]
          : layout === "pair"
            ? [0.42, 0.58]
            : [0.12, 0.88];
    const accents = accIds.map((id, i) => {
      const d = fit(id, UH * 0.42, UH * 0.34);
      let x, y;
      if (layout === "center" || layout === "establish") {
        x = i % 2 ? W * accSide[1] - d.w * 0.2 : W * accSide[0] + d.w * 0.2;
        y = i < 2 ? bottom - d.h / 2 : top + d.h / 2;
      } else {
        x =
          W *
            U.lerp(
              accSide[0],
              accSide[1],
              accIds.length > 1 ? i / (accIds.length - 1) : 0.5,
            ) +
          r.range(-W * 0.02, W * 0.02);
        y = top + UH * (0.22 + (i % 2) * 0.5) + r.range(-UH * 0.05, UH * 0.05);
      }
      return { id, x, y, ...d };
    });
    // --- слои героя
    heroBoxes.forEach((b, i) => {
      if (f.motif === "strips") {
        const n = 5,
          sc = V.Lib.get(b.id);
        for (let s = 0; s < n; s++) {
          const crop = { x: s / n, y: 0, w: 1 / n, h: 1 };
          const L = add(
            S.scrapLayer(b.id, {
              x: b.x - b.w / 2 + (b.w / n) * (s + 0.5) + (s - 2) * m * 0.006,
              y: b.y + (s % 2 ? 1 : -1) * m * 0.01,
              size: Math.max(sc.w / n, sc.h) * (b.w / sc.w),
              crop,
              shadow: true,
              filter: f.filter,
            }),
          );
          L.anim = {
            in: "wipe",
            loop: "none",
            delay: 0.2 + s * 0.12,
            dur: 0.5,
            k: 1,
          };
        }
        return;
      }
      const L = add(
        S.scrapLayer(b.id, {
          x: b.x,
          y: b.y,
          size: b.size,
          rot: f.rot ? r.range(-f.rot / 4, f.rot / 4) : 0,
          filter: f.filter,
        }),
      );
      L.anim = {
        in: f.heroIn,
        loop: f.heroLoop,
        delay: 0.2 + i * 0.4,
        dur: 0.9,
        k: f.k || 0.5,
      };
      if (f.motif === "tape" || f.motif === "photo") {
        const corners =
          f.motif === "photo"
            ? [
                [-1, -1],
                [1, -1],
                [-1, 1],
                [1, 1],
              ]
            : [[0, -1]];
        corners.forEach(([sx, sy]) => {
          const T = add(
            S.tapeLayer({
              x: b.x + (sx * b.w) / 2.2,
              y: b.y + (sy * b.h) / 2.1,
              w: m * 0.11,
              h: m * 0.035,
              rot: sx * sy * 35 + r.range(-8, 8),
            }),
          );
          T.anim = { in: "fade", loop: "none", delay: 1.1, dur: 0.3, k: 1 };
        });
      }
    });
    accents.forEach((a, i) => {
      const L = add(
        S.scrapLayer(a.id, {
          x: a.x,
          y: a.y,
          size: a.size,
          rot: r.range(-f.rot, f.rot),
          filter: f.filter,
        }),
      );
      L.anim = {
        in: f.heroIn === "fade" ? "fade" : "slap",
        loop: "none",
        delay: 1.0 + i * 0.35,
        dur: 0.6,
        k: 1,
      };
    });
    // --- настоящее газетное слово: подпись к герою
    const word = (o.words || []).find((id) => V.Lib.get(id));
    if (word) {
      const sc = V.Lib.get(word);
      const hgt = H * 0.085,
        k = hgt / sc.h;
      const L = add(
        S.scrapLayer(word, {
          x: U.clamp(hb.x + hb.w * 0.18, W * 0.12, W * 0.88),
          y: Math.max(top + hgt / 2, hb.y - hb.h / 2 + hgt * 0.3),
          size: Math.max(sc.w, sc.h) * k,
          rot: r.range(-4, 4),
          filter: f.filter,
        }),
      );
      L.anim = { in: "pop", loop: "none", delay: 1.9, dur: 0.5, k: 1 };
    }
    // --- лозунг (1–4 слова) — в противоположной трети, сверху
    const slogan = String(o.phrase || "").trim();
    if (slogan && slogan.split(/\s+/).length <= 4) {
      const sx =
        layout === "left" ? W * 0.76 : layout === "right" ? W * 0.24 : W / 2;
      const sy =
        layout === "center" || layout === "establish"
          ? top + m * 0.05
          : top + m * 0.07;
      const T = add(
        S.textLayer(slogan, {
          style: f.slogan,
          x: sx,
          y: sy,
          fontSize: m * 0.07,
          maxW: W * 0.34,
          rot: f.rot ? r.range(-3, 3) : 0,
          color: f.slogan === "headline" ? "#f4efe3" : "#141210",
          bg: f.slogan === "headline" ? C.a : null,
        }),
      );
      T.anim = {
        in: f.slogan === "ransom" ? "type" : "pop",
        loop: "none",
        delay: 2.3,
        dur: Math.max(0.6, slogan.length * 0.06),
        k: 1,
      };
    }
    scene.layers = layers;
    scene.anim = {
      dur: 6,
      fps: f.fps,
      camera: "zoomIn",
      camAmt: 0.22,
      shake: o.look === "newsreel" ? 0.08 : 0,
      style: "frame",
    };
    return scene;
  };

  /** Настроение сцены истории → стиль коллажа и анимации */
  G.MOOD = {
    calm: { styles: ["grid", "surreal", "theatre"], anim: "float" },
    tense: { styles: ["constr", "strips", "zine"], anim: "stopmotion" },
    chaos: { styles: ["dada", "zine", "strips"], anim: "chaos" },
    joy: { styles: ["theatre", "poster", "dada"], anim: "theatre" },
    mystery: { styles: ["surreal", "ransom", "grid"], anim: "kenburns" },
    sad: { styles: ["surreal", "grid"], anim: "float" },
  };
})(window.V);
