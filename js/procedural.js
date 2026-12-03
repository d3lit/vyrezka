/* Типография: бумага, зерно, рваные края, буквы-анонимки и газетные полосы, нарисованные с нуля */
(function (V) {
  "use strict";
  const U = V.U;
  const P = (V.Proc = {});

  P.FONTS = {
    serif: '"Old Standard TT","PT Serif",Georgia,"Times New Roman",serif',
    didone: '"Playfair Display","PT Serif",Georgia,serif',
    slab: '"Kelly Slab","Rockwell","PT Serif",serif',
    grotesk: '"Oswald","Arial Narrow","Helvetica Neue",Arial,sans-serif',
    heavy: '"Rubik Mono One","Russo One","Arial Black",Impact,sans-serif',
    constr: '"Stalinist One","Rubik Mono One","Arial Black",Impact,sans-serif',
    russo: '"Russo One","Arial Black",sans-serif',
    display: '"Ruslan Display","Old Standard TT",Georgia,serif',
    mono: '"PT Mono","Courier New",Courier,monospace',
    hand: '"Caveat","Comic Sans MS","Marker Felt",cursive',
  };
  P.RANSOM_FONTS = [
    "serif",
    "didone",
    "slab",
    "grotesk",
    "heavy",
    "russo",
    "display",
    "mono",
    "constr",
  ];

  /** Подождать, пока шрифты (если сеть есть) подгрузятся, чтобы холст не рисовал запасными */
  P.fontsReady = (async () => {
    try {
      if (!document.fonts) return;
      const fams = [
        "Old Standard TT",
        "Playfair Display",
        "Kelly Slab",
        "Oswald",
        "Rubik Mono One",
        "Stalinist One",
        "Russo One",
        "Ruslan Display",
        "PT Mono",
        "Caveat",
        "PT Serif",
      ];
      await Promise.race([
        Promise.all(
          fams.map((f) =>
            Promise.all([
              document.fonts.load(`40px "${f}"`, "АЯѣ Az"),
              document.fonts.load(`700 40px "${f}"`, "АЯѣ Az"),
            ]).catch(() => null),
          ),
        ),
        U.sleep(4000),
      ]);
    } catch (e) {
      /* без шрифтов тоже работаем */
    }
  })();

  /* ---------- зерно и растр ---------- */
  const cache = new Map();
  const memo = (key, fn) => {
    if (cache.has(key)) return cache.get(key);
    const v = fn();
    cache.set(key, v);
    if (cache.size > 60) cache.delete(cache.keys().next().value);
    return v;
  };
  P.noiseTile = (size = 256, seed = 1) =>
    memo("noise" + size + ":" + seed, () => {
      const c = U.canvas(size, size),
        x = c.getContext("2d");
      const id = x.createImageData(size, size),
        r = U.rng(seed);
      for (let i = 0; i < id.data.length; i += 4) {
        const v = 128 + (r() - 0.5) * 255;
        id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
        id.data[i + 3] = 255;
      }
      x.putImageData(id, 0, 0);
      return c;
    });
  P.halftoneTile = (cell = 6) =>
    memo("ht" + cell, () => {
      const c = U.canvas(cell, cell),
        x = c.getContext("2d");
      x.fillStyle = "#fff";
      x.fillRect(0, 0, cell, cell);
      x.fillStyle = "#000";
      x.beginPath();
      x.arc(cell / 2, cell / 2, cell * 0.28, 0, Math.PI * 2);
      x.fill();
      return c;
    });

  /* ---------- бумага ---------- */
  P.PAPERS = {
    newsprint: {
      base: "#ebe4d3",
      fiber: "rgba(120,100,60,.10)",
      spots: "rgba(150,120,60,.06)",
      label: "Газетная",
    },
    white: {
      base: "#f6f4ef",
      fiber: "rgba(0,0,0,.05)",
      spots: "rgba(0,0,0,.02)",
      label: "Белая",
    },
    kraft: {
      base: "#b9905f",
      fiber: "rgba(70,40,10,.18)",
      spots: "rgba(60,30,0,.08)",
      label: "Крафт",
    },
    black: {
      base: "#161513",
      fiber: "rgba(255,255,255,.05)",
      spots: "rgba(255,255,255,.03)",
      label: "Чёрная",
    },
    grid: {
      base: "#eef0ea",
      fiber: "rgba(0,0,0,.04)",
      spots: "rgba(0,0,0,.02)",
      grid: "rgba(40,110,150,.28)",
      label: "В клетку",
    },
    blueprint: {
      base: "#1d4f8a",
      fiber: "rgba(255,255,255,.06)",
      spots: "rgba(255,255,255,.03)",
      grid: "rgba(255,255,255,.18)",
      label: "Синька",
    },
    red: {
      base: "#c8281e",
      fiber: "rgba(0,0,0,.08)",
      spots: "rgba(0,0,0,.05)",
      label: "Красная",
    },
    cardboard: {
      base: "#a88257",
      fiber: "rgba(50,30,10,.2)",
      spots: "rgba(40,20,0,.1)",
      stripes: true,
      label: "Картон",
    },
  };
  P.paper = (w, h, type = "newsprint", seed = 7, color) =>
    memo(["paper", w, h, type, seed, color].join(":"), () => {
      const spec = P.PAPERS[type] || P.PAPERS.newsprint;
      const c = U.canvas(w, h),
        x = c.getContext("2d"),
        r = U.rng(seed);
      x.fillStyle = color || spec.base;
      x.fillRect(0, 0, w, h);
      // пятна и неравномерность
      for (let i = 0; i < 18; i++) {
        const gx = r() * w,
          gy = r() * h,
          rad = r.range(0.1, 0.45) * Math.max(w, h);
        const g = x.createRadialGradient(gx, gy, 0, gx, gy, rad);
        g.addColorStop(0, spec.spots);
        g.addColorStop(1, "rgba(0,0,0,0)");
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
      }
      if (spec.stripes) {
        x.fillStyle = "rgba(60,35,10,.06)";
        for (let yy = 0; yy < h; yy += 14) x.fillRect(0, yy, w, 5);
      }
      if (spec.grid) {
        x.strokeStyle = spec.grid;
        x.lineWidth = 1;
        const step = Math.round(Math.min(w, h) / 28);
        x.beginPath();
        for (let gx = 0.5; gx < w; gx += step) {
          x.moveTo(gx, 0);
          x.lineTo(gx, h);
        }
        for (let gy = 0.5; gy < h; gy += step) {
          x.moveTo(0, gy);
          x.lineTo(w, gy);
        }
        x.stroke();
      }
      // волокна
      x.strokeStyle = spec.fiber;
      x.lineWidth = 0.7;
      const n = Math.round((w * h) / 2600);
      for (let i = 0; i < n; i++) {
        const fx = r() * w,
          fy = r() * h,
          a = r() * Math.PI * 2,
          l = r.range(3, 16);
        x.beginPath();
        x.moveTo(fx, fy);
        x.quadraticCurveTo(
          fx + Math.cos(a + 0.6) * l * 0.5,
          fy + Math.sin(a + 0.6) * l * 0.5,
          fx + Math.cos(a) * l,
          fy + Math.sin(a) * l,
        );
        x.stroke();
      }
      // зерно
      x.globalAlpha = type === "black" || type === "blueprint" ? 0.05 : 0.07;
      x.globalCompositeOperation = "overlay";
      x.fillStyle = x.createPattern(P.noiseTile(256, seed), "repeat");
      x.fillRect(0, 0, w, h);
      return c;
    });

  /* ---------- рваные, зубчатые и ровные края ---------- */
  /** Разбить контур на мелкие отрезки и сместить по нормали — получится рваный край. */
  P.roughen = (pts, rng, { amp = 6, step = 7, mode = "torn" } = {}) => {
    const out = [];
    const n = pts.length;
    // центр, чтобы понимать, где «наружу»
    let cx = 0,
      cy = 0;
    for (const p of pts) {
      cx += p[0];
      cy += p[1];
    }
    cx /= n;
    cy /= n;
    let walk = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[i],
        b = pts[(i + 1) % n];
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = Math.hypot(dx, dy) || 1;
      let nx = -dy / len,
        ny = dx / len;
      const mx = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2;
      if ((mx - cx) * nx + (my - cy) * ny < 0) {
        nx = -nx;
        ny = -ny;
      }
      const segs = Math.max(1, Math.round(len / step));
      for (let s = 0; s < segs; s++) {
        const t = s / segs;
        let d;
        if (mode === "pinking") d = (s % 2 ? 1 : -1) * amp * 0.6;
        else if (mode === "clean") d = 0;
        else {
          walk = walk * 0.62 + (rng() - 0.5) * amp * 1.1;
          d = walk + (rng() - 0.5) * amp * 0.5;
        }
        out.push([a[0] + dx * t + nx * d, a[1] + dy * t + ny * d]);
      }
    }
    return out;
  };
  P.pathPts = (ctx, pts) => {
    ctx.beginPath();
    pts.forEach((p, i) =>
      i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]),
    );
    ctx.closePath();
  };
  P.inflate = (pts, d) => {
    let cx = 0,
      cy = 0;
    for (const p of pts) {
      cx += p[0];
      cy += p[1];
    }
    cx /= pts.length;
    cy /= pts.length;
    return pts.map(([px, py]) => {
      const dx = px - cx,
        dy = py - cy,
        l = Math.hypot(dx, dy) || 1;
      return [px + (dx / l) * d, py + (dy / l) * d];
    });
  };

  /* ---------- обработка картинки ---------- */
  P.process = (canvas, mode) => {
    if (!mode || mode === "none") return canvas;
    const x = canvas.getContext("2d");
    const w = canvas.width,
      h = canvas.height;
    const id = x.getImageData(0, 0, w, h),
      d = id.data;
    if (mode === "halftone") {
      const src = new Uint8ClampedArray(d);
      const cell = Math.max(4, Math.round(Math.min(w, h) / 90));
      x.fillStyle = "#efe9dc";
      x.fillRect(0, 0, w, h);
      x.fillStyle = "#141210";
      const ang = 0.26,
        ca = Math.cos(ang),
        sa = Math.sin(ang);
      const diag = Math.hypot(w, h);
      for (let gy = -diag; gy < diag; gy += cell) {
        for (let gx = -diag; gx < diag; gx += cell) {
          const px = gx * ca - gy * sa + w / 2,
            py = gx * sa + gy * ca + h / 2;
          if (px < 0 || py < 0 || px >= w || py >= h) continue;
          const o = ((py | 0) * w + (px | 0)) * 4;
          if (src[o + 3] < 20) continue;
          const lum =
            (src[o] * 0.3 + src[o + 1] * 0.59 + src[o + 2] * 0.11) / 255;
          const rad = (1 - lum) * cell * 0.62;
          if (rad < 0.4) continue;
          x.beginPath();
          x.arc(px, py, rad, 0, Math.PI * 2);
          x.fill();
        }
      }
      return canvas;
    }
    for (let i = 0; i < d.length; i += 4) {
      let r = d[i],
        g = d[i + 1],
        b = d[i + 2];
      const l = r * 0.3 + g * 0.59 + b * 0.11;
      if (mode === "bw") r = g = b = l;
      else if (mode === "sepia") {
        r = l * 1.07 + 20;
        g = l * 0.92 + 8;
        b = l * 0.72;
      } else if (mode === "xerox") {
        const v =
          l < 118 + (Math.random() - 0.5) * 50
            ? 18 + Math.random() * 20
            : 236 + Math.random() * 14;
        r = g = b = v;
      } else if (mode === "blue") {
        r = l * 0.25;
        g = l * 0.45 + 20;
        b = l * 0.8 + 50;
      } else if (mode === "red") {
        r = l * 0.9 + 40;
        g = l * 0.35;
        b = l * 0.3;
      }
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
    }
    x.putImageData(id, 0, 0);
    return canvas;
  };

  /* ---------- буквы-анонимки и надписи ---------- */
  const BGS = [
    ["#f3efe4", "#141210"],
    ["#141210", "#f3efe4"],
    ["#e8dcbc", "#1b1712"],
    ["#d7261e", "#fff"],
    ["#f7d548", "#141210"],
    ["#ffffff", "#c41a12"],
    ["#203f8f", "#fff"],
    ["#efe6d0", "#3a2b1a"],
    ["#c9c2b0", "#111"],
  ];
  /** Анонимка: каждая буква из «разных газет». Возвращает холст и коробки букв (для печатной анимации). */
  P.ransom = (
    text,
    { size = 64, seed = 1, maxW = 900, palette = BGS } = {},
  ) => {
    const r = U.rng(seed);
    const meas = U.canvas(8, 8).getContext("2d");
    const glyphs = [];
    const lines = [[]];
    let lineW = 0;
    const words = String(text).split(/(\s+)/);
    for (const wd of words) {
      if (!wd) continue;
      if (/^\s+$/.test(wd)) {
        if (wd.includes("\n")) {
          lines.push([]);
          lineW = 0;
        } else if (lines[lines.length - 1].length) {
          lines[lines.length - 1].push({ space: true, w: size * 0.35 });
          lineW += size * 0.35;
        }
        continue;
      }
      const wordGl = [];
      let ww = 0;
      for (const ch of wd) {
        const fam = P.FONTS[r.pick(P.RANSOM_FONTS)];
        const sz = size * r.range(0.78, 1.18);
        const up = r.chance(0.7) ? ch.toUpperCase() : ch.toLowerCase();
        const weight = r.chance(0.4) ? "700" : "400";
        const font = `${r.chance(0.2) ? "italic " : ""}${weight} ${Math.round(sz)}px ${fam}`;
        meas.font = font;
        const tw = Math.max(sz * 0.35, meas.measureText(up).width);
        const pad = sz * r.range(0.08, 0.2);
        const [bg, fg] = r.pick(palette);
        const g = {
          ch: up,
          font,
          w: tw + pad * 2,
          h: sz * 1.22 + pad,
          sz,
          pad,
          bg,
          fg,
          rot: r.range(-0.12, 0.12),
          dy: r.range(-0.08, 0.08) * sz,
        };
        wordGl.push(g);
        ww += g.w + size * 0.04;
      }
      if (lineW + ww > maxW && lines[lines.length - 1].length) {
        lines.push([]);
        lineW = 0;
      }
      lines[lines.length - 1].push(...wordGl);
      lineW += ww;
    }
    const lineH = size * 1.55;
    const widths = lines.map((l) =>
      l.reduce((a, g) => a + g.w + (g.space ? 0 : size * 0.04), 0),
    );
    const W = Math.ceil(Math.max(size, ...widths) + size * 0.5);
    const H = Math.ceil(lines.length * lineH + size * 0.3);
    const c = U.canvas(W, H),
      x = c.getContext("2d");
    const boxes = [];
    lines.forEach((l, li) => {
      let cx = (W - widths[li]) / 2;
      const cy = li * lineH + lineH / 2 + size * 0.1;
      for (const g of l) {
        if (g.space) {
          cx += g.w;
          continue;
        }
        x.save();
        x.translate(cx + g.w / 2, cy + g.dy);
        x.rotate(g.rot);
        x.shadowColor = "rgba(0,0,0,.25)";
        x.shadowBlur = 3;
        x.shadowOffsetY = 1.5;
        x.fillStyle = g.bg;
        const jag = (k) => (r() - 0.5) * k;
        x.beginPath();
        x.moveTo(-g.w / 2 + jag(3), -g.h / 2 + jag(3));
        x.lineTo(g.w / 2 + jag(3), -g.h / 2 + jag(3));
        x.lineTo(g.w / 2 + jag(3), g.h / 2 + jag(3));
        x.lineTo(-g.w / 2 + jag(3), g.h / 2 + jag(3));
        x.closePath();
        x.fill();
        x.shadowColor = "transparent";
        x.fillStyle = g.fg;
        x.font = g.font;
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText(g.ch, 0, g.sz * 0.04);
        x.restore();
        boxes.push({ x: cx, y: cy - lineH / 2, w: g.w, h: lineH });
        cx += g.w + size * 0.04;
      }
    });
    return { canvas: c, boxes };
  };

  /** Надписи других стилей: headline (полоса), label (машинка на бумажке), stencil, hand, poster */
  /** Комиксные надписи: облачко реплики, взрыв «БАМ!», жёлтая плашка рассказчика */
  P.comic = (
    text,
    {
      style = "bubble",
      size = 56,
      color = "#141210",
      bg = null,
      seed = 1,
      maxW = 700,
    } = {},
  ) => {
    const r = U.rng(seed);
    const fam = style === "burst" ? P.FONTS.heavy : P.FONTS.russo;
    const sz =
      style === "caption"
        ? size * 0.5
        : style === "burst"
          ? size * 0.95
          : size * 0.6;
    const t = String(text).toUpperCase();
    const meas = U.canvas(8, 8).getContext("2d");
    meas.font = `400 ${Math.round(sz)}px ${fam}`;
    const lines = [];
    let cur = "";
    for (const w of t.split(/\s+/)) {
      const test = cur ? cur + " " + w : w;
      if (
        meas.measureText(test).width > maxW * (style === "burst" ? 0.6 : 1) &&
        cur
      ) {
        lines.push(cur);
        cur = w;
      } else cur = test;
    }
    lines.push(cur);
    const lh = sz * 1.16;
    const tw = Math.max(...lines.map((l) => meas.measureText(l).width), sz);
    const th = lines.length * lh;
    let W, H, cx, cy;
    if (style === "caption") {
      W = tw + sz * 1.2;
      H = th + sz * 0.9;
      cx = W / 2;
      cy = H / 2;
    } else if (style === "bubble") {
      const rx = (tw / 2) * 1.22 + sz * 0.7,
        ry = (th / 2) * 1.3 + sz * 0.65;
      W = rx * 2 + sz * 0.4;
      H = ry * 2 + sz * 1.6;
      cx = W / 2;
      cy = ry + sz * 0.2;
    } else {
      const R = Math.max(tw * 0.62, th * 0.9) + sz * 0.9;
      W = H = R * 2 + sz * 0.4;
      cx = W / 2;
      cy = H / 2;
    }
    const c = U.canvas(W, H),
      x = c.getContext("2d");
    const lw = Math.max(2, sz * 0.09);
    x.lineJoin = "round";
    x.strokeStyle = "#141210";
    x.lineWidth = lw;
    if (style === "caption") {
      x.fillStyle = bg || "#f7d548";
      x.fillRect(lw / 2, lw / 2, W - lw, H - lw);
      x.strokeRect(lw / 2, lw / 2, W - lw, H - lw);
    } else if (style === "bubble") {
      const rx = (W - sz * 0.4) / 2,
        ry = cy - sz * 0.2;
      const path = () => {
        x.beginPath();
        x.ellipse(cx, cy, rx - lw, ry - lw, 0, 0, Math.PI * 2);
        x.moveTo(cx - rx * 0.32, cy + ry * 0.7);
        x.lineTo(cx - rx * 0.6, H - lw * 1.5);
        x.lineTo(cx - rx * 0.05, cy + ry * 0.86);
      };
      path();
      x.stroke();
      x.fillStyle = bg || "#ffffff";
      path();
      x.fill();
    } else {
      const R = W / 2 - sz * 0.2,
        n = 16;
      const star = (k) => {
        x.beginPath();
        for (let i = 0; i < n * 2; i++) {
          const a = (i / (n * 2)) * Math.PI * 2 + 0.1,
            rr = (i % 2 ? R * 0.68 : R * r.range(0.88, 1)) * k;
          x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        }
        x.closePath();
      };
      star(1);
      x.fillStyle = bg || "#d7261e";
      x.fill();
      x.stroke();
      star(0.8);
      x.fillStyle = "#f7d548";
      x.fill();
    }
    x.font = `400 ${Math.round(sz)}px ${fam}`;
    x.textBaseline = "middle";
    x.fillStyle = color;
    const boxes = [];
    lines.forEach((l, i) => {
      const ww = meas.measureText(l).width;
      const sx = style === "caption" ? sz * 0.6 : cx - ww / 2;
      const yy = cy - th / 2 + lh * i + lh / 2;
      if (style === "burst") {
        x.lineWidth = sz * 0.14;
        x.strokeStyle = "#fff";
        x.strokeText(l, sx, yy);
      }
      x.fillText(l, sx, yy);
      let px = sx;
      for (const ch of l) {
        const cw = meas.measureText(ch).width;
        boxes.push({ x: px, y: yy - lh / 2, w: cw, h: lh });
        px += cw;
      }
    });
    return { canvas: c, boxes };
  };

  P.textBlock = (
    text,
    {
      style = "headline",
      size = 56,
      color = "#141210",
      bg = null,
      seed = 1,
      maxW = 1000,
      font,
    } = {},
  ) => {
    if (style === "ransom") return P.ransom(text, { size, seed, maxW });
    if (style === "bubble" || style === "burst" || style === "caption")
      return P.comic(text, { style, size, color, bg, seed, maxW });
    const r = U.rng(seed);
    const fam = font
      ? P.FONTS[font] || font
      : {
          headline: P.FONTS.heavy,
          label: P.FONTS.mono,
          stencil: P.FONTS.russo,
          hand: P.FONTS.hand,
          poster: P.FONTS.constr,
          serif: P.FONTS.serif,
        }[style] || P.FONTS.grotesk;
    const weight = style === "label" || style === "hand" ? "400" : "700";
    const sz =
      style === "label" ? size * 0.55 : style === "hand" ? size * 1.1 : size;
    const meas = U.canvas(8, 8).getContext("2d");
    meas.font = `${weight} ${Math.round(sz)}px ${fam}`;
    const upper =
      style === "headline" || style === "stencil" || style === "poster";
    const t = upper ? String(text).toUpperCase() : String(text);
    // перенос строк
    const lines = [];
    for (const para of t.split("\n")) {
      let cur = "";
      for (const w of para.split(/\s+/)) {
        const test = cur ? cur + " " + w : w;
        if (meas.measureText(test).width > maxW && cur) {
          lines.push(cur);
          cur = w;
        } else cur = test;
      }
      lines.push(cur);
    }
    const padX = style === "headline" ? sz * 0.45 : sz * 0.4,
      padY = sz * 0.28;
    const lh = sz * (style === "hand" ? 1.05 : 1.12);
    const tw = Math.max(...lines.map((l) => meas.measureText(l).width), sz);
    const W = Math.ceil(tw + padX * 2),
      H = Math.ceil(lines.length * lh + padY * 2);
    const c = U.canvas(W, H),
      x = c.getContext("2d");
    const boxes = [];
    const bgc =
      bg ||
      {
        headline: "#141210",
        label: "#f1ead6",
        stencil: null,
        hand: null,
        poster: null,
        serif: null,
      }[style];
    const fg = style === "headline" && !bg ? "#f4efe3" : color;
    if (bgc) {
      x.fillStyle = bgc;
      const pts = P.roughen(
        [
          [2, 2],
          [W - 2, 2],
          [W - 2, H - 2],
          [2, H - 2],
        ],
        r,
        { amp: style === "label" ? 2.5 : 1.5, step: 6 },
      );
      P.pathPts(x, pts);
      x.fill();
      if (style === "label") {
        x.strokeStyle = "rgba(0,0,0,.08)";
        for (let yy = padY + lh * 0.9; yy < H; yy += lh) {
          x.beginPath();
          x.moveTo(6, yy);
          x.lineTo(W - 6, yy);
          x.stroke();
        }
      }
    }
    x.font = `${weight} ${Math.round(sz)}px ${fam}`;
    x.textBaseline = "middle";
    x.fillStyle = fg;
    lines.forEach((l, i) => {
      const yy = padY + lh * i + lh / 2;
      if (style === "label") {
        // машинка: буквы с разной яркостью и прыгающей строкой
        let cx = padX;
        for (const ch of l) {
          x.globalAlpha = r.range(0.72, 1);
          x.fillText(ch, cx, yy + r.range(-1, 1));
          const cw = x.measureText(ch).width;
          boxes.push({ x: cx, y: yy - lh / 2, w: cw, h: lh });
          cx += cw;
        }
        x.globalAlpha = 1;
      } else {
        const lw = x.measureText(l).width;
        const sx = style === "headline" ? padX : (W - lw) / 2;
        x.fillText(l, sx, yy);
        let cx = sx;
        for (const ch of l) {
          const cw = x.measureText(ch).width;
          boxes.push({ x: cx, y: yy - lh / 2, w: cw, h: lh });
          cx += cw;
        }
      }
    });
    if (style === "stencil") {
      // перемычки трафарета
      x.globalCompositeOperation = "destination-out";
      for (let i = 0; i < lines.length; i++) {
        const yy = padY + lh * i + lh * 0.5;
        x.fillRect(0, yy - sz * 0.03, W, sz * 0.06);
      }
      x.globalCompositeOperation = "source-over";
    }
    return { canvas: c, boxes };
  };

  /** Полоска скотча */
  P.tape = (w, h, seed = 1, tint = "rgba(236,226,190,.62)") =>
    memo(["tape", w | 0, h | 0, seed, tint].join(":"), () => {
      const r = U.rng(seed);
      const c = U.canvas(w, h),
        x = c.getContext("2d");
      const pts = [];
      const teeth = Math.max(3, Math.round(h / 5));
      for (let i = 0; i <= teeth; i++)
        pts.push([r.range(0, 5), (h * i) / teeth]);
      for (let i = teeth; i >= 0; i--)
        pts.push([w - r.range(0, 5), (h * i) / teeth]);
      P.pathPts(x, pts);
      x.fillStyle = tint;
      x.fill();
      x.globalAlpha = 0.25;
      x.fillStyle = "#fff";
      x.fillRect(0, h * 0.15, w, h * 0.12);
      return c;
    });

  /* ---------- корпус для «Типографии» и историй ---------- */
  P.CORPUS = {
    ru: {
      mast: [
        "ВЕЧЕРНІЙ ВѢСТНИКЪ",
        "ГОЛОСЪ ГОРОДА",
        "ТЕЛЕГРАФЪ",
        "РАБОЧАЯ ИСКРА",
        "УТРО РОССІИ",
        "ЗВЕЗДА ЭКРАНА",
        "ТЕХНИКА И ЖИЗНЬ",
        "КУРЬЕРЪ",
        "НОВЫЙ ЗРИТЕЛЬ",
        "СИГНАЛ",
      ],
      heads: [
        "ДИРИЖАБЛЬ НАД ГОРОДОМ",
        "ТАИНСТВЕННОЕ ИСЧЕЗНОВЕНИЕ ПРОФЕССОРА",
        "НОВЫЙ РЕКОРД СКОРОСТИ",
        "ЛУНА ХРАНИТ ТАЙНУ",
        "ВЫСТАВКА ЧУДЕС ТЕХНИКИ",
        "ПОЭТ ПРОПАЛ В ТУМАНЕ",
        "ЭЛЕКТРИЧЕСТВО В КАЖДЫЙ ДОМ",
        "СКАНДАЛ В ОПЕРНОМ ТЕАТРЕ",
        "КИТ ЗАПЛЫЛ В ГАВАНЬ",
        "ПОЛЁТ НА ВОЗДУШНОМ ШАРЕ",
        "ГОРОД ЖДЁТ КОМЕТУ",
        "РАДИО ПРИНЯЛО СТРАННЫЙ СИГНАЛ",
        "ТРАМВАЙ СОШЁЛ С УМА",
        "НАЙДЕН КЛАД У СТАРОЙ МЕЛЬНИЦЫ",
        "ВЕЛИКИЙ ШАХМАТНЫЙ ТУРНИР",
        "АВТОМОБИЛЬ ОБОГНАЛ ПОЕЗД",
        "ЦИРК ПРИЕХАЛ!",
        "ЗАГАДКА ЗАПЕРТОЙ КОМНАТЫ",
        "ЛЕДОКОЛ ПРОБИЛСЯ К ПОЛЮСУ",
        "ЧАСЫ НА БАШНЕ ОСТАНОВИЛИСЬ",
        "ГРОЗА СОРВАЛА ЯРМАРКУ",
        "МОДА СЕЗОНА: ШЛЯПЫ И ПЕРЬЯ",
        "В ЗООПАРКЕ РОДИЛСЯ СЛОН",
        "КТО УКРАЛ ЛУННЫЙ КАМЕНЬ?",
      ],
      body: [
        "Вчера вечером над крышами показался серебристый корабль, и жители высыпали на улицы.",
        "Очевидцы утверждают, что слышали музыку, доносившуюся прямо с облаков.",
        "Профессор оставил записку из трёх слов и запертый на ключ саквояж.",
        "Городской совет обещал разобраться в происшествии до конца недели.",
        "Публика аплодировала стоя, а кассир так и не нашёл выручку.",
        "Наш корреспондент провёл ночь на крыше обсерватории и видел всё своими глазами.",
        "По сведениям телеграфа, экспедиция достигла цели раньше намеченного срока.",
        "В редакцию доставили письмо без подписи, склеенное из газетных букв.",
        "Пароход прибыл с опозданием на сутки, но с весьма странным грузом.",
        "Специалисты не могут объяснить, откуда в парке взялись следы гигантской птицы.",
        "Говорят, изобретатель собирается лететь на Луну к Рождеству.",
        "Полиция просит сообщать о любых подозрительных зонтиках.",
        "Вечером состоится лекция о пользе электричества и вреде суеверий.",
        "Сыщик заметил на подоконнике пепел заморской сигары.",
      ],
      ads: [
        "ЛУЧШІЙ ЧАЙ — ТОЛЬКО У НАСЪ",
        "ПАТЕФОНЫ В РАССРОЧКУ",
        "ПОРОШОКЪ ОТЪ ГРУСТИ",
        "ВЕЛОСИПЕДЫ «МОЛНІЯ»",
        "КАКАО «ЗАРЯ»",
        "ФОТОГРАФІЯ БОРОДИНА",
        "ПАПИРОСЫ «КОМЕТА»",
        "ПИШУЩІЯ МАШИНЫ",
      ],
    },
    en: {
      mast: [
        "THE DAILY CLARION",
        "EVENING HERALD",
        "THE MORNING STAR",
        "WEEKLY WONDER",
        "CITY TELEGRAPH",
        "THE PICTURE POST",
        "MODERN MECHANIX",
        "THE GAZETTE",
      ],
      heads: [
        "AIRSHIP SEEN OVER THE CITY",
        "PROFESSOR VANISHES WITHOUT TRACE",
        "NEW SPEED RECORD SET",
        "THE MOON KEEPS ITS SECRET",
        "MARVELS OF SCIENCE ON DISPLAY",
        "POET LOST IN THE FOG",
        "ELECTRIC LIGHT FOR EVERY HOME",
        "SCANDAL AT THE OPERA",
        "WHALE SWIMS INTO HARBOR",
        "BALLOON FLIGHT ACROSS THE SEA",
        "TOWN AWAITS THE COMET",
        "RADIO PICKS UP STRANGE SIGNAL",
        "GREAT CHESS TOURNAMENT",
        "MOTOR CAR BEATS THE EXPRESS",
        "THE CIRCUS IS IN TOWN!",
        "MYSTERY OF THE LOCKED ROOM",
      ],
      body: [
        "Late last evening a silver vessel appeared above the rooftops and crowds filled the streets.",
        "Witnesses declare they heard music drifting down from the clouds.",
        "The professor left a note of three words and a locked leather bag.",
        "The council promises a full inquiry before the end of the week.",
        "Our correspondent spent the night on the observatory roof and saw it all.",
        "A letter without signature, pasted together from newspaper type, reached this office.",
        "The steamer arrived a day late, carrying a most peculiar cargo.",
        "Experts cannot explain the giant footprints found in the park.",
      ],
      ads: [
        "FINEST TEA IN TOWN",
        "GRAMOPHONES ON EASY TERMS",
        "TONIC FOR LOW SPIRITS",
        "LIGHTNING BICYCLES",
        "COMET CIGARETTES",
        "TYPEWRITERS FOR SALE",
      ],
    },
  };

  /** Картинка-иллюстрация в растре: силуэты города, луна, дирижабль, фигура */
  function drawIllustration(x, w, h, r) {
    const g = U.canvas(w, h),
      gx = g.getContext("2d");
    const sky = gx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(
      0,
      `rgb(${r.int(150, 220)},${r.int(150, 220)},${r.int(150, 220)})`,
    );
    sky.addColorStop(
      1,
      `rgb(${r.int(60, 140)},${r.int(60, 140)},${r.int(60, 140)})`,
    );
    gx.fillStyle = sky;
    gx.fillRect(0, 0, w, h);
    const kind = r.int(0, 4);
    gx.fillStyle = "#eee";
    gx.beginPath();
    gx.arc(
      r.range(0.2, 0.8) * w,
      r.range(0.15, 0.4) * h,
      r.range(0.08, 0.18) * Math.min(w, h),
      0,
      7,
    );
    gx.fill();
    if (kind === 0 || kind === 3) {
      // дирижабль
      gx.fillStyle = "#333";
      const ax = r.range(0.25, 0.7) * w,
        ay = r.range(0.2, 0.45) * h,
        aw = r.range(0.25, 0.45) * w;
      gx.beginPath();
      gx.ellipse(ax, ay, aw / 2, aw / 7, r.range(-0.1, 0.1), 0, 7);
      gx.fill();
      gx.fillRect(ax - aw * 0.08, ay + aw / 7, aw * 0.16, aw * 0.05);
    }
    // город
    gx.fillStyle = "#222";
    let bx = 0;
    while (bx < w) {
      const bw = r.range(0.05, 0.14) * w,
        bh = r.range(0.15, 0.5) * h;
      gx.fillRect(bx, h - bh, bw + 1, bh);
      if (r.chance(0.3)) {
        gx.beginPath();
        gx.moveTo(bx, h - bh);
        gx.lineTo(bx + bw / 2, h - bh - bw * 0.8);
        gx.lineTo(bx + bw, h - bh);
        gx.fill();
      }
      gx.fillStyle = "#ddd";
      for (let wy = h - bh + 6; wy < h - 6; wy += 9)
        for (let wx = bx + 4; wx < bx + bw - 4; wx += 8)
          if (r.chance(0.35)) gx.fillRect(wx, wy, 3, 4);
      gx.fillStyle = "#222";
      bx += bw;
    }
    if (kind >= 2) {
      // фигура
      const fx = r.range(0.2, 0.8) * w,
        fh = r.range(0.45, 0.7) * h;
      gx.fillStyle = "#111";
      gx.beginPath();
      gx.arc(fx, h - fh, fh * 0.09, 0, 7);
      gx.fill();
      gx.fillRect(fx - fh * 0.1, h - fh + fh * 0.1, fh * 0.2, fh * 0.55);
      gx.fillRect(fx - fh * 0.16, h - fh + fh * 0.06, fh * 0.32, fh * 0.05); // шляпа
    }
    // растрируем
    P.process(g, "halftone");
    x.drawImage(g, 0, 0);
  }

  /**
   * Газетная полоса «Типографии». Возвращает {canvas, words:[{text,x,y,w,h}], title, date, text}
   * Координаты слов — в пикселях холста, чтобы их можно было вырезать.
   */
  P.newspaper = ({
    seed = 1,
    lang = "ru",
    year = 1912,
    W = 1400,
    H = 1900,
    kind = "front",
    headline = "",
  } = {}) => {
    const r = U.rng(seed);
    const C = P.CORPUS[lang] || P.CORPUS.ru;
    const c = U.canvas(W, H),
      x = c.getContext("2d");
    x.drawImage(P.paper(W, H, "newsprint", seed), 0, 0);
    const words = [];
    const ink = "#1a1712";
    x.fillStyle = ink;
    x.textBaseline = "alphabetic";
    const put = (text, px, py, font) => {
      x.font = font;
      x.fillText(text, px, py);
      // раскладываем по словам с координатами
      let cx = px;
      const m = x.measureText("Мy");
      const asc =
        m.actualBoundingBoxAscent ||
        parseInt(font.match(/(\d+)px/)[1], 10) * 0.8;
      const desc = m.actualBoundingBoxDescent || asc * 0.25;
      for (const part of text.split(/(\s+)/)) {
        const pw = x.measureText(part).width;
        if (part.trim())
          words.push({
            text: part.replace(/[^\p{L}\p{N}-]/gu, ""),
            x: cx,
            y: py - asc,
            w: pw,
            h: asc + desc,
          });
        cx += pw;
      }
    };
    const m = 60;
    const title = r.pick(C.mast);
    const months =
      lang === "ru"
        ? [
            "января",
            "февраля",
            "марта",
            "апреля",
            "мая",
            "июня",
            "июля",
            "августа",
            "сентября",
            "октября",
            "ноября",
            "декабря",
          ]
        : [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
          ];
    const day = r.int(1, 28),
      mon = r.int(0, 11);
    const date =
      lang === "ru"
        ? `${day} ${months[mon]} ${year} г.`
        : `${months[mon]} ${day}, ${year}`;
    // шапка
    let fsz = 118;
    x.font = `700 ${fsz}px ${P.FONTS.display}`;
    while (x.measureText(title).width > W - m * 2 && fsz > 40) {
      fsz -= 4;
      x.font = `700 ${fsz}px ${P.FONTS.display}`;
    }
    put(
      title,
      (W - x.measureText(title).width) / 2,
      m + fsz * 0.9,
      `700 ${fsz}px ${P.FONTS.display}`,
    );
    let y = m + fsz * 1.15;
    x.fillRect(m, y, W - m * 2, 4);
    put(
      `№ ${r.int(1, 330)}   ·   ${date}   ·   ${lang === "ru" ? "Цѣна 5 коп." : "Price one cent"}`,
      m,
      y + 34,
      `400 24px ${P.FONTS.serif}`,
    );
    x.fillRect(m, y + 48, W - m * 2, 2);
    y += 70;
    const cols = r.int(3, 5),
      gut = 26,
      colW = (W - m * 2 - gut * (cols - 1)) / cols;
    const colY = new Array(cols).fill(y);
    const heads = r.shuffle(C.heads);
    let hi = 0;
    const bodyText = [];
    // главный заголовок на несколько колонок
    const span = Math.min(cols, r.int(2, cols));
    const h1 = headline
      ? String(headline).toUpperCase().slice(0, 60)
      : heads[hi++];
    let h1sz = 74;
    const spanW = colW * span + gut * (span - 1);
    x.font = `700 ${h1sz}px ${P.FONTS.heavy}`;
    while (x.measureText(h1).width > spanW && h1sz > 34) {
      h1sz -= 3;
      x.font = `700 ${h1sz}px ${P.FONTS.heavy}`;
    }
    put(h1, m, y + h1sz, `700 ${h1sz}px ${P.FONTS.heavy}`);
    for (let i = 0; i < span; i++) colY[i] = y + h1sz * 1.45;
    // иллюстрация
    if (kind !== "text") {
      const iw = spanW,
        ih = iw * r.range(0.45, 0.7);
      x.save();
      x.translate(m, colY[0]);
      drawIllustration(x, Math.round(iw), Math.round(ih), r);
      x.restore();
      for (let i = 0; i < span; i++) colY[i] += ih + 20;
    }
    // колонки
    for (let ci = 0; ci < cols; ci++) {
      const cx = m + ci * (colW + gut);
      while (colY[ci] < H - m - 60) {
        const roll = r();
        if (roll < 0.25 && hi < heads.length) {
          const hd = heads[hi++];
          let hsz = 36;
          x.font = `700 ${hsz}px ${P.FONTS.grotesk}`;
          const hl = [];
          let cur = "";
          for (const wd of hd.split(" ")) {
            const t = cur ? cur + " " + wd : wd;
            if (x.measureText(t).width > colW && cur) {
              hl.push(cur);
              cur = wd;
            } else cur = t;
          }
          hl.push(cur);
          for (const l of hl) {
            colY[ci] += hsz * 1.08;
            put(l, cx, colY[ci], `700 ${hsz}px ${P.FONTS.grotesk}`);
          }
          colY[ci] += 14;
        } else if (roll < 0.35 && kind !== "text") {
          // рекламный блок
          const ah = r.range(110, 200);
          if (colY[ci] + ah > H - m) break;
          x.strokeStyle = ink;
          x.lineWidth = 3;
          x.strokeRect(cx + 2, colY[ci] + 4, colW - 4, ah - 8);
          const ad = r.pick(C.ads);
          let asz = 30;
          x.font = `700 ${asz}px ${P.FONTS.slab}`;
          while (x.measureText(ad).width > colW - 24 && asz > 14) {
            asz -= 2;
            x.font = `700 ${asz}px ${P.FONTS.slab}`;
          }
          put(
            ad,
            cx + (colW - x.measureText(ad).width) / 2,
            colY[ci] + ah / 2 + asz * 0.35,
            `700 ${asz}px ${P.FONTS.slab}`,
          );
          colY[ci] += ah + 10;
        } else {
          const para = r.pick(C.body);
          bodyText.push(para);
          const fs = 21;
          x.font = `400 ${fs}px ${P.FONTS.serif}`;
          let cur = "";
          const lines = [];
          for (const wd of para.split(" ")) {
            const t = cur ? cur + " " + wd : wd;
            if (x.measureText(t).width > colW && cur) {
              lines.push(cur);
              cur = wd;
            } else cur = t;
          }
          lines.push(cur);
          for (const l of lines) {
            colY[ci] += fs * 1.22;
            if (colY[ci] > H - m) break;
            put(l, cx, colY[ci], `400 ${fs}px ${P.FONTS.serif}`);
          }
          colY[ci] += 10;
        }
      }
      if (ci < cols - 1) x.fillRect(cx + colW + gut / 2 - 0.5, y, 1, H - m - y);
    }
    // старение
    x.globalCompositeOperation = "multiply";
    const g = x.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(1, "rgba(170,140,80,.35)");
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "source-over";
    return {
      canvas: c,
      words,
      title: U.titleCase(title),
      date,
      text: [h1, ...bodyText].join(" "),
    };
  };
})(window.V);
