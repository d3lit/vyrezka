/* Силуэты: объект вырезается по контуру (модель ISNet на локальном сервере), край — как от ножниц, с бумажной каймой */
(function (V) {
  "use strict";
  const U = V.U;
  const Sil = (V.Sil = { available: null });

  /* Два способа выделить объект:
     1) локальный сервер (tools/server.mjs) — быстро, работает и без интернета;
     2) модель прямо в браузере (IMG.LY background-removal, ISNet): грузится из CDN один раз (~40 МБ) и кэшируется. */
  const LIB_URL = "https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm";
  Sil.mode = null; // "server" | "browser"
  Sil.check = async () => {
    if (Sil.available != null) return Sil.available;
    if (location.protocol !== "file:") {
      try {
        const r = await fetch("/api/silhouette", { cache: "no-store" });
        if (r.ok) { Sil.mode = "server"; return (Sil.available = true); }
      } catch (e) {
        /* сервера нет — попробуем браузерную модель */
      }
    }
    if (U.ls.get("silBrowser", "1") === "1" && navigator.onLine !== false) {
      try {
        await Promise.race([Sil.lib(), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 20000))]);
        Sil.mode = "browser";
        return (Sil.available = true);
      } catch (e) {
        Sil._lib = null;
      }
    }
    Sil.mode = null;
    return (Sil.available = false);
  };
  Sil.lib = () => (Sil._lib = Sil._lib || import(LIB_URL));
  Sil.HOWTO =
    "Силуэты вырезает модель ISNet. Нужен интернет (модель загрузится в браузер один раз) или локальный сервер: в папке «tools» выполните npm install, затем npm start и откройте http://localhost:8642";

  /** Маска модели: холст того же размера с альфа-каналом */
  Sil.mask = async (canvas) => {
    const blob = await U.toBlob(canvas, "image/png");
    if (Sil.mode === "browser") {
      const lib = await Sil.lib();
      const fn = lib.removeBackground || (lib.default && lib.default.removeBackground) || lib.default;
      const out = await fn(blob, { model: "isnet_quint8", output: { format: "image/png" } });
      return U.blobToCanvas(out);
    }
    const r = await fetch("/api/silhouette", {
      method: "POST",
      headers: { "content-type": "image/png" },
      body: blob,
    });
    if (!r.ok) throw new Error(await r.text());
    return U.blobToCanvas(await r.blob());
  };

  /** Маска → чистый силуэт: порог, крупные куски, без дыр, сглаженный край */
  function clean(alpha, W, H) {
    const N = W * H,
      m = new Uint8Array(N);
    for (let i = 0; i < N; i++) m[i] = alpha[i] > 115 ? 1 : 0;
    // связные области: оставляем крупные
    const lab = new Int32Array(N),
      sizes = [0];
    const stack = new Int32Array(N);
    let n = 0;
    for (let i = 0; i < N; i++) {
      if (!m[i] || lab[i]) continue;
      n++;
      let sp = 0,
        cnt = 0;
      stack[sp++] = i;
      lab[i] = n;
      while (sp) {
        const p = stack[--sp];
        cnt++;
        const x = p % W,
          y = (p / W) | 0;
        if (x > 0 && m[p - 1] && !lab[p - 1]) {
          lab[p - 1] = n;
          stack[sp++] = p - 1;
        }
        if (x < W - 1 && m[p + 1] && !lab[p + 1]) {
          lab[p + 1] = n;
          stack[sp++] = p + 1;
        }
        if (y > 0 && m[p - W] && !lab[p - W]) {
          lab[p - W] = n;
          stack[sp++] = p - W;
        }
        if (y < H - 1 && m[p + W] && !lab[p + W]) {
          lab[p + W] = n;
          stack[sp++] = p + W;
        }
      }
      sizes.push(cnt);
    }
    const big = Math.max(0, ...sizes);
    const minKeep = Math.max(big * 0.06, N * 0.002);
    for (let i = 0; i < N; i++) if (m[i] && sizes[lab[i]] < minKeep) m[i] = 0;
    // заливка дыр: всё, что не достижимо снаружи, — внутри фигуры
    const out = new Uint8Array(N);
    let sp = 0;
    const push = (p) => {
      if (!m[p] && !out[p]) {
        out[p] = 1;
        stack[sp++] = p;
      }
    };
    for (let x = 0; x < W; x++) {
      push(x);
      push((H - 1) * W + x);
    }
    for (let y = 0; y < H; y++) {
      push(y * W);
      push(y * W + W - 1);
    }
    while (sp) {
      const p = stack[--sp],
        x = p % W,
        y = (p / W) | 0;
      if (x > 0) push(p - 1);
      if (x < W - 1) push(p + 1);
      if (y > 0) push(p - W);
      if (y < H - 1) push(p + W);
    }
    let cover = 0;
    for (let i = 0; i < N; i++) {
      m[i] = out[i] ? 0 : 1;
      cover += m[i];
    }
    // плотность: доля фигуры в её рамке; куски: сколько крупных областей осталось
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let i = 0; i < N; i++) if (m[i]) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const solid = x1 < 0 ? 0 : cover / ((x1 - x0 + 1) * (y1 - y0 + 1));
    const parts = sizes.filter((sz) => sz >= minKeep).length;
    return { m, cover: cover / N, solid, parts };
  }
  const maskCanvas = (m, W, H) => {
    const c = U.canvas(W, H),
      x = c.getContext("2d"),
      id = x.createImageData(W, H);
    for (let i = 0; i < m.length; i++) {
      const o = i * 4;
      id.data[o] = id.data[o + 1] = id.data[o + 2] = 255;
      id.data[o + 3] = m[i] ? 255 : 0;
    }
    x.putImageData(id, 0, 0);
    return c;
  };
  /** Порог альфы после размытия: так делаются расширение (кайма) и сглаживание края */
  function blurThreshold(src, blurPx, th, pad, noise) {
    const W = src.width + pad * 2,
      H = src.height + pad * 2;
    const c = U.canvas(W, H),
      x = c.getContext("2d", { willReadFrequently: true });
    x.filter = `blur(${blurPx}px)`;
    x.drawImage(src, pad, pad);
    x.filter = "none";
    const id = x.getImageData(0, 0, W, H),
      d = id.data;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      const t = noise ? th + noise[p] : th;
      d[i] = d[i + 1] = d[i + 2] = 255;
      d[i + 3] = d[i + 3] > t * 255 ? 255 : 0;
    }
    x.putImageData(id, 0, 0);
    return c;
  }

  /**
   * Вырезать объект с холста src. Возвращает {canvas, cover}; cover — доля кадра под объектом.
   * opts.paper — цвет каймы, opts.rim — толщина каймы относительно размера.
   */
  Sil.cut = async (src, { paper = "#f3efe4", rim = 0.014, seed = 1 } = {}) => {
    const maskC = await Sil.mask(src);
    const W = src.width,
      H = src.height;
    const a = maskC
      .getContext("2d", { willReadFrequently: true })
      .getImageData(0, 0, W, H).data;
    const alpha = new Uint8Array(W * H);
    for (let i = 0; i < alpha.length; i++) alpha[i] = a[i * 4 + 3];
    const { m, cover, solid, parts } = clean(alpha, W, H);
    if (cover < 0.03) return { canvas: null, cover };
    const shape = maskCanvas(m, W, H);
    const R = Math.max(3, Math.round(Math.max(W, H) * rim));
    const pad = R * 2;
    // кайма с лёгкой дрожью края, как у ручного реза
    const r = U.rng(seed),
      PW = W + pad * 2,
      PH = H + pad * 2;
    const gw = Math.ceil(PW / 12) + 1,
      gh = Math.ceil(PH / 12) + 1,
      grid = Float32Array.from({ length: gw * gh }, () => (r() - 0.5) * 0.12);
    const noise = new Float32Array(PW * PH);
    for (let y = 0; y < PH; y++)
      for (let x = 0; x < PW; x++)
        noise[y * PW + x] = grid[((y / 12) | 0) * gw + ((x / 12) | 0)];
    const rimC = blurThreshold(shape, R * 0.9, 0.12, pad, noise);
    const edge = blurThreshold(shape, 1, 0.5, 0, null);
    const out = U.canvas(PW, PH),
      x = out.getContext("2d");
    x.drawImage(rimC, 0, 0);
    x.globalCompositeOperation = "source-in";
    x.fillStyle = paper;
    x.fillRect(0, 0, PW, PH);
    x.globalCompositeOperation = "source-over";
    const fig = U.canvas(W, H),
      fx = fig.getContext("2d");
    fx.drawImage(edge, 0, 0);
    fx.globalCompositeOperation = "source-in";
    fx.drawImage(src, 0, 0);
    x.drawImage(fig, pad, pad);
    // обрезать прозрачные поля
    const bb = (() => {
      const d = x.getImageData(0, 0, PW, PH).data;
      let x0 = PW,
        y0 = PH,
        x1 = 0,
        y1 = 0;
      for (let y = 0; y < PH; y++)
        for (let xx = 0; xx < PW; xx++)
          if (d[(y * PW + xx) * 4 + 3] > 8) {
            if (xx < x0) x0 = xx;
            if (xx > x1) x1 = xx;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
      return { x0, y0, x1, y1 };
    })();
    const res = U.canvas(bb.x1 - bb.x0 + 1, bb.y1 - bb.y0 + 1);
    res.getContext("2d").drawImage(out, -bb.x0, -bb.y0);
    return { canvas: res, cover, solid, parts };
  };
})(window.V);
