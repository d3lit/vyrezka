/* Раздел «Ножницы»: просмотр скана и вырезание */
(function (V) {
  "use strict";
  const U = V.U,
    h = U.h,
    $ = U.$;
  const C = (V.Cutter = {
    doc: null,
    page: null,
    img: null,
    scale: 1,
    view: { x: 0, y: 0, z: 1 },
    tool: "rect",
    drag: null,
    poly: [],
    hover: null,
    words: null,
    found: [],
    flash: null,
  });
  V.cutOpts = U.ls.get("cutOpts", {
    edge: "torn",
    border: true,
    process: "none",
    hq: true,
  });
  const saveOpts = () => U.ls.set("cutOpts", V.cutOpts);
  let cv,
    ctx,
    dpr = 1,
    spaceDown = false;

  const metaOf = (doc, extra = {}) => ({
    title: doc.title,
    date: doc.date,
    source: doc.source,
    link: doc.link,
    license: doc.license,
    ...extra,
  });
  const borderPx = (size) =>
    V.cutOpts.border
      ? V.cutOpts.edge === "torn"
        ? null
        : Math.max(3, size * 0.022)
      : 0;

  /* ---------- вырезать по контуру (pts в пикселях показанной картинки) ---------- */
  async function cutShape(pts, kind = "cut") {
    const { doc, page, img, scale } = C;
    if (!img) return;
    const seed = Math.floor(Math.random() * 1e9);
    let src = img,
      p2 = pts;
    const bb = V.Cut.bbox(pts);
    if (V.cutOpts.hq && page.iiif && scale < 0.95) {
      try {
        const pad = Math.max(bb.w, bb.h) * 0.04;
        const rect = {
          x: (bb.x - pad) / scale,
          y: (bb.y - pad) / scale,
          w: (bb.w + pad * 2) / scale,
          h: (bb.h + pad * 2) / scale,
        };
        const cr = await V.Src.cropRegion(page, rect, 1600);
        src = cr.canvas;
        p2 = pts.map(([x, y]) => [
          (x / scale - cr.ox) * cr.k,
          (y / scale - cr.oy) * cr.k,
        ]);
      } catch (e) {
        src = img;
        p2 = pts;
      }
    }
    if (V.cutOpts.edge === "silhouette") {
      // по силуэту: выделенный участок отдаём модели, объект вырезается по контуру
      if (!(await V.Sil.check())) { U.toast(V.Sil.HOWTO, "err", 7000); return; }
      const b2 = V.Cut.bbox(p2);
      const crop = U.canvas(b2.w, b2.h);
      crop.getContext("2d").drawImage(src, b2.x, b2.y, b2.w, b2.h, 0, 0, b2.w, b2.h);
      V.Proc.process(crop, V.cutOpts.process === "halftone" ? "none" : V.cutOpts.process);
      U.toast("Ищу силуэт…");
      try {
        const { canvas, cover } = await V.Sil.cut(crop, { seed });
        if (!canvas) { U.toast("Не нашёл в выделении явного объекта — обведите его плотнее", "err"); return; }
        await V.Lib.add(canvas, metaOf(doc, { page: page.label, silhouette: true }), kind);
        U.toast(`Силуэт вырезан (${Math.round(cover * 100)}% кадра)`, "ok");
      } catch (e) { U.toast("Силуэт не получился: " + e.message, "err"); return; }
      C.flash = { pts, t: performance.now() };
      draw();
      return;
    }
    const size = Math.max(V.Cut.bbox(p2).w, V.Cut.bbox(p2).h);
    const c = V.Cut.make(src, p2, {
      edge: V.cutOpts.edge,
      border: borderPx(size),
      process: V.cutOpts.process,
      seed,
    });
    await V.Lib.add(c, metaOf(doc, { page: page.label }), kind);
    C.flash = { pts, t: performance.now() };
    draw();
  }
  async function cutWord(w) {
    const { doc, page, img, scale } = C;
    const pad = w.h * 0.2;
    const rect = {
      x: w.x - pad,
      y: w.y - pad,
      w: w.w + pad * 2,
      h: w.h + pad * 2,
    };
    let canvas;
    if (page.iiif && V.cutOpts.hq)
      canvas = (await V.Src.cropRegion(page, rect, 700)).canvas;
    else {
      canvas = U.canvas(rect.w * scale, rect.h * scale);
      canvas
        .getContext("2d")
        .drawImage(
          img,
          rect.x * scale,
          rect.y * scale,
          rect.w * scale,
          rect.h * scale,
          0,
          0,
          canvas.width,
          canvas.height,
        );
    }
    const r = U.rng(Math.random() * 1e9);
    const pts = V.Cut.rect(0, 0, canvas.width, canvas.height).map(([x, y]) => [
      U.clamp(x + r.range(-2, 2), 0, canvas.width),
      U.clamp(y + r.range(-2, 2), 0, canvas.height),
    ]);
    const c = V.Cut.make(canvas, pts, {
      edge: "clean",
      border: 0,
      process: V.cutOpts.process,
      seed: r.int(1, 1e9),
    });
    await V.Lib.add(
      c,
      metaOf(doc, {
        text: w.text.replace(/[^\p{L}\p{N}'-]/gu, ""),
        page: page.label,
      }),
      "word",
    );
    C.flash = {
      pts: V.Cut.rect(w.x * scale, w.y * scale, w.w * scale, w.h * scale),
      t: performance.now(),
    };
    draw();
  }

  /** Автонарезка страницы прямо в библиотеку (используется и из Архива, и из Историй) */
  C.autoCutPage = async (
    doc,
    page,
    n = 6,
    { seed = Date.now(), edge, process } = {},
  ) => {
    const { img } = await V.Src.pageImage(page, 1600);
    const r = U.rng(seed);
    const ids = [];
    const silOn = (edge || V.cutOpts.edge) === "silhouette" && (await V.Sil.check());
    for (const pts of V.Cut.auto(img, n, r)) {
      if (silOn) {
        // автонарезка силуэтами: берём только участки, где модель нашла цельный объект
        const b = V.Cut.bbox(pts), crop = U.canvas(b.w, b.h);
        crop.getContext("2d").drawImage(img, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
        try {
          const { canvas, cover } = await V.Sil.cut(crop, { seed: r.int(1, 1e9) });
          if (canvas && cover > 0.08 && cover < 0.9) ids.push(await V.Lib.add(canvas, metaOf(doc, { page: page.label, silhouette: true }), "cut"));
        } catch (e) { /* участок без объекта — пропускаем */ }
        continue;
      }
      const size = Math.max(V.Cut.bbox(pts).w, V.Cut.bbox(pts).h);
      const e =
        edge ||
        (V.cutOpts.edge === "torn"
          ? r.pick(["torn", "torn", "torn", "clean", "pinking"])
          : V.cutOpts.edge === "silhouette" ? "torn" : V.cutOpts.edge);
      const c = V.Cut.make(img, pts, {
        edge: e,
        border: e === "torn" ? null : V.cutOpts.border ? size * 0.02 : 0,
        process: process || V.cutOpts.process,
        seed: r.int(1, 1e9),
      });
      ids.push(await V.Lib.add(c, metaOf(doc, { page: page.label }), "cut"));
    }
    return ids;
  };
  C.wholePage = async (doc, page) => {
    const { img } = await V.Src.pageImage(page, 1600);
    const w = img.naturalWidth || img.width,
      hh = img.naturalHeight || img.height;
    const c = V.Cut.make(img, V.Cut.rect(0, 0, w, hh), {
      edge: V.cutOpts.edge,
      border: 0,
      process: V.cutOpts.process,
      seed: Date.now(),
    });
    return V.Lib.add(c, metaOf(doc, { page: page.label }), "page");
  };

  /* ---------- открытие документа и страниц ---------- */
  C.openDoc = async (loader, title = "") => {
    busy(true, "Открываю " + (title ? `«${title}»` : "документ") + "…");
    try {
      const doc = await loader();
      C.doc = doc;
      $("#docTitle").textContent = doc.title || "Без названия";
      $("#docMeta").replaceChildren(
        [doc.date, V.Src.label(doc.source)].filter(Boolean).join(" · ") + " ",
        doc.link
          ? h(
              "a",
              { href: doc.link, target: "_blank", rel: "noopener" },
              "в архиве ↗",
            )
          : "",
      );
      const strip = $("#cutPages");
      strip.replaceChildren(
        ...(doc.pages.length > 1
          ? doc.pages.map((p, i) => {
              const im = h("img", {
                alt: "",
                loading: "lazy",
                referrerpolicy: "no-referrer",
                onerror: (e) => (e.target.style.visibility = "hidden"),
              });
              // миниатюры Типографии рисуются лениво
              requestAnimationFrame(() => {
                im.src = typeof p.thumb === "string" ? p.thumb : "";
              });
              return h(
                "button",
                { title: p.label, onclick: () => C.openPage(i) },
                im,
                h("span", {}, p.label),
              );
            })
          : []),
      );
      await C.openPage(0);
    } finally {
      busy(false);
    }
  };
  C.openPage = async (i) => {
    const page = C.doc.pages[i];
    if (!page) return;
    busy(true, "Загружаю скан…");
    try {
      const { img, scale } = await V.Src.pageImage(page, 2000);
      Object.assign(C, {
        page,
        img,
        scale,
        words: null,
        found: [],
        hover: null,
        poly: [],
        drag: null,
      });
      U.$$("#cutPages button").forEach((b, j) =>
        b.classList.toggle("on", j === i),
      );
      const sel = U.$$("#cutPages button")[i];
      if (sel) sel.scrollIntoView({ block: "nearest", inline: "nearest" });
      $("#cutEmpty").hidden = true;
      U.$('[data-tool="words"]').disabled = !page.wordsFn;
      if (C.tool === "words") {
        if (page.wordsFn) loadWords();
        else setTool("rect");
      }
      fit();
    } catch (e) {
      U.toast("Скан не загрузился: " + e.message, "err");
      if (!C.img) {
        $("#cutEmpty").hidden = false;
        $("#cutEmpty p").firstChild.textContent =
          `Скан не загрузился (${e.message}). Выберите другую страницу внизу, другой выпуск в Архиве — или возьмите свежий тираж `;
      }
    } finally {
      busy(false);
    }
  };
  function busy(on, text) {
    const b = $("#cutBusy");
    b.hidden = !on;
    if (text) b.textContent = text;
  }

  async function loadWords() {
    if (!C.page || !C.page.wordsFn) return;
    $("#wInfo").textContent = "Читаю распознанный текст…";
    try {
      C.words = await V.Src.words(C.page);
      $("#wInfo").textContent = C.words.length
        ? `Слов на странице: ${C.words.length}. Наведите и щёлкните, чтобы вырезать.`
        : "Распознанного текста нет.";
      find();
    } catch (e) {
      C.words = [];
      $("#wInfo").textContent = /50\d|404/.test(e.message)
        ? "У этого выпуска нет распознанного текста — режьте рамкой, лассо или углами."
        : "Текст страницы недоступен: " + e.message;
      $("#wCutAll").disabled = true;
    }
    draw();
  }
  function find() {
    const q = $("#wFind").value.trim().toLowerCase();
    C.found =
      q && C.words
        ? C.words.filter((w) => w.text.toLowerCase().includes(q))
        : [];
    if (q && C.words) $("#wInfo").textContent = `Найдено: ${C.found.length}`;
    $("#wCutAll").disabled = !C.found.length;
    draw();
  }

  /* ---------- вид ---------- */
  function resize() {
    const r = cv.parentElement.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = Math.max(1, Math.round(r.height * dpr));
    draw();
  }
  function fit() {
    if (!C.img) return;
    const W = cv.width / dpr,
      H = cv.height / dpr,
      iw = C.img.naturalWidth || C.img.width,
      ih = C.img.naturalHeight || C.img.height;
    const z = Math.min((W - 40) / iw, (H - 40) / ih);
    C.view = { z, x: (W - iw * z) / 2, y: (H - ih * z) / 2 };
    draw();
  }
  function zoomAt(f, sx, sy) {
    const v = C.view,
      nz = U.clamp(v.z * f, 0.05, 8);
    v.x = sx - ((sx - v.x) * nz) / v.z;
    v.y = sy - ((sy - v.y) * nz) / v.z;
    v.z = nz;
    draw();
  }
  const toImg = (sx, sy) => [
    (sx - C.view.x) / C.view.z,
    (sy - C.view.y) / C.view.z,
  ];

  function draw() {
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (!C.img) return;
    const v = C.view;
    ctx.setTransform(dpr * v.z, 0, 0, dpr * v.z, dpr * v.x, dpr * v.y);
    const iw = C.img.naturalWidth || C.img.width,
      ih = C.img.naturalHeight || C.img.height;
    ctx.shadowColor = "rgba(0,0,0,.45)";
    ctx.shadowBlur = 18 / v.z;
    ctx.shadowOffsetY = 6 / v.z;
    ctx.fillStyle = "#eee";
    ctx.fillRect(0, 0, iw, ih);
    ctx.shadowColor = "transparent";
    ctx.drawImage(C.img, 0, 0);
    const lw = 1.6 / v.z;
    // слова
    if (C.tool === "words" && C.words) {
      const s = C.scale;
      ctx.lineWidth = lw;
      ctx.fillStyle = "rgba(31,111,235,.08)";
      ctx.strokeStyle = "rgba(31,111,235,.35)";
      const vx0 = -v.x / v.z,
        vy0 = -v.y / v.z,
        vx1 = vx0 + cv.width / dpr / v.z,
        vy1 = vy0 + cv.height / dpr / v.z;
      for (const w of C.words) {
        const x = w.x * s,
          y = w.y * s;
        if (x > vx1 || y > vy1 || x + w.w * s < vx0 || y + w.h * s < vy0)
          continue;
        ctx.fillRect(x, y, w.w * s, w.h * s);
      }
      ctx.fillStyle = "rgba(215,38,30,.28)";
      ctx.strokeStyle = "#d7261e";
      for (const w of C.found) {
        ctx.fillRect(w.x * s, w.y * s, w.w * s, w.h * s);
        ctx.strokeRect(w.x * s, w.y * s, w.w * s, w.h * s);
      }
      if (C.hover) {
        ctx.lineWidth = lw * 1.6;
        ctx.strokeStyle = "#1f6feb";
        ctx.strokeRect(
          C.hover.x * s,
          C.hover.y * s,
          C.hover.w * s,
          C.hover.h * s,
        );
      }
    }
    // текущее выделение
    const sel =
      C.drag && C.drag.pts
        ? C.drag.pts
        : C.poly.length
          ? C.poly.concat(C.hoverPt ? [C.hoverPt] : [])
          : null;
    if (sel && sel.length > 1) {
      ctx.lineWidth = lw * 1.4;
      ctx.setLineDash([8 / v.z, 5 / v.z]);
      ctx.strokeStyle = "#fff";
      V.Proc.pathPts(ctx, sel);
      ctx.fillStyle = "rgba(215,38,30,.12)";
      ctx.fill();
      ctx.stroke();
      ctx.lineDashOffset = 8 / v.z;
      ctx.strokeStyle = "#d7261e";
      ctx.stroke();
      ctx.setLineDash([]);
      if (C.tool === "poly")
        for (const [px, py] of C.poly) {
          ctx.fillStyle = "#d7261e";
          ctx.fillRect(px - 4 / v.z, py - 4 / v.z, 8 / v.z, 8 / v.z);
        }
    }
    // вспышка после вырезания
    if (C.flash) {
      const age = (performance.now() - C.flash.t) / 600;
      if (age < 1) {
        V.Proc.pathPts(ctx, C.flash.pts);
        ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - age)})`;
        ctx.fill();
        requestAnimationFrame(draw);
      } else C.flash = null;
    }
  }

  /* ---------- ввод ---------- */
  function setTool(t) {
    C.tool = t;
    C.poly = [];
    C.drag = null;
    U.$$("#cutTools .tool").forEach((b) =>
      b.classList.toggle("on", b.dataset.tool === t),
    );
    $("#cutView").classList.toggle("hand", t === "hand");
    $("#wordsBox").hidden = t !== "words";
    if (t === "words" && !C.words) loadWords();
    draw();
  }
  function pos(e) {
    const r = cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }
  function onDown(e) {
    if (!C.img) return;
    cv.setPointerCapture(e.pointerId);
    const [sx, sy] = pos(e);
    const [ix, iy] = toImg(sx, sy);
    if (C.tool === "hand" || spaceDown || e.button === 1 || e.button === 2) {
      C.drag = { pan: true, sx, sy, vx: C.view.x, vy: C.view.y };
      return;
    }
    if (C.tool === "rect") C.drag = { kind: "rect", x0: ix, y0: iy, pts: null };
    else if (C.tool === "lasso") C.drag = { kind: "lasso", pts: [[ix, iy]] };
    else if (C.tool === "poly") {
      if (C.poly.length > 2) {
        const [fx, fy] = C.poly[0];
        if (Math.hypot(fx - ix, fy - iy) * C.view.z < 12) {
          const p = C.poly;
          C.poly = [];
          cutShape(p);
          return;
        }
      }
      C.poly.push([ix, iy]);
      draw();
    } else if (C.tool === "words" && C.hover)
      cutWord(C.hover).catch((er) => U.toast(er.message, "err"));
  }
  function onMove(e) {
    if (!C.img) return;
    const [sx, sy] = pos(e);
    const [ix, iy] = toImg(sx, sy);
    const d = C.drag;
    if (d && d.pan) {
      C.view.x = d.vx + sx - d.sx;
      C.view.y = d.vy + sy - d.sy;
      draw();
      return;
    }
    if (d && d.kind === "rect") {
      const x = Math.min(d.x0, ix),
        y = Math.min(d.y0, iy);
      d.pts = V.Cut.rect(x, y, Math.abs(ix - d.x0), Math.abs(iy - d.y0));
      draw();
    } else if (d && d.kind === "lasso") {
      const last = d.pts[d.pts.length - 1];
      if (Math.hypot(last[0] - ix, last[1] - iy) * C.view.z > 4) {
        d.pts.push([ix, iy]);
        draw();
      }
    } else if (C.tool === "poly" && C.poly.length) {
      C.hoverPt = [ix, iy];
      draw();
    } else if (C.tool === "words" && C.words) {
      const s = C.scale,
        wx = ix / s,
        wy = iy / s;
      const hv =
        C.words.find(
          (w) => wx >= w.x && wx <= w.x + w.w && wy >= w.y && wy <= w.y + w.h,
        ) || null;
      if (hv !== C.hover) {
        C.hover = hv;
        cv.title = hv ? hv.text : "";
        draw();
      }
    }
  }
  function onUp() {
    const d = C.drag;
    C.drag = null;
    if (!d || d.pan) return;
    if (d.pts && d.pts.length >= 3) {
      const bb = V.Cut.bbox(d.pts);
      if (bb.w * C.view.z > 8 && bb.h * C.view.z > 8)
        cutShape(d.pts).catch((er) => U.toast(er.message, "err"));
    }
    draw();
  }

  C.init = () => {
    cv = $("#cutCanvas");
    ctx = cv.getContext("2d");
    new ResizeObserver(resize).observe(cv.parentElement);
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);
    cv.addEventListener("contextmenu", (e) => e.preventDefault());
    cv.addEventListener("dblclick", () => {
      if (C.tool === "poly" && C.poly.length > 2) {
        const p = C.poly;
        C.poly = [];
        cutShape(p);
      }
    });
    cv.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const [sx, sy] = pos(e);
        zoomAt(Math.exp(-e.deltaY * 0.0015), sx, sy);
      },
      { passive: false },
    );
    U.$$("#cutTools .tool").forEach((b) =>
      b.addEventListener("click", () => setTool(b.dataset.tool)),
    );
    U.$$("#cutEdge button").forEach((b) => {
      b.classList.toggle("on", b.dataset.v === V.cutOpts.edge);
      b.addEventListener("click", () => {
        V.cutOpts.edge = b.dataset.v;
        saveOpts();
        U.$$("#cutEdge button").forEach((x) =>
          x.classList.toggle("on", x === b),
        );
      });
    });
    $("#cutBorder").checked = V.cutOpts.border;
    $("#cutBorder").addEventListener("change", (e) => {
      V.cutOpts.border = e.target.checked;
      saveOpts();
    });
    $("#cutProc").value = V.cutOpts.process;
    $("#cutProc").addEventListener("change", (e) => {
      V.cutOpts.process = e.target.value;
      saveOpts();
    });
    $("#cutHQ").checked = V.cutOpts.hq;
    $("#cutHQ").addEventListener("change", (e) => {
      V.cutOpts.hq = e.target.checked;
      saveOpts();
    });
    $("#autoN").addEventListener(
      "input",
      (e) => ($("#autoNOut").textContent = e.target.value),
    );
    $("#autoCut").addEventListener("click", async (e) => {
      if (!C.page) return U.toast("Сначала откройте страницу");
      const b = e.currentTarget;
      b.disabled = true;
      try {
        const ids = await C.autoCutPage(C.doc, C.page, +$("#autoN").value);
        U.toast(`Нарезано: ${ids.length}`, "ok");
      } catch (er) {
        U.toast(er.message, "err");
      } finally {
        b.disabled = false;
      }
    });
    $("#wholePage").addEventListener("click", async () => {
      if (!C.page) return U.toast("Сначала откройте страницу");
      await C.wholePage(C.doc, C.page);
      U.toast("Страница целиком — в библиотеке", "ok");
    });
    $("#wFind").addEventListener("input", U.debounce(find, 150));
    $("#wCutAll").addEventListener("click", async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      const list = C.found.slice(0, 40);
      try {
        for (const w of list) await cutWord(w);
        U.toast(`Вырезано слов: ${list.length}`, "ok");
      } catch (er) {
        U.toast(er.message, "err");
      } finally {
        b.disabled = false;
      }
    });
    $("#zIn").addEventListener("click", () =>
      zoomAt(1.25, cv.width / dpr / 2, cv.height / dpr / 2),
    );
    $("#zOut").addEventListener("click", () =>
      zoomAt(0.8, cv.width / dpr / 2, cv.height / dpr / 2),
    );
    $("#zFit").addEventListener("click", fit);
    $("#cutTypo").addEventListener("click", () => {
      const it = {
        title: "Типография",
        source: "typo",
        seed: Math.floor(Math.random() * 1e6),
        lang: "ru",
        year: 1880 + Math.floor(Math.random() * 60),
      };
      C.openDoc(() => V.Src.byId.typo.open(it), "Типография");
    });
    V.LibUI.mount($("#cutLib"), { title: "Вырезки" });
    document.addEventListener("keydown", (e) => {
      if (
        V.App.tab !== "cutter" ||
        /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)
      )
        return;
      const k = e.key.toLowerCase();
      if (k === " ") {
        spaceDown = true;
        e.preventDefault();
      } else if (k === "r" || k === "к") setTool("rect");
      else if (k === "l" || k === "д") setTool("lasso");
      else if (k === "p" || k === "з") setTool("poly");
      else if ((k === "w" || k === "ц") && C.page && C.page.wordsFn)
        setTool("words");
      else if (k === "h" || k === "р") setTool("hand");
      else if (k === "escape") {
        C.poly = [];
        C.drag = null;
        draw();
      } else if (k === "enter" && C.poly.length > 2) {
        const p = C.poly;
        C.poly = [];
        cutShape(p);
      } else if (k === "backspace" && C.poly.length) {
        C.poly.pop();
        draw();
      } else if (k === "+" || k === "=")
        zoomAt(1.25, cv.width / dpr / 2, cv.height / dpr / 2);
      else if (k === "-") zoomAt(0.8, cv.width / dpr / 2, cv.height / dpr / 2);
      else if (k === "0") fit();
      else if (k === "arrowright" && C.doc)
        C.openPage(C.doc.pages.indexOf(C.page) + 1);
      else if (k === "arrowleft" && C.doc)
        C.openPage(C.doc.pages.indexOf(C.page) - 1);
    });
    document.addEventListener("keyup", (e) => {
      if (e.key === " ") spaceDown = false;
    });
    C.redraw = () => {
      resize();
    };
  };
})(window.V);
