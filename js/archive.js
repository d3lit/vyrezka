/* Раздел «Архив»: поиск по открытым архивам и «Письмо из газет» */
(function (V) {
  "use strict";
  const U = V.U,
    h = U.h,
    $ = U.$;
  const A = (V.Archive = {
    src: U.ls.get("src", "ia"),
    page: 1,
    items: [],
    busy: false,
  });

  function chips() {
    $("#srcChips").replaceChildren(
      ...V.Src.list.map((s) =>
        h(
          "button",
          {
            type: "button",
            class: "chip" + (s.id === A.src ? " on" : ""),
            role: "radio",
            "aria-checked": String(s.id === A.src),
            onclick: () => setSrc(s.id),
          },
          h("b", {}, s.name),
          h("small", {}, s.org + " · " + s.years.join("–")),
        ),
      ),
    );
  }
  function setSrc(id) {
    A.src = id;
    U.ls.set("src", id);
    const s = V.Src.byId[id];
    chips();
    $("#aPreset").replaceChildren(
      ...(s.presets || [["", "—"]]).map(([v, l]) =>
        h("option", { value: v }, l),
      ),
    );
    const langs = s.langs || null;
    $("#aLangWrap").hidden = !langs;
    if (langs)
      $("#aLang").replaceChildren(
        ...langs.map(([v, l]) => h("option", { value: v }, l)),
      );
    $("#aFrom").placeholder = s.years[0];
    $("#aTo").placeholder = s.years[1];
    $("#srcAbout").textContent = s.about;
    if (A.firstPreset && id !== "loc" && s.presets && s.presets.length > 2) {
      A.firstPreset = false;
      const opts = s.presets.filter(
        (p) => p[0] && !["magazines", "newspapers", "murzilka"].includes(p[0]),
      );
      $("#aPreset").value = opts[Math.floor(Math.random() * opts.length)][0];
    }
    A.items = [];
    $("#aResults").replaceChildren();
    $("#aMore").hidden = true;
    search(true);
  }
  function params() {
    const yr = (v) => {
      const n = parseInt(v, 10);
      return n > 1000 && n < 2100 ? n : null;
    };
    return {
      q: $("#aQ").value.trim(),
      preset: $("#aPreset").value,
      lang: $("#aLang").value,
      from: yr($("#aFrom").value),
      to: yr($("#aTo").value),
    };
  }
  async function search(reset) {
    const my = (A.req = (A.req || 0) + 1);
    const s = V.Src.byId[A.src];
    if (reset) {
      A.page = 1;
      A.items = [];
    }
    A.busy = true;
    const box = $("#aResults");
    if (reset)
      box.replaceChildren(
        ...Array.from({ length: 8 }, () => h("div", { class: "skel" })),
      );
    else
      box.append(
        ...Array.from({ length: 4 }, () => h("div", { class: "skel" })),
      );
    $("#aGo").disabled = true;
    try {
      // Поиск по полному тексту в Библиотеке Конгресса бывает долгим — показываем, что мы ждём
      const t0 = Date.now();
      const wait = h("div", { class: "notice wait" }, "");
      const tick = setInterval(() => {
        const sec = Math.round((Date.now() - t0) / 1000);
        if (sec < 3) return;
        if (!wait.isConnected) box.prepend(wait);
        wait.textContent =
          (A.src === "loc"
            ? "Библиотека Конгресса ищет по 20 миллионам страниц"
            : "Архив думает") + ` — ${sec} с…`;
      }, 1000);
      let res;
      try {
        res = await s.search({ ...params(), page: A.page });
      } finally {
        clearInterval(tick);
        wait.remove();
      }
      if (my !== A.req) return; // пришёл ответ на устаревший запрос
      U.$$(".skel", box).forEach((e) => e.remove());
      if (reset && !res.items.length)
        box.append(
          h(
            "div",
            { class: "notice" },
            "Ничего не нашлось. Попробуйте другое слово, подборку или шире годы. Для Библиотеки Конгресса лучше искать по-английски.",
          ),
        );
      A.items.push(...res.items);
      box.append(...res.items.map(card));
      $("#aMore").hidden = !res.more;
      if (reset && res.total)
        $("#srcAbout").textContent =
          s.about + ` Найдено: ${Number(res.total).toLocaleString("ru-RU")}.`;
    } catch (e) {
      if (my !== A.req) return;
      U.$$(".skel", box).forEach((el) => el.remove());
      box.append(
        h(
          "div",
          { class: "notice" },
          h("b", {}, "Архив не ответил. "),
          e.message +
            ". Проверьте интернет или попробуйте позже; Типография работает и без сети.",
        ),
      );
    } finally {
      if (my === A.req) {
        A.busy = false;
        $("#aGo").disabled = false;
      }
    }
  }
  function card(it) {
    const img = h("img", {
      class: "th",
      src: it.thumb,
      alt: "",
      loading: "lazy",
      referrerpolicy: "no-referrer",
    });
    img.onerror = () => {
      img.removeAttribute("src");
      img.style.background =
        "repeating-linear-gradient(45deg,#e6e0d1 0 6px,#efe9db 6px 12px)";
    };
    const c = h(
      "div",
      {
        class: "card",
        tabindex: "0",
        role: "button",
        "aria-label": `Открыть: ${it.title}`,
        onclick: () => open(it),
        onkeydown: (e) => e.key === "Enter" && open(it),
      },
      img,
      h("b", {}, it.title),
      h("small", {}, [it.date, it.subtitle].filter(Boolean).join(" · ")),
      h(
        "div",
        { class: "acts" },
        h(
          "button",
          {
            title: "Нарезать 6 кусков в библиотеку",
            onclick: (e) => {
              e.stopPropagation();
              quickCut(it, e.currentTarget);
            },
          },
          "Нарезать",
        ),
        h(
          "button",
          {
            title: "Взять страницу целиком",
            onclick: (e) => {
              e.stopPropagation();
              quickWhole(it, e.currentTarget);
            },
          },
          "Целиком",
        ),
      ),
    );
    return c;
  }
  async function open(it) {
    V.App.go("cutter");
    try {
      await V.Cutter.openDoc(() => V.Src.byId[it.source].open(it), it.title);
    } catch (e) {
      U.toast("Не удалось открыть: " + e.message, "err");
    }
  }
  async function withBtn(btn, fn) {
    const t = btn.textContent;
    btn.disabled = true;
    btn.textContent = "…";
    try {
      await fn();
    } catch (e) {
      U.toast(e.message, "err");
    } finally {
      btn.disabled = false;
      btn.textContent = t;
    }
  }
  const quickCut = (it, btn) =>
    withBtn(btn, async () => {
      const doc = await V.Src.byId[it.source].open(it);
      const n = (await V.Cutter.autoCutPage(doc, doc.pages[0], 6)).length;
      U.toast(`Нарезано кусков: ${n} — они в библиотеке`, "ok");
    });
  const quickWhole = (it, btn) =>
    withBtn(btn, async () => {
      const doc = await V.Src.byId[it.source].open(it);
      await V.Cutter.wholePage(doc, doc.pages[0]);
      U.toast("Страница добавлена в библиотеку", "ok");
    });

  /* ---------- Письмо из газет ---------- */
  /** Слово, «напечатанное» Типографией, — если в газетах его не нашлось */
  V.typoWord = (word, seed) => {
    const r = U.rng(seed);
    const fam =
      V.Proc.FONTS[
        r.pick([
          "serif",
          "didone",
          "heavy",
          "grotesk",
          "slab",
          "display",
          "russo",
        ])
      ];
    const sz = 96;
    const meas = U.canvas(8, 8).getContext("2d");
    const font = `${r.chance(0.6) ? "700" : "400"} ${sz}px ${fam}`;
    meas.font = font;
    const tw = meas.measureText(word).width;
    const c = U.canvas(tw + sz * 0.5, sz * 1.45),
      x = c.getContext("2d");
    const bgs = [
      ["#ebe4d3", "#1a1712"],
      ["#f6f4ef", "#141210"],
      ["#141210", "#efe9dc"],
      ["#e8dcbc", "#2b1d0e"],
      ["#d7261e", "#fff"],
    ];
    const [bg, fg] = r.pick(bgs);
    x.fillStyle = bg;
    x.fillRect(0, 0, c.width, c.height);
    x.globalAlpha = 0.08;
    x.fillStyle = x.createPattern(V.Proc.noiseTile(128, seed % 9), "repeat");
    x.fillRect(0, 0, c.width, c.height);
    x.globalAlpha = 1;
    x.font = font;
    x.fillStyle = fg;
    x.textBaseline = "middle";
    x.fillText(word, sz * 0.25, c.height / 2 + sz * 0.05);
    const pts = V.Cut.rect(0, 0, c.width, c.height).map(([px, py]) => [
      U.clamp(px + r.range(-4, 4), 0, c.width),
      U.clamp(py + r.range(-3, 3), 0, c.height),
    ]);
    return V.Cut.make(c, pts, { edge: "clean", border: 0, seed });
  };
  async function phrase() {
    const text = $("#phraseIn").value.trim();
    if (!text) {
      U.toast("Напишите фразу");
      return;
    }
    const words = text.split(/\s+/).filter(Boolean).slice(0, 14);
    const out = $("#phraseOut");
    out.replaceChildren();
    const btn = $("#phraseGo");
    btn.disabled = true;
    const ids = [];
    const from = +$("#phFrom").value || null,
      to = +$("#phTo").value || null;
    try {
      // слова ищутся параллельно (по три), но выкладываются по порядку
      const lim = U.limiter(3);
      const slots = words.map((raw) => {
        const w = raw.replace(/[^\p{L}\p{N}'-]/gu, "");
        const slot = h("span", { class: "miss" }, (w || raw) + "…");
        out.append(slot);
        return { w, slot };
      });
      const got = await Promise.all(
        slots.map(({ w, slot }, i) =>
          lim(async () => {
            if (!w) {
              slot.remove();
              return null;
            }
            let res = null;
            if (/^[a-z'-]+$/i.test(w) && w.length > 1) {
              try {
                res = await V.Src.byId.loc.cutWord(w, { from, to });
              } catch (e) {
                res = null;
              }
            }
            const id = res
              ? await V.Lib.add(res.canvas, res.meta, "word")
              : await V.Lib.add(
                  V.typoWord(w, U.hashStr(w + i + Date.now())),
                  { text: w, source: "typo", license: "Типография" },
                  "word",
                );
            slot.replaceWith(
              h("img", {
                src: V.Lib.get(id).url,
                alt: w,
                title: res
                  ? `${res.meta.title}, ${res.meta.date}`
                  : "набрано Типографией",
              }),
            );
            return id;
          }),
        ),
      );
      ids.push(...got.filter(Boolean));
      out.append(
        h(
          "button",
          {
            class: "btn sm primary",
            onclick: () => {
              V.App.go("desk");
              V.Desk.generate({
                style: "ransom",
                phrase: words.join(" "),
                words: ids,
              });
            },
          },
          "Положить на стол",
        ),
      );
    } finally {
      btn.disabled = false;
    }
  }

  A.init = () => {
    chips();
    $("#archForm").addEventListener("submit", (e) => {
      e.preventDefault();
      search(true);
    });
    $("#aPreset").addEventListener("change", () => search(true));
    $("#aMore").addEventListener("click", () => {
      A.page++;
      search(false);
    });
    $("#aFiles").addEventListener("change", async (e) => {
      const files = [...e.target.files];
      e.target.value = "";
      if (!files.length) return;
      V.App.go("cutter");
      try {
        await V.Cutter.openDoc(() => V.Src.fromFiles(files), files[0].name);
      } catch (err) {
        U.toast(err.message, "err");
      }
    });
    $("#phraseGo").addEventListener("click", phrase);
    // для первого показа — случайная подборка, чтобы архив не начинался с одной и той же газеты
    const first = V.Src.byId[A.src] ? A.src : "ia";
    A.firstPreset = true;
    setSrc(first);
  };
})(window.V);
