/* Раздел «Стол»: редактор и аниматор коллажа */
(function (V) {
  "use strict";
  const U = V.U,
    h = U.h,
    $ = U.$,
    S = V.Scene;
  const D = (V.Desk = {
    scene: null,
    sel: null,
    t: 0,
    playing: false,
    scrub: false,
    undo: [],
    redo: [],
    last: "",
    style: U.ls.get("gStyle", "dada"),
    seed: Date.now() % 1e6,
    storyRef: null,
  });
  let cv,
    ctx,
    dpr = 1,
    fitR = { k: 1, ox: 0, oy: 0 },
    drag = null,
    raf = 0,
    lastTs = 0;

  /* ---------- состояние и отмена ---------- */
  const save = U.debounce(() => U.ls.set("scene", D.scene), 400);
  D.commit = () => {
    const now = JSON.stringify(D.scene);
    if (now !== D.last) {
      if (D.last) D.undo.push(D.last);
      if (D.undo.length > 60) D.undo.shift();
      D.redo = [];
      D.last = now;
      save();
    }
  };
  const commitSoon = U.debounce(() => D.commit(), 350);
  function restore(json) {
    D.scene = JSON.parse(json);
    D.last = json;
    if (D.sel && !D.scene.layers.find((L) => L.id === D.sel)) D.sel = null;
    syncTimeline();
    inspector();
    draw();
    save();
  }
  D.doUndo = () => {
    if (!D.undo.length) return;
    D.redo.push(D.last);
    restore(D.undo.pop());
  };
  D.doRedo = () => {
    if (!D.redo.length) return;
    D.undo.push(D.last);
    restore(D.redo.pop());
  };
  D.load = (scene, { storyRef = null } = {}) => {
    D.scene = S.clone(scene);
    D.sel = null;
    D.t = 0;
    D.storyRef = storyRef;
    D.commit();
    syncTimeline();
    inspector();
    draw();
    $("#tToStory").lastChild.textContent = storyRef
      ? " Сохранить в историю"
      : " В историю";
  };
  const selL = () =>
    D.scene && D.sel ? D.scene.layers.find((L) => L.id === D.sel) : null;

  /* ---------- генерация ---------- */
  D.generate = async (o = {}) => {
    // если пока шла подготовка пришёл новый запрос — побеждает последний
    const my = (D.gen = (D.gen || 0) + 1);
    if (!o.pool) {
      if (!D.filling) {
        D.filling = V.Gen.ensurePool(6).finally(() => (D.filling = null));
        D.filling.then(
          (added) =>
            added &&
            U.toast(
              `Библиотека была пустой — Типография нарезала ${added} кусков`,
            ),
        );
      }
      await D.filling;
    }
    if (my !== D.gen) return;
    const style = o.style || D.style;
    if (o.style) setStyle(o.style);
    D.seed = o.seed || Math.floor(Math.random() * 1e9);
    // новый коллаж — уже не правка сцены из истории
    D.storyRef = null;
    $("#tToStory").lastChild.textContent = " В историю";
    const scene = V.Gen.compose({
      style,
      seed: D.seed,
      count: +$("#gCount").value || 9,
      aspect: $("#gAspect").value,
      palette: $("#gPal").value,
      phrase: o.phrase != null ? o.phrase : $("#gPhrase").value,
      words: o.words,
      pool: o.pool,
    });
    D.scene = scene;
    D.sel = null;
    D.t = 0;
    D.commit();
    syncTimeline();
    inspector();
    play(true);
  };
  function setStyle(s) {
    D.style = s;
    U.ls.set("gStyle", s);
    U.$$("#genStyles .style-btn").forEach((b) =>
      b.classList.toggle("on", b.dataset.s === s),
    );
  }

  /* ---------- отрисовка ---------- */
  function resize() {
    const r = cv.parentElement.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = Math.max(1, Math.round(r.height * dpr));
    draw();
  }
  function computeFit() {
    const W = cv.width / dpr,
      H = cv.height / dpr,
      pad = W < 500 ? 12 : 28;
    const k = Math.min((W - pad * 2) / D.scene.w, (H - pad * 2) / D.scene.h);
    fitR = { k, ox: (W - D.scene.w * k) / 2, oy: (H - D.scene.h * k) / 2 };
  }
  function draw() {
    if (!ctx || !D.scene || cv.width < 40 || cv.height < 40) return;
    computeFit();
    const { k, ox, oy } = fitR;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.shadowColor = "rgba(0,0,0,.5)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = "#000";
    ctx.fillRect(ox, oy, D.scene.w * k, D.scene.h * k);
    ctx.shadowColor = "transparent";
    const still = !(D.playing || D.scrub);
    S.render(ctx, D.scene, D.t, ox, oy, D.scene.w * k, D.scene.h * k, {
      still,
      res: Math.min(1.5, k * dpr),
    });
    // рамка выделения
    const L = selL();
    if (L && still) {
      const d = S.dims(L),
        s = L.scale || 1;
      ctx.save();
      ctx.translate(ox + L.x * k, oy + L.y * k);
      ctx.rotate(((L.rot || 0) * Math.PI) / 180);
      const w = d.w * s * k,
        hh = d.h * s * k;
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(-w / 2, -hh / 2, w, hh);
      ctx.strokeStyle = "#d7261e";
      ctx.lineDashOffset = 6;
      ctx.strokeRect(-w / 2, -hh / 2, w, hh);
      ctx.setLineDash([]);
      ctx.fillStyle = "#d7261e";
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2, hh / 2, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  function loop(ts) {
    raf = 0;
    if (!D.playing) return;
    const dt = lastTs ? (ts - lastTs) / 1000 : 0;
    lastTs = ts;
    D.t += dt;
    const dur = D.scene.anim.dur || 6;
    if (D.t > dur + 0.6) D.t = 0;
    syncTime();
    draw();
    raf = requestAnimationFrame(loop);
  }
  function play(on) {
    D.playing = on == null ? !D.playing : on;
    if (D.playing) {
      D.scrub = false;
      if (D.t >= (D.scene.anim.dur || 6)) D.t = 0;
      lastTs = 0;
      if (!raf && V.App.tab === "desk") raf = requestAnimationFrame(loop);
    }
    $("#tPlay").replaceChildren(V.svgUse(D.playing ? "i-pause" : "i-play"));
    $("#tPlay").setAttribute(
      "aria-label",
      D.playing ? "Пауза" : "Воспроизвести",
    );
    draw();
  }
  D.play = play;
  D.onShow = () => {
    resize();
    if (D.playing && !raf) {
      lastTs = 0;
      raf = requestAnimationFrame(loop);
    }
  };
  function syncTime() {
    const dur = D.scene.anim.dur || 6;
    $("#tScrub").value = String(Math.round((Math.min(D.t, dur) / dur) * 1000));
    $("#tTime").textContent = D.t.toFixed(1) + " с";
  }
  function syncTimeline() {
    $("#tDur").value = D.scene.anim.dur || 6;
    $("#tAnim").value = D.scene.anim.style || "still";
    $("#gAspect").value = D.scene.aspect;
    syncTime();
  }

  /* ---------- мышь и клавиатура на сцене ---------- */
  const toScene = (e) => {
    const r = cv.getBoundingClientRect();
    return [
      (e.clientX - r.left - fitR.ox) / fitR.k,
      (e.clientY - r.top - fitR.oy) / fitR.k,
    ];
  };
  function stopPreview() {
    if (D.playing) play(false);
    D.scrub = false;
  }
  function onDown(e) {
    if (!D.scene) return;
    cv.focus();
    stopPreview();
    const [px, py] = toScene(e);
    const L = selL();
    if (L) {
      const d = S.dims(L),
        s = L.scale || 1,
        a = ((L.rot || 0) * Math.PI) / 180;
      const cx = (d.w * s) / 2,
        cy = (d.h * s) / 2;
      const hx = L.x + cx * Math.cos(a) - cy * Math.sin(a),
        hy = L.y + cx * Math.sin(a) + cy * Math.cos(a);
      if (Math.hypot(px - hx, py - hy) * fitR.k < 16) {
        drag = {
          mode: "xf",
          a0: Math.atan2(py - L.y, px - L.x),
          d0: Math.hypot(px - L.x, py - L.y),
          rot0: L.rot || 0,
          s0: s,
        };
        cv.setPointerCapture(e.pointerId);
        return;
      }
    }
    const hit = S.hit(D.scene, px, py);
    D.sel = hit ? hit.id : null;
    if (hit) {
      drag = { mode: "move", dx: px - hit.x, dy: py - hit.y };
      cv.setPointerCapture(e.pointerId);
    }
    inspector();
    draw();
  }
  function onMove(e) {
    const L = selL();
    if (!drag || !L) {
      if (D.scene && !drag)
        cv.style.cursor = S.hit(D.scene, ...toScene(e)) ? "move" : "default";
      return;
    }
    const [px, py] = toScene(e);
    if (drag.mode === "move") {
      L.x = px - drag.dx;
      L.y = py - drag.dy;
    } else {
      const a = Math.atan2(py - L.y, px - L.x),
        dd = Math.hypot(px - L.x, py - L.y);
      let rot = drag.rot0 + ((a - drag.a0) * 180) / Math.PI;
      if (e.shiftKey) rot = Math.round(rot / 15) * 15;
      L.rot = Math.round(rot * 10) / 10;
      L.scale = U.clamp(drag.s0 * (dd / Math.max(1, drag.d0)), 0.05, 12);
    }
    draw();
    inspectorValues();
  }
  function onUp() {
    if (drag) {
      drag = null;
      D.commit();
    }
  }
  D.addLayer = (L) => {
    D.scene.layers.push(L);
    D.sel = L.id;
    D.commit();
    inspector();
    draw();
  };
  D.addScrap = (id, x, y) => {
    const m = Math.min(D.scene.w, D.scene.h);
    const sc = V.Lib.get(id);
    const size = sc && sc.kind === "word" ? m * 0.2 : m * 0.38;
    D.addLayer(
      S.scrapLayer(id, {
        x: x == null ? D.scene.w / 2 + (Math.random() - 0.5) * 80 : x,
        y: y == null ? D.scene.h / 2 + (Math.random() - 0.5) * 60 : y,
        size,
        rot: (Math.random() - 0.5) * 16,
      }),
    );
  };
  function del() {
    const L = selL();
    if (!L) return;
    D.scene.layers = D.scene.layers.filter((x) => x !== L);
    D.sel = null;
    D.commit();
    inspector();
    draw();
  }
  function dup() {
    const L = selL();
    if (!L) return;
    const c = JSON.parse(JSON.stringify(L));
    c.id = "l_" + U.uid();
    c.x += 24;
    c.y += 24;
    D.addLayer(c);
  }
  function z(dir) {
    const L = selL();
    if (!L) return;
    const arr = D.scene.layers,
      i = arr.indexOf(L);
    arr.splice(i, 1);
    if (dir === "top") arr.push(L);
    else if (dir === "bottom") arr.unshift(L);
    else arr.splice(U.clamp(i + dir, 0, arr.length), 0, L);
    D.commit();
    inspector();
    draw();
  }
  function onKey(e) {
    if (
      V.App.tab !== "desk" ||
      /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)
    )
      return;
    const mod = e.ctrlKey || e.metaKey,
      k = e.key.toLowerCase();
    if (mod && (k === "z" || k === "я")) {
      e.preventDefault();
      e.shiftKey ? D.doRedo() : D.doUndo();
      return;
    }
    if (mod && (k === "y" || k === "н")) {
      e.preventDefault();
      D.doRedo();
      return;
    }
    if (mod && (k === "d" || k === "в")) {
      e.preventDefault();
      dup();
      return;
    }
    if (k === " ") {
      e.preventDefault();
      play();
      return;
    }
    const L = selL();
    if (!L) return;
    const step = e.shiftKey ? 10 : 1;
    if (k === "delete" || k === "backspace") {
      e.preventDefault();
      del();
    } else if (k === "arrowleft") {
      L.x -= step;
      e.preventDefault();
    } else if (k === "arrowright") {
      L.x += step;
      e.preventDefault();
    } else if (k === "arrowup") {
      L.y -= step;
      e.preventDefault();
    } else if (k === "arrowdown") {
      L.y += step;
      e.preventDefault();
    } else if (k === "]" || k === "ъ") z(1);
    else if (k === "[" || k === "х") z(-1);
    else if (k === "escape") {
      D.sel = null;
      inspector();
    } else return;
    draw();
    inspectorValues();
    commitSoon();
  }

  /* ---------- инспектор ---------- */
  const BLENDS = [
    ["normal", "обычное"],
    ["multiply", "умножение"],
    ["screen", "осветление"],
    ["overlay", "перекрытие"],
    ["difference", "разница"],
    ["luminosity", "яркость"],
    ["color-burn", "затемнение основы"],
  ];
  const TSTYLES = [
    ["ransom", "анонимка"],
    ["headline", "газетный заголовок"],
    ["label", "машинка"],
    ["stencil", "трафарет"],
    ["hand", "от руки"],
    ["poster", "плакат"],
    ["serif", "старинная антиква"],
    ["bubble", "облачко комикса"],
    ["burst", "взрыв «БАМ!»"],
    ["caption", "плашка комикса"],
  ];
  const SHAPES = [
    ["circle", "круг"],
    ["rect", "балка"],
    ["tri", "треугольник"],
    ["ring", "кольцо"],
    ["half", "холм"],
    ["arrow", "стрелка"],
    ["frame", "рамка кадра"],
  ];
  const fill = (el, ...kids) =>
    el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false));
  let valueSyncers = [];
  function change(fn, { redraw = true, rebuild = false } = {}) {
    return (v) => {
      fn(v);
      if (redraw) draw();
      if (rebuild) inspector();
      commitSoon();
    };
  }
  function slider(
    label,
    get,
    set,
    min,
    max,
    step = 0.01,
    fmt = (v) => (+v).toFixed(step < 1 ? 2 : 0),
  ) {
    const out = h("output", {}, fmt(get()));
    const inp = h("input", {
      type: "range",
      min,
      max,
      step,
      value: get(),
      "aria-label": label,
    });
    inp.addEventListener("input", () => {
      set(+inp.value);
      out.textContent = fmt(inp.value);
    });
    valueSyncers.push(() => {
      inp.value = get();
      out.textContent = fmt(get());
    });
    return h("label", { class: "slider" }, h("span", {}, label), inp, out);
  }
  function select(label, opts, get, set) {
    const s = h(
      "select",
      { "aria-label": label },
      opts.map(([v, l]) => h("option", { value: v }, l)),
    );
    s.value = get();
    s.addEventListener("change", () => set(s.value));
    return h("label", { class: "field" }, h("span", {}, label), s);
  }
  function check(label, get, set) {
    const c = h("input", { type: "checkbox" });
    c.checked = !!get();
    c.addEventListener("change", () => set(c.checked));
    return h("label", { class: "check" }, c, label);
  }
  function color(label, get, set) {
    const c = h("input", {
      type: "color",
      value: get() || "#000000",
      "aria-label": label,
    });
    c.addEventListener("input", () => set(c.value));
    return h("label", { class: "insp-row" }, c, h("span", {}, label));
  }
  function inspectorValues() {
    valueSyncers.forEach((f) => f());
  }
  function inspector() {
    const el = $("#inspector");
    valueSyncers = [];
    const sc = D.scene;
    if (!sc) {
      fill(el);
      return;
    }
    const L = selL();
    if (!L) {
      fill(
        el,
        h("h2", {}, "Сцена"),
        select(
          "Бумага-основа",
          Object.entries(V.Proc.PAPERS).map(([k, p]) => [k, p.label]),
          () => sc.bg.type,
          change((v) => (sc.bg.type = v)),
        ),
        check(
          "свой цвет основы",
          () => !!sc.bg.color,
          change((v) => (sc.bg.color = v ? "#efe6d0" : null), {
            rebuild: true,
          }),
        ),
        sc.bg.color
          ? color(
              "цвет основы",
              () => sc.bg.color,
              change((v) => (sc.bg.color = v)),
            )
          : null,
        h("h2", {}, "Эффекты"),
        slider(
          "Зерно",
          () => sc.fx.grain,
          change((v) => (sc.fx.grain = v)),
          0,
          1,
        ),
        slider(
          "Растр",
          () => sc.fx.halftone,
          change((v) => (sc.fx.halftone = v)),
          0,
          1,
        ),
        slider(
          "Ксерокс",
          () => sc.fx.xerox,
          change((v) => (sc.fx.xerox = v)),
          0,
          1,
        ),
        slider(
          "Сепия",
          () => sc.fx.sepia,
          change((v) => (sc.fx.sepia = v)),
          0,
          1,
        ),
        slider(
          "Контраст",
          () => sc.fx.contrast,
          change((v) => (sc.fx.contrast = v)),
          -0.5,
          1,
        ),
        slider(
          "Виньетка",
          () => sc.fx.vignette,
          change((v) => (sc.fx.vignette = v)),
          0,
          1,
        ),
        slider(
          "Тонировка",
          () => sc.fx.tintAmt,
          change((v) => (sc.fx.tintAmt = v)),
          0,
          1,
        ),
        color(
          "цвет тонировки",
          () => sc.fx.tint,
          change((v) => (sc.fx.tint = v)),
        ),
        h("h2", {}, "Движение сцены"),
        select(
          "Кадров в секунду",
          [
            ["0", "плавно"],
            ["6", "6 — дёргано"],
            ["8", "8 — стоп-моушен"],
            ["12", "12 — мультфильм"],
            ["24", "24 — кино"],
          ],
          () => String(sc.anim.fps || 0),
          change((v) => (sc.anim.fps = +v)),
        ),
        select(
          "Камера",
          [
            ["none", "стоит"],
            ["zoomIn", "наезд"],
            ["zoomOut", "отъезд"],
            ["panL", "панорама влево"],
            ["panR", "панорама вправо"],
            ["drift", "плывёт"],
          ],
          () => sc.anim.camera || "none",
          change((v) => (sc.anim.camera = v)),
        ),
        slider(
          "Сила камеры",
          () => (sc.anim.camAmt == null ? 0.5 : sc.anim.camAmt),
          change((v) => (sc.anim.camAmt = v)),
          0,
          1.5,
        ),
        slider(
          "Тряска",
          () => sc.anim.shake || 0,
          change((v) => (sc.anim.shake = v)),
          0,
          1,
        ),
        h("h2", {}, `Слои · ${sc.layers.length}`),
        h(
          "ul",
          { class: "layers" },
          sc.layers
            .slice()
            .reverse()
            .map((x) =>
              h(
                "li",
                {},
                h(
                  "button",
                  {
                    onclick: () => {
                      D.sel = x.id;
                      inspector();
                      draw();
                    },
                  },
                  layerName(x),
                ),
              ),
            ),
        ),
        h(
          "p",
          { class: "muted small" },
          "Перетащите вырезку из библиотеки на коврик. Тяните за красный уголок — поворот и масштаб (с Shift — шаг 15°). ",
          h("span", { class: "kbd" }, "Пробел"),
          " — смотреть, ",
          h("span", { class: "kbd" }, "Del"),
          " — убрать, ",
          h("span", { class: "kbd" }, "[ ]"),
          " — выше/ниже.",
        ),
      );
      return;
    }
    const thumb = h("div", { class: "insp-thumb" });
    if (L.type === "scrap" && V.Lib.get(L.scrapId))
      thumb.append(h("img", { src: V.Lib.get(L.scrapId).url, alt: "" }));
    else if (L.type === "text") thumb.append(S.textSource(L).canvas);
    const m = (V.Lib.get(L.scrapId) || {}).meta || {};
    fill(
      el,
      h("h2", {}, layerName(L)),
      thumb,
      L.type === "scrap" && (m.title || m.date)
        ? h(
            "p",
            { class: "muted small" },
            [m.title, m.date, m.license].filter(Boolean).join(" · "),
          )
        : null,
      h(
        "div",
        { class: "insp-actions" },
        h(
          "button",
          {
            class: "iconbtn",
            title: "Копия (Ctrl+D)",
            "aria-label": "Копия",
            onclick: dup,
          },
          V.svgUse("i-copy"),
        ),
        h(
          "button",
          {
            class: "iconbtn",
            title: "Наверх",
            "aria-label": "Наверх",
            onclick: () => z("top"),
          },
          "⤒",
        ),
        h(
          "button",
          {
            class: "iconbtn",
            title: "Вниз",
            "aria-label": "Вниз",
            onclick: () => z("bottom"),
          },
          "⤓",
        ),
        h(
          "button",
          {
            class: "iconbtn",
            title: "Удалить (Del)",
            "aria-label": "Удалить",
            onclick: del,
          },
          V.svgUse("i-trash"),
        ),
      ),
      L.type === "text" ? textFields(L) : null,
      L.type === "shape"
        ? h(
            "div",
            {},
            select(
              "Фигура",
              SHAPES,
              () => L.shape,
              change((v) => (L.shape = v)),
            ),
            color(
              "цвет",
              () => L.color,
              change((v) => (L.color = v)),
            ),
          )
        : null,
      slider(
        "Масштаб",
        () => L.scale || 1,
        change((v) => (L.scale = v)),
        0.05,
        4,
      ),
      slider(
        "Поворот",
        () => L.rot || 0,
        change((v) => (L.rot = v)),
        -180,
        180,
        1,
      ),
      slider(
        "Прозрачн.",
        () => (L.opacity == null ? 1 : L.opacity),
        change((v) => (L.opacity = v)),
        0.05,
        1,
      ),
      h(
        "div",
        { class: "row" },
        check(
          "тень",
          () => L.shadow,
          change((v) => (L.shadow = v)),
        ),
        check(
          "отразить",
          () => L.flip,
          change((v) => (L.flip = v)),
        ),
      ),
      select(
        "Наложение",
        BLENDS,
        () => L.blend || "normal",
        change((v) => (L.blend = v)),
      ),
      h("h2", {}, "Анимация слоя"),
      select(
        "Появление",
        Object.entries(V.Anim.IN),
        () => L.anim.in || "none",
        change((v) => (L.anim.in = v)),
      ),
      select(
        "Движение",
        Object.entries(V.Anim.LOOP),
        () => L.anim.loop || "none",
        change((v) => (L.anim.loop = v)),
      ),
      slider(
        "Задержка",
        () => L.anim.delay || 0,
        change((v) => (L.anim.delay = v)),
        0,
        20,
        0.05,
        (v) => (+v).toFixed(2) + "с",
      ),
      slider(
        "Длит.",
        () => L.anim.dur || 0.8,
        change((v) => (L.anim.dur = v)),
        0.1,
        5,
        0.05,
        (v) => (+v).toFixed(2) + "с",
      ),
      slider(
        "Сила",
        () => (L.anim.k == null ? 1 : L.anim.k),
        change((v) => (L.anim.k = v)),
        0,
        3,
      ),
      h(
        "button",
        {
          class: "btn sm wide",
          onclick: () => {
            D.t = Math.max(0, (L.anim.delay || 0) - 0.3);
            play(true);
          },
        },
        "Показать анимацию",
      ),
    );
  }
  function textFields(L) {
    const ta = h("textarea", { rows: 2 }, L.text);
    ta.addEventListener(
      "input",
      change(() => (L.text = ta.value || " ")),
    );
    return h(
      "div",
      {},
      h("label", { class: "field" }, h("span", {}, "Текст"), ta),
      select(
        "Стиль надписи",
        TSTYLES,
        () => L.tstyle,
        change((v) => {
          L.tstyle = v;
          L.shadow = v === "ransom" || v === "label";
        }),
      ),
      slider(
        "Кегль",
        () => L.fontSize,
        change((v) => (L.fontSize = v)),
        14,
        200,
        1,
      ),
      slider(
        "Ширина",
        () => L.maxW || 900,
        change((v) => (L.maxW = v)),
        120,
        2000,
        10,
      ),
      color(
        "цвет букв",
        () => L.color || "#141210",
        change((v) => (L.color = v)),
      ),
      check(
        "своя подложка",
        () => !!L.bg,
        change((v) => (L.bg = v ? "#f7d548" : null), { rebuild: true }),
      ),
      L.bg
        ? color(
            "цвет подложки",
            () => L.bg,
            change((v) => (L.bg = v)),
          )
        : null,
      h(
        "button",
        {
          class: "btn sm wide",
          onclick: change(() => (L.seed = Math.floor(Math.random() * 1e5))),
        },
        "Перетасовать буквы",
      ),
    );
  }
  function layerName(L) {
    if (L.type === "text") return "Надпись: " + String(L.text).slice(0, 22);
    if (L.type === "shape")
      return "Фигура: " + (SHAPES.find((s) => s[0] === L.shape) || ["", ""])[1];
    if (L.type === "tape") return "Скотч";
    const m = (V.Lib.get(L.scrapId) || {}).meta || {};
    return (
      (m.text ? `Слово «${m.text}»` : "Вырезка") +
      (m.title ? " · " + String(m.title).slice(0, 18) : "")
    );
  }

  /* ---------- экспорт ---------- */
  function renderAt(c2, t, w, hh) {
    S.render(c2, D.scene, t, 0, 0, w, hh, { res: w / D.scene.w });
  }
  function progressDialog(title) {
    const bar = h("i");
    let cancelled = false;
    const ctl = new AbortController();
    V.App.dialog(
      h(
        "div",
        {},
        h("h3", {}, title),
        h("div", { class: "progress" }, bar),
        h(
          "p",
          { class: "muted" },
          "Не переключайте вкладку браузера, пока идёт запись.",
        ),
        h(
          "div",
          { class: "foot" },
          h(
            "button",
            {
              class: "btn",
              value: "cancel",
              onclick: () => {
                cancelled = true;
                ctl.abort();
              },
            },
            "Отмена",
          ),
        ),
      ),
    );
    return {
      set: (p) => (bar.style.width = Math.round(p * 100) + "%"),
      signal: ctl.signal,
      done: () => V.App.closeDialog(),
      get cancelled() {
        return cancelled;
      },
    };
  }
  D.exportPng = () => {
    const k = Math.min(2, 2400 / Math.max(D.scene.w, D.scene.h));
    V.Export.png(
      (c2, w, hh) =>
        S.render(c2, D.scene, D.playing ? D.t : 99, 0, 0, w, hh, {
          still: !D.playing,
          res: k,
        }),
      Math.round(D.scene.w * k),
      Math.round(D.scene.h * k),
      "kollazh.png",
    );
  };
  D.exportGif = async () => {
    play(false);
    const w =
      D.scene.w >= D.scene.h ? 560 : Math.round((560 * D.scene.w) / D.scene.h);
    const hh = Math.round((w * D.scene.h) / D.scene.w);
    const pd = progressDialog("Склеиваю GIF…");
    try {
      const blob = await V.Export.gif({
        render: renderAt,
        duration: D.scene.anim.dur || 6,
        w,
        h: hh,
        fps: D.scene.anim.fps > 0 ? Math.min(12, D.scene.anim.fps) : 12,
        onProgress: pd.set,
        signal: pd.signal,
      });
      U.download(blob, "kollazh.gif");
      U.toast(`GIF готов: ${(blob.size / 1048576).toFixed(1)} МБ`, "ok");
    } catch (e) {
      if (!pd.cancelled) U.toast(e.message, "err");
    } finally {
      pd.done();
    }
  };
  D.exportVideo = async () => {
    play(false);
    const k = Math.min(1.5, 1920 / Math.max(D.scene.w, D.scene.h));
    const w = Math.round((D.scene.w * k) / 2) * 2,
      hh = Math.round((D.scene.h * k) / 2) * 2;
    const pd = progressDialog("Записываю видео…");
    try {
      const { blob, ext } = await V.Export.video({
        render: renderAt,
        duration: (D.scene.anim.dur || 6) + 0.5,
        w,
        h: hh,
        fps: 30,
        onProgress: pd.set,
        signal: pd.signal,
      });
      U.download(blob, "kollazh." + ext);
      U.toast("Видео сохранено (" + ext.toUpperCase() + ")", "ok");
    } catch (e) {
      if (!pd.cancelled) U.toast(e.message, "err");
    } finally {
      pd.done();
    }
  };

  D.init = () => {
    cv = $("#stageCanvas");
    ctx = cv.getContext("2d");
    new ResizeObserver(resize).observe(cv.parentElement);
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);
    cv.addEventListener("dblclick", () => {
      const L = selL();
      if (L && L.type === "text") {
        const ta = $("#inspector textarea");
        if (ta) ta.focus();
      }
    });
    document.addEventListener("keydown", onKey);
    const stage = $("#stage");
    stage.addEventListener("dragover", (e) => {
      if (e.dataTransfer.types.includes("text/x-scrap")) {
        e.preventDefault();
        stage.classList.add("drop");
      }
    });
    stage.addEventListener("dragleave", () => stage.classList.remove("drop"));
    stage.addEventListener("drop", (e) => {
      stage.classList.remove("drop");
      const id = e.dataTransfer.getData("text/x-scrap");
      if (!id) return;
      e.preventDefault();
      const [x, y] = toScene(e);
      D.addScrap(id, x, y);
    });
    // генератор
    $("#genStyles").replaceChildren(
      ...Object.entries(V.Gen.STYLES).map(([k, s]) =>
        h(
          "button",
          {
            class: "style-btn" + (k === D.style ? " on" : ""),
            dataset: { s: k },
            onclick: () => {
              setStyle(k);
              D.generate();
            },
          },
          h("b", {}, s.label),
          h("small", {}, s.hint),
        ),
      ),
    );
    $("#gPal").replaceChildren(
      ...Object.entries(V.Gen.PALETTES).map(([k, p]) =>
        h("option", { value: k }, p.label),
      ),
    );
    $("#gGo").addEventListener("click", () => D.generate());
    $("#gDice").addEventListener("click", () => D.generate());
    $("#gAspect").addEventListener("change", (e) => {
      S.setAspect(D.scene, e.target.value);
      D.commit();
      draw();
    });
    $("#addText").addEventListener("click", () =>
      D.addLayer(
        S.textLayer($("#gPhrase").value || "НОВОСТИ", {
          x: D.scene.w / 2,
          y: D.scene.h / 2,
          fontSize: Math.min(D.scene.w, D.scene.h) * 0.07,
          maxW: D.scene.w * 0.7,
          rot: -3,
        }),
      ),
    );
    $("#addShape").addEventListener("click", () => {
      const m = Math.min(D.scene.w, D.scene.h) * 0.35;
      D.addLayer(
        S.shapeLayer("circle", {
          x: D.scene.w / 2,
          y: D.scene.h / 2,
          w: m,
          h: m,
          color: "#d7261e",
        }),
      );
    });
    $("#addTape").addEventListener("click", () =>
      D.addLayer(S.tapeLayer({ x: D.scene.w / 2, y: D.scene.h / 2, rot: -20 })),
    );
    V.LibUI.mount($("#deskLib"), {
      title: "Библиотека",
      onPick: (id) => D.addScrap(id),
      hint: "Пусто. Нажмите «Собрать коллаж» — Типография нарежет газет — или откройте Архив.",
    });
    // таймлайн
    $("#tAnim").replaceChildren(
      ...Object.entries(V.Anim.STYLES).map(([k, l]) =>
        h("option", { value: k }, l),
      ),
    );
    $("#tAnim").addEventListener("change", (e) => {
      V.Anim.apply(D.scene, e.target.value, Date.now());
      D.commit();
      syncTimeline();
      inspector();
      D.t = 0;
      play(true);
    });
    $("#tPlay").addEventListener("click", () => play());
    $("#tScrub").addEventListener("input", (e) => {
      if (D.playing) play(false);
      D.scrub = true;
      D.t = (+e.target.value / 1000) * (D.scene.anim.dur || 6);
      syncTime();
      draw();
    });
    $("#tDur").addEventListener("change", (e) => {
      D.scene.anim.dur = U.clamp(+e.target.value || 6, 1, 60);
      D.commit();
      syncTime();
    });
    $("#tUndo").addEventListener("click", D.doUndo);
    $("#tRedo").addEventListener("click", D.doRedo);
    $("#tPng").addEventListener("click", D.exportPng);
    $("#tGif").addEventListener("click", D.exportGif);
    $("#tVideo").addEventListener("click", D.exportVideo);
    $("#tToStory").addEventListener("click", () => {
      if (D.storyRef != null) {
        V.Story.replaceScene(D.storyRef, D.scene);
        U.toast("Сцена в истории обновлена", "ok");
      } else {
        V.Story.addScene(D.scene);
        U.toast(
          "Коллаж добавлен в историю — смотрите во вкладке «Истории»",
          "ok",
        );
      }
    });
    // восстановить прошлый коллаж
    const saved = U.ls.get("scene", null);
    if (saved && saved.layers) D.load(saved);
    else D.load(S.create("16:9"));
  };
  D.firstRun = async () => {
    if (D.gen || (D.scene && D.scene.layers.length)) return;
    await D.generate();
  };
})(window.V);
