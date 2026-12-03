/* Сцена коллажа: модель, отрисовка, эффекты, анимация */
(function (V) {
  "use strict";
  const U = V.U,
    P = V.Proc;
  const DEG = Math.PI / 180;

  /* ============ вырезание ============ */
  const Cut = (V.Cut = {});
  Cut.rect = (x, y, w, h) => [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
  Cut.ellipse = (cx, cy, rx, ry, n = 40) =>
    Array.from({ length: n }, (_, i) => [
      cx + Math.cos((i / n) * 6.2832) * rx,
      cy + Math.sin((i / n) * 6.2832) * ry,
    ]);
  Cut.blob = (cx, cy, rx, ry, rng) => {
    const n = rng.int(5, 8),
      a0 = rng() * 6.28;
    return Array.from({ length: n }, (_, i) => {
      const a = a0 + (i / n) * 6.2832 + rng.range(-0.25, 0.25),
        k = rng.range(0.7, 1.15);
      return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
    });
  };
  Cut.bbox = (pts) => {
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (const [x, y] of pts) {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  /**
   * Сделать вырезку: src — холст/картинка, pts — контур в пикселях src.
   * opts.edge: torn | clean | pinking; opts.border: белая кайма (px); opts.process: none|bw|sepia|xerox|halftone|blue|red
   */
  Cut.make = (
    src,
    pts,
    {
      edge = "torn",
      border = null,
      process = "none",
      seed = Date.now(),
      paper = "#f2eee4",
    } = {},
  ) => {
    const r = U.rng(seed);
    const bb = Cut.bbox(pts);
    const size = Math.max(bb.w, bb.h);
    const amp =
      edge === "torn"
        ? Math.max(2.5, size * 0.011)
        : edge === "pinking"
          ? Math.max(3, size * 0.008)
          : 0;
    const inner =
      edge === "clean"
        ? pts
        : P.roughen(pts, r, { amp, step: Math.max(3, amp * 1.1), mode: edge });
    const b = border == null ? (edge === "torn" ? amp * 1.7 : 0) : border;
    const outer =
      b > 0
        ? edge === "torn"
          ? P.roughen(P.inflate(pts, b), r, {
              amp: amp * 1.25,
              step: Math.max(3, amp),
            })
          : P.inflate(inner, b)
        : null;
    const ob = Cut.bbox(outer || inner);
    const pad = 2;
    const c = U.canvas(ob.w + pad * 2, ob.h + pad * 2),
      x = c.getContext("2d");
    x.translate(pad - ob.x, pad - ob.y);
    if (outer) {
      P.pathPts(x, outer);
      x.fillStyle = paper;
      x.fill();
      x.save();
      x.clip();
      x.globalAlpha = 0.5;
      x.fillStyle = x.createPattern(P.noiseTile(128, 3), "repeat");
      x.globalCompositeOperation = "multiply";
      x.globalAlpha = 0.08;
      x.fill();
      x.restore();
    }
    // обработанный фрагмент
    const ib = Cut.bbox(inner);
    const sx = Math.max(0, Math.floor(ib.x)),
      sy = Math.max(0, Math.floor(ib.y));
    const sw = Math.max(
      1,
      Math.min((src.naturalWidth || src.width) - sx, Math.ceil(ib.w) + 1),
    );
    const sh = Math.max(
      1,
      Math.min((src.naturalHeight || src.height) - sy, Math.ceil(ib.h) + 1),
    );
    const tmp = U.canvas(sw, sh);
    tmp.getContext("2d").drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh);
    P.process(tmp, process);
    x.save();
    P.pathPts(x, inner);
    x.clip();
    x.fillStyle = paper;
    x.fillRect(ib.x, ib.y, ib.w, ib.h);
    x.drawImage(tmp, sx, sy);
    x.restore();
    return c;
  };
  /** Автонарезка: выбирает «живые» участки страницы (где больше контраста — картинки, заголовки) */
  Cut.auto = (img, n, rng, { minF = 0.14, maxF = 0.42 } = {}) => {
    const iw = img.naturalWidth || img.width,
      ih = img.naturalHeight || img.height;
    const gw = 96,
      gh = Math.max(8, Math.round((96 * ih) / iw));
    const g = U.canvas(gw, gh),
      gx = g.getContext("2d", { willReadFrequently: true });
    gx.drawImage(img, 0, 0, gw, gh);
    let data = null;
    try {
      data = gx.getImageData(0, 0, gw, gh).data;
    } catch (e) {
      data = null;
    }
    // интегральные суммы яркости и её квадрата
    const S = new Float64Array((gw + 1) * (gh + 1)),
      S2 = new Float64Array((gw + 1) * (gh + 1));
    if (data) {
      for (let y = 0; y < gh; y++) {
        let row = 0,
          row2 = 0;
        for (let x = 0; x < gw; x++) {
          const o = (y * gw + x) * 4,
            l = (data[o] * 0.3 + data[o + 1] * 0.59 + data[o + 2] * 0.11) / 255;
          row += l;
          row2 += l * l;
          S[(y + 1) * (gw + 1) + x + 1] = S[y * (gw + 1) + x + 1] + row;
          S2[(y + 1) * (gw + 1) + x + 1] = S2[y * (gw + 1) + x + 1] + row2;
        }
      }
    }
    const sum = (A, x0, y0, x1, y1) =>
      A[y1 * (gw + 1) + x1] -
      A[y0 * (gw + 1) + x1] -
      A[y1 * (gw + 1) + x0] +
      A[y0 * (gw + 1) + x0];
    const score = (rc) => {
      if (!data) return rng();
      const x0 = Math.floor((rc.x / iw) * gw),
        y0 = Math.floor((rc.y / ih) * gh);
      const x1 = Math.max(x0 + 1, Math.ceil(((rc.x + rc.w) / iw) * gw)),
        y1 = Math.max(y0 + 1, Math.ceil(((rc.y + rc.h) / ih) * gh));
      const cnt = (x1 - x0) * (y1 - y0),
        m = sum(S, x0, y0, x1, y1) / cnt,
        v = sum(S2, x0, y0, x1, y1) / cnt - m * m;
      return Math.sqrt(Math.max(0, v)) + (1 - m) * 0.15 + rng() * 0.05;
    };
    const chosen = [];
    const iou = (a, b) => {
      const ix = Math.max(
          0,
          Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x),
        ),
        iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      return (ix * iy) / Math.min(a.w * a.h, b.w * b.h);
    };
    const out = [];
    for (let k = 0; k < n; k++) {
      let best = null,
        bestS = -1;
      for (let c = 0; c < 10; c++) {
        const type =
          rng() < 0.55
            ? "rect"
            : rng() < 0.4
              ? "strip"
              : rng() < 0.5
                ? "ellipse"
                : "blob";
        let w = iw * rng.range(minF, maxF),
          h;
        if (type === "strip") {
          if (rng() < 0.5) h = w * rng.range(0.12, 0.25);
          else {
            h = w;
            w = h * rng.range(0.12, 0.25);
          }
        } else h = w * rng.range(0.55, 1.6);
        h = Math.min(h, ih * 0.6);
        const rc = {
          x: rng.range(iw * 0.03, Math.max(iw * 0.03, iw * 0.97 - w)),
          y: rng.range(ih * 0.03, Math.max(ih * 0.03, ih * 0.97 - h)),
          w,
          h,
          type,
        };
        let s = score(rc);
        for (const o of chosen) s -= Math.max(0, iou(rc, o) - 0.25) * 0.8;
        if (s > bestS) {
          bestS = s;
          best = rc;
        }
      }
      chosen.push(best);
      const { x, y, w, h, type } = best;
      out.push(
        type === "ellipse"
          ? Cut.ellipse(x + w / 2, y + h / 2, w / 2, h / 2)
          : type === "blob"
            ? Cut.blob(x + w / 2, y + h / 2, w / 2, h / 2, rng)
            : Cut.rect(x, y, w, h),
      );
    }
    return out;
  };

  /* ============ модель сцены ============ */
  const S = (V.Scene = {});
  S.ASPECTS = {
    "16:9": [1280, 720],
    "1:1": [1080, 1080],
    "4:5": [1080, 1350],
    "9:16": [720, 1280],
    "3:2": [1200, 800],
  };
  S.create = (aspect = "16:9") => {
    const [w, h] = S.ASPECTS[aspect] || S.ASPECTS["16:9"];
    return {
      id: "c_" + U.uid(),
      aspect,
      w,
      h,
      bg: { type: "newsprint", color: null, seed: 7 },
      fx: {
        grain: 0.35,
        halftone: 0,
        xerox: 0,
        sepia: 0,
        contrast: 0,
        vignette: 0.3,
        tint: "#d7261e",
        tintAmt: 0,
      },
      anim: {
        dur: 6,
        fps: 12,
        camera: "none",
        camAmt: 0.5,
        shake: 0,
        style: "assemble",
      },
      layers: [],
    };
  };
  S.clone = (s) => JSON.parse(JSON.stringify(s));
  S.setAspect = (s, aspect) => {
    const [w, h] = S.ASPECTS[aspect];
    const kx = w / s.w,
      ky = h / s.h,
      k = Math.min(kx, ky);
    for (const L of s.layers) {
      L.x *= kx;
      L.y *= ky;
      L.scale = (L.scale || 1) * k;
    }
    Object.assign(s, { aspect, w, h });
  };

  const baseLayer = (o) =>
    Object.assign(
      {
        id: "l_" + U.uid(),
        x: 0,
        y: 0,
        w: 100,
        h: 100,
        rot: 0,
        scale: 1,
        opacity: 1,
        flip: false,
        shadow: true,
        blend: "normal",
        anim: { in: "none", loop: "none", delay: 0, dur: 0.8, k: 1 },
      },
      o,
    );
  S.scrapLayer = (
    scrapId,
    { x, y, size = 400, rot = 0, crop = null, ...rest } = {},
  ) => {
    const sc = V.Lib.get(scrapId);
    const sw = sc ? sc.w * (crop ? crop.w : 1) : 1,
      sh = sc ? sc.h * (crop ? crop.h : 1) : 1;
    const k = size / Math.max(sw, sh);
    return baseLayer({
      type: "scrap",
      scrapId,
      x,
      y,
      w: sw * k,
      h: sh * k,
      rot,
      crop,
      ...rest,
    });
  };
  S.textLayer = (
    text,
    {
      x,
      y,
      style = "ransom",
      fontSize = 64,
      color = "#141210",
      bg = null,
      maxW = 900,
      rot = 0,
      font = null,
      ...rest
    } = {},
  ) =>
    baseLayer({
      type: "text",
      text,
      tstyle: style,
      fontSize,
      color,
      bg,
      maxW,
      seed: U.hashStr(text + Math.random()) % 100000,
      x,
      y,
      rot,
      font,
      shadow: style === "ransom" || style === "label",
      ...rest,
    });
  S.shapeLayer = (
    shape,
    { x, y, w, h, color = "#d7261e", rot = 0, ...rest } = {},
  ) =>
    baseLayer({
      type: "shape",
      shape,
      x,
      y,
      w,
      h,
      color,
      rot,
      shadow: false,
      ...rest,
    });
  S.tapeLayer = ({ x, y, w = 140, h = 38, rot = 0, ...rest } = {}) =>
    baseLayer({
      type: "tape",
      x,
      y,
      w,
      h,
      rot,
      shadow: false,
      seed: Math.floor(Math.random() * 1000),
      ...rest,
    });

  /* источники для отрисовки */
  const TXT_RES = 1.5;
  const textCache = new Map();
  S.textSource = (L) => {
    const key = [
      L.text,
      L.tstyle,
      L.fontSize,
      L.color,
      L.bg,
      L.maxW,
      L.seed,
      L.font,
    ].join("|");
    let v = textCache.get(key);
    if (!v) {
      v = P.textBlock(L.text || " ", {
        style: L.tstyle,
        size: L.fontSize * TXT_RES,
        color: L.color,
        bg: L.bg,
        seed: L.seed,
        maxW: (L.maxW || 900) * TXT_RES,
        font: L.font,
      });
      textCache.set(key, v);
      if (textCache.size > 200) textCache.delete(textCache.keys().next().value);
    }
    return v;
  };
  S.dims = (L) => {
    if (L.type === "text") {
      const { canvas } = S.textSource(L);
      return { w: canvas.width / TXT_RES, h: canvas.height / TXT_RES };
    }
    return { w: L.w, h: L.h };
  };

  /* ============ анимация ============ */
  const A = (V.Anim = {});
  A.IN = {
    none: "нет",
    slap: "шлёп на стол",
    drop: "падение",
    fly: "влёт",
    pop: "хлопок",
    flip: "переворот",
    wipe: "проявление",
    type: "машинка",
    fade: "затухание",
  };
  A.LOOP = {
    none: "нет",
    boil: "дрожь кадра",
    float: "парение",
    swing: "качание на шарнире",
    walk: "шаг вприпрыжку",
    spin: "вращение",
    pulse: "пульс",
    orbit: "орбита",
    flicker: "мерцание",
    sway: "ветерок",
  };
  A.STYLES = {
    assemble: "Сборка на столе",
    stopmotion: "Стоп-моушен",
    theatre: "Бумажный театр",
    float: "Парение",
    chaos: "Хаос",
    kenburns: "Наезд камеры",
    type: "Печатная машинка",
    still: "Без движения",
  };
  A.at = (L, t, scene, still = false) => {
    const d = S.dims(L);
    const s = L.scale || 1;
    const o = {
      x: L.x,
      y: L.y,
      rot: L.rot || 0,
      sx: s,
      sy: s,
      alpha: 1,
      reveal: 1,
    };
    if (still) return o;
    const an = L.anim || {};
    const k = an.k == null ? 1 : an.k;
    const id = U.hashStr(L.id);
    const ph = (id % 1000) / 159.15;
    const dir = id % 2 ? 1 : -1;
    const del = an.delay || 0,
      D = Math.max(0.05, an.dur || 0.8);
    const u = U.clamp((t - del) / D, 0, 1);
    const E = U.ease;
    const W = scene.w,
      H = scene.h;
    switch (an.in) {
      case "slap": {
        const f = E.outCubic(Math.min(1, u * 1.3));
        o.sx = o.sy = s * (1 + 0.55 * (1 - f));
        o.alpha = Math.min(1, u * 4);
        o.rot += (1 - f) * 12 * dir;
        break;
      }
      case "drop": {
        const f = E.outBounce(u);
        o.y -= (1 - f) * (L.y + d.h * s);
        o.rot += (1 - u) * 16 * dir;
        o.alpha = t >= del ? 1 : 0;
        break;
      }
      case "fly": {
        const a = ((id % 8) / 8) * Math.PI * 2,
          dist = Math.max(W, H) * 0.95,
          f = E.outCubic(u);
        o.x += Math.cos(a) * dist * (1 - f);
        o.y += Math.sin(a) * dist * (1 - f);
        o.rot += (1 - f) * 50 * dir;
        o.alpha = t >= del ? 1 : 0;
        break;
      }
      case "pop": {
        o.sx = o.sy = s * Math.max(0, E.outBack(u));
        o.alpha = t >= del ? 1 : 0;
        break;
      }
      case "flip": {
        o.sx = s * Math.max(0.001, E.outBack(u));
        o.alpha = t >= del ? 1 : 0;
        break;
      }
      case "wipe":
      case "type": {
        o.reveal = an.in === "type" ? u : E.outCubic(u);
        o.alpha = t >= del ? 1 : 0;
        break;
      }
      case "fade": {
        o.alpha = E.inOutCubic(u);
        break;
      }
      default:
        break;
    }
    switch (an.loop) {
      case "boil": {
        const f = Math.floor(t * 8);
        o.x += (U.hash2(f, id) - 0.5) * 6 * k;
        o.y += (U.hash2(f + 999, id) - 0.5) * 6 * k;
        o.rot += (U.hash2(f + 333, id) - 0.5) * 3 * k;
        break;
      }
      case "float": {
        o.y += Math.sin(t * 1.1 + ph) * 10 * k;
        o.x += Math.sin(t * 0.7 + ph * 1.3) * 6 * k;
        o.rot += Math.sin(t * 0.8 + ph) * 2.5 * k;
        break;
      }
      case "swing": {
        const th = Math.sin(t * 2.2 + ph) * 12 * k * DEG,
          r0 = o.rot * DEG,
          hh = (d.h / 2) * o.sy;
        o.x += hh * (Math.sin(r0) - Math.sin(r0 + th));
        o.y += hh * (Math.cos(r0 + th) - Math.cos(r0));
        o.rot += th / DEG;
        break;
      }
      case "walk": {
        o.y -= Math.abs(Math.sin(t * 5 + ph)) * 14 * k;
        o.rot += Math.sin(t * 5 + ph) * 7 * k;
        o.x += Math.sin(t * 0.6 + ph) * 30 * k;
        break;
      }
      case "spin":
        o.rot += t * 25 * k * dir;
        break;
      case "pulse": {
        const f = 1 + Math.sin(t * 3 + ph) * 0.05 * k;
        o.sx *= f;
        o.sy *= f;
        break;
      }
      case "orbit": {
        o.x += Math.cos(t * 0.9 + ph) * 22 * k;
        o.y += Math.sin(t * 0.9 + ph) * 14 * k;
        break;
      }
      case "flicker":
        if (U.hash2(Math.floor(t * 10), id) < 0.15 * k) o.alpha *= 0.2;
        break;
      case "sway": {
        o.sx *= 1 + Math.sin(t * 2 + ph) * 0.04 * k;
        o.rot += Math.sin(t * 1.5 + ph) * 4 * k;
        break;
      }
      default:
        break;
    }
    return o;
  };
  /** Раздать анимации слоям по стилю */
  A.apply = (scene, style, seed = 1) => {
    const r = U.rng(seed);
    const Ls = scene.layers;
    const set = (L, a) =>
      (L.anim = Object.assign(
        { in: "none", loop: "none", delay: 0, dur: 0.8, k: 1 },
        a,
      ));
    const big = (L) => S.dims(L).w * (L.scale || 1) > scene.w * 0.75;
    scene.anim.style = style;
    scene.anim.camera = "none";
    scene.anim.shake = 0;
    scene.anim.fps = 12;
    let step = 0.14;
    switch (style) {
      case "assemble":
        Ls.forEach((L, i) =>
          set(
            L,
            big(L)
              ? { in: "fade", dur: 0.6 }
              : {
                  in:
                    L.type === "shape"
                      ? "wipe"
                      : r.pick(["slap", "slap", "drop", "fly"]),
                  delay: 0.2 + i * step,
                  dur: 0.7,
                  loop: "boil",
                  k: 0.45,
                },
          ),
        );
        break;
      case "stopmotion":
        scene.anim.fps = 8;
        Ls.forEach((L, i) =>
          set(
            L,
            big(L)
              ? { loop: "boil", k: 0.3 }
              : {
                  in: "pop",
                  delay: 0.15 + i * 0.22,
                  dur: 0.5,
                  loop: "boil",
                  k: 1,
                },
          ),
        );
        break;
      case "theatre":
        scene.anim.camera = "drift";
        Ls.forEach((L, i) =>
          set(
            L,
            big(L)
              ? {}
              : {
                  in: "fly",
                  delay: 0.2 + i * 0.18,
                  dur: 1.1,
                  loop:
                    L.type === "scrap" && r.chance(0.6)
                      ? r.pick(["swing", "walk", "swing"])
                      : "float",
                  k: r.range(0.6, 1.1),
                },
          ),
        );
        break;
      case "float":
        scene.anim.fps = 0;
        scene.anim.camera = "zoomIn";
        Ls.forEach((L, i) =>
          set(
            L,
            big(L)
              ? {}
              : {
                  in: "fade",
                  delay: i * 0.12,
                  dur: 1.2,
                  loop: "float",
                  k: r.range(0.5, 1.2),
                },
          ),
        );
        break;
      case "chaos":
        scene.anim.fps = 10;
        scene.anim.shake = 0.35;
        Ls.forEach((L, i) =>
          set(
            L,
            big(L)
              ? { loop: "boil" }
              : {
                  in: "fly",
                  delay: i * 0.08,
                  dur: 0.6,
                  loop: r.pick([
                    "boil",
                    "spin",
                    "orbit",
                    "flicker",
                    "walk",
                    "pulse",
                  ]),
                  k: r.range(0.6, 1.4),
                },
          ),
        );
        break;
      case "kenburns":
        scene.anim.fps = 0;
        scene.anim.camera = r.pick(["zoomIn", "zoomOut", "panL", "panR"]);
        Ls.forEach((L) => set(L, {}));
        break;
      case "type":
        Ls.forEach((L, i) =>
          set(
            L,
            L.type === "text"
              ? {
                  in: "type",
                  delay: 0.4 + i * 0.1,
                  dur: Math.max(1, (L.text || "").length * 0.07),
                }
              : { in: "wipe", delay: i * 0.15, dur: 0.6, loop: "none" },
          ),
        );
        break;
      default:
        Ls.forEach((L) => set(L, {}));
    }
    const last = Math.max(
      0,
      ...Ls.map((L) => (L.anim.delay || 0) + (L.anim.dur || 0)),
    );
    scene.anim.dur = Math.max(
      scene.anim.dur || 5,
      Math.min(30, Math.ceil(last + 2.5)),
    );
  };

  /* ============ отрисовка ============ */
  function camera(scene, t) {
    const a = scene.anim || {};
    const u = U.clamp(t / Math.max(0.1, a.dur || 6), 0, 1),
      k = a.camAmt == null ? 0.5 : a.camAmt;
    let s = 1,
      dx = 0,
      dy = 0,
      rot = 0;
    switch (a.camera) {
      case "zoomIn":
        s = 1 + 0.18 * k * U.ease.inOutCubic(u);
        break;
      case "zoomOut":
        s = 1 + 0.18 * k * (1 - U.ease.inOutCubic(u));
        break;
      case "panL":
        s = 1 + 0.12 * k;
        dx = (0.5 - u) * scene.w * 0.1 * k;
        break;
      case "panR":
        s = 1 + 0.12 * k;
        dx = (u - 0.5) * scene.w * 0.1 * k;
        break;
      case "drift":
        s = 1.04 + 0.03 * k;
        dx = Math.sin(t * 0.4) * 14 * k;
        dy = Math.cos(t * 0.3) * 8 * k;
        rot = Math.sin(t * 0.25) * 0.6 * k;
        break;
      default:
        break;
    }
    if (a.shake) {
      const f = Math.floor(t * 12);
      dx += (U.hash2(f, 7) - 0.5) * 18 * a.shake;
      dy += (U.hash2(f, 9) - 0.5) * 18 * a.shake;
      rot += (U.hash2(f, 11) - 0.5) * 1.5 * a.shake;
    }
    return { s, dx, dy, rot };
  }
  function drawLayer(x, L, o) {
    if (o.alpha <= 0.001 || o.sx === 0 || o.sy === 0) return;
    const d = S.dims(L);
    const w = d.w,
      h = d.h;
    x.save();
    x.globalAlpha = U.clamp(
      (L.opacity == null ? 1 : L.opacity) * o.alpha,
      0,
      1,
    );
    if (L.blend && L.blend !== "normal") x.globalCompositeOperation = L.blend;
    if (L.filter) x.filter = L.filter;
    x.translate(o.x, o.y);
    x.rotate(o.rot * DEG);
    x.scale(o.sx * (L.flip ? -1 : 1), o.sy);
    if (o.reveal < 1) {
      x.beginPath();
      if (L.type === "text" && L.anim && L.anim.in === "type") {
        const { boxes, canvas } = S.textSource(L);
        const n = Math.floor(o.reveal * boxes.length),
          kx = w / canvas.width,
          ky = h / canvas.height;
        for (let i = 0; i < n; i++) {
          const b = boxes[i];
          x.rect(
            -w / 2 + b.x * kx - 2,
            -h / 2 + b.y * ky - 2,
            b.w * kx + 4,
            b.h * ky + 4,
          );
        }
      } else x.rect(-w / 2 - 4, -h / 2 - 4, (w + 8) * o.reveal, h + 8);
      x.clip();
    }
    if (L.shadow) {
      x.shadowColor = "rgba(25,16,6,.36)";
      x.shadowBlur = 9;
      x.shadowOffsetX = 3;
      x.shadowOffsetY = 5;
    }
    if (L.type === "scrap") {
      const sc = V.Lib.get(L.scrapId);
      if (sc && sc.img) {
        if (L.crop) {
          const c = L.crop,
            iw = sc.img.width,
            ih = sc.img.height;
          x.drawImage(
            sc.img,
            c.x * iw,
            c.y * ih,
            c.w * iw,
            c.h * ih,
            -w / 2,
            -h / 2,
            w,
            h,
          );
        } else x.drawImage(sc.img, -w / 2, -h / 2, w, h);
      } else {
        x.fillStyle = "rgba(0,0,0,.15)";
        x.fillRect(-w / 2, -h / 2, w, h);
      }
    } else if (L.type === "text") {
      x.drawImage(S.textSource(L).canvas, -w / 2, -h / 2, w, h);
    } else if (L.type === "tape") {
      x.drawImage(P.tape(w, h, L.seed || 1), -w / 2, -h / 2, w, h);
    } else if (L.type === "shape") {
      x.fillStyle = L.color || "#d7261e";
      x.strokeStyle = L.color || "#d7261e";
      x.beginPath();
      switch (L.shape) {
        case "circle":
          x.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
          x.fill();
          break;
        case "ring":
          x.lineWidth = Math.min(w, h) * 0.12;
          x.ellipse(
            0,
            0,
            w / 2 - x.lineWidth / 2,
            h / 2 - x.lineWidth / 2,
            0,
            0,
            Math.PI * 2,
          );
          x.stroke();
          break;
        case "tri":
          x.moveTo(0, -h / 2);
          x.lineTo(w / 2, h / 2);
          x.lineTo(-w / 2, h / 2);
          x.closePath();
          x.fill();
          break;
        case "half":
          x.ellipse(0, h / 2, w / 2, h, 0, Math.PI, 0);
          x.closePath();
          x.fill();
          break;
        case "arrow":
          x.moveTo(-w / 2, -h * 0.18);
          x.lineTo(w * 0.18, -h * 0.18);
          x.lineTo(w * 0.18, -h / 2);
          x.lineTo(w / 2, 0);
          x.lineTo(w * 0.18, h / 2);
          x.lineTo(w * 0.18, h * 0.18);
          x.lineTo(-w / 2, h * 0.18);
          x.closePath();
          x.fill();
          break;
        case "frame": {
          // рамка кадра комикса
          const lw = L.lw || Math.min(w, h) * 0.03;
          x.lineWidth = lw;
          x.strokeRect(-w / 2 + lw / 2, -h / 2 + lw / 2, w - lw, h - lw);
          break;
        }
        default:
          x.rect(-w / 2, -h / 2, w, h);
          x.fill();
      }
    }
    x.restore();
  }
  let scratch = null;
  S.FX_FILTER = (fx) => {
    const f = [];
    if (fx.xerox > 0)
      f.push(`grayscale(1) contrast(${(1 + fx.xerox * 1.6).toFixed(2)})`);
    if (fx.sepia > 0) f.push(`sepia(${fx.sepia.toFixed(2)})`);
    if (fx.contrast) f.push(`contrast(${(1 + fx.contrast).toFixed(2)})`);
    return f.length ? f.join(" ") : "none";
  };
  /**
   * Нарисовать сцену в момент t в прямоугольник (dx,dy,dw,dh) целевого контекста.
   * opt.still — без анимации (для редактора), opt.fx=false — без эффектов
   */
  S.render = (tctx, scene, t, dx, dy, dw, dh, opt = {}) => {
    const W = scene.w,
      H = scene.h;
    const res = opt.res || Math.min(2, dw / W);
    const bw = Math.max(1, Math.round(W * res)),
      bh = Math.max(1, Math.round(H * res));
    if (!scratch || scratch.width !== bw || scratch.height !== bh)
      scratch = U.canvas(bw, bh);
    const x = scratch.getContext("2d");
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
    x.globalCompositeOperation = "source-over";
    x.clearRect(0, 0, bw, bh);
    x.scale(res, res);
    const fps = scene.anim && scene.anim.fps;
    const tq = fps > 0 ? Math.floor(t * fps) / fps : t;
    const bg = scene.bg || {};
    let cam = opt.still ? { s: 1, dx: 0, dy: 0, rot: 0 } : camera(scene, tq);
    if (opt.cam && !opt.still) {
      // внешняя камера (биты истории): масштаб s, точка сцены (fx,fy) в центре кадра; кадр не выходит за лист
      const s = Math.max(1, opt.cam.s || 1), hw = W / (2 * s), hh2 = H / (2 * s);
      const fx = U.clamp(opt.cam.fx == null ? W / 2 : opt.cam.fx, hw, W - hw), fy = U.clamp(opt.cam.fy == null ? H / 2 : opt.cam.fy, hh2, H - hh2);
      cam = { s, dx: (W / 2 - fx) * s, dy: (H / 2 - fy) * s, rot: (opt.cam.rot || 0) + cam.rot * 0.3 };
    }
    x.save();
    x.translate(W / 2 + cam.dx, H / 2 + cam.dy);
    x.rotate(cam.rot * DEG);
    x.scale(cam.s, cam.s);
    x.translate(-W / 2, -H / 2);
    const pw = Math.round(W * 1.02),
      ph = Math.round(H * 1.02);
    x.drawImage(
      P.paper(pw, ph, bg.type || "newsprint", bg.seed || 7, bg.color || null),
      -W * 0.01,
      -H * 0.01,
    );
    for (const L of scene.layers) {
      if (L.hidden) continue;
      drawLayer(x, L, V.Anim.at(L, tq, scene, opt.still));
    }
    if (opt.overlay) opt.overlay(x, tq); // аннотации в координатах сцены — едут вместе с камерой
    x.restore();
    // эффекты всего кадра
    const fx = scene.fx || {};
    const useFx = opt.fx !== false;
    tctx.save();
    tctx.imageSmoothingQuality = "high";
    if (useFx) tctx.filter = S.FX_FILTER(fx);
    tctx.drawImage(scratch, dx, dy, dw, dh);
    tctx.filter = "none";
    if (useFx) {
      tctx.beginPath();
      tctx.rect(dx, dy, dw, dh);
      tctx.clip();
      const kk = dw / W;
      if (fx.tintAmt > 0) {
        tctx.globalCompositeOperation = "multiply";
        tctx.globalAlpha = fx.tintAmt;
        tctx.fillStyle = fx.tint || "#d7261e";
        tctx.fillRect(dx, dy, dw, dh);
      }
      if (fx.halftone > 0) {
        tctx.globalCompositeOperation = "multiply";
        tctx.globalAlpha = fx.halftone * 0.55;
        const pat = tctx.createPattern(
          P.halftoneTile(Math.max(3, Math.round(5 * kk))),
          "repeat",
        );
        tctx.fillStyle = pat;
        tctx.fillRect(dx, dy, dw, dh);
      }
      if (fx.grain > 0) {
        const f = fps > 0 ? Math.floor(t * fps) : Math.floor(t * 24);
        tctx.globalCompositeOperation = "overlay";
        tctx.globalAlpha = fx.grain * 0.45;
        const pat = tctx.createPattern(P.noiseTile(256, 5), "repeat");
        const ox = Math.floor(U.hash2(f, 1) * 256),
          oy = Math.floor(U.hash2(f, 2) * 256);
        tctx.translate(dx - ox, dy - oy);
        tctx.fillStyle = pat;
        tctx.fillRect(ox, oy, dw, dh);
        tctx.translate(-(dx - ox), -(dy - oy));
      }
      if (fx.vignette > 0 && dw > 2 && dh > 2) {
        tctx.globalCompositeOperation = "multiply";
        tctx.globalAlpha = 1;
        const g = tctx.createRadialGradient(
          dx + dw / 2,
          dy + dh / 2,
          Math.min(dw, dh) * 0.35,
          dx + dw / 2,
          dy + dh / 2,
          Math.hypot(dw, dh) * 0.62,
        );
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(1, `rgba(60,40,20,${(fx.vignette * 0.7).toFixed(2)})`);
        tctx.fillStyle = g;
        tctx.fillRect(dx, dy, dw, dh);
      }
    }
    tctx.restore();
  };
  /** Миниатюра сцены */
  S.thumb = (scene, w = 240, t = null) => {
    const h = Math.round((w * scene.h) / scene.w);
    const c = U.canvas(w, h);
    S.render(c.getContext("2d"), scene, t == null ? 99 : t, 0, 0, w, h, {
      still: t == null,
      res: Math.min(1, (w / scene.w) * 1.5),
    });
    return c;
  };
  /** Найти слой под точкой (в координатах сцены) — сверху вниз */
  S.hit = (scene, px, py) => {
    for (let i = scene.layers.length - 1; i >= 0; i--) {
      const L = scene.layers[i];
      if (L.hidden || L.locked) continue;
      const d = S.dims(L),
        s = L.scale || 1;
      const a = -(L.rot || 0) * DEG,
        dx = px - L.x,
        dy = py - L.y;
      const lx = dx * Math.cos(a) - dy * Math.sin(a),
        ly = dx * Math.sin(a) + dy * Math.cos(a);
      if (Math.abs(lx) <= (d.w * s) / 2 && Math.abs(ly) <= (d.h * s) / 2)
        return L;
    }
    return null;
  };
  /** Все вырезки, на которые ссылается сцена */
  S.scrapIds = (scene) => [
    ...new Set(
      scene.layers.filter((L) => L.type === "scrap").map((L) => L.scrapId),
    ),
  ];
})(window.V);
