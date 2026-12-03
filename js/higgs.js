/* Higgsfield — дорисовать сценам иллюстрации в стиле газетной гравюры.
   Безлимит Higgsfield работает в Claude chat и Cowork (в Claude Code и по API его нет), поэтому «Вырезка» не ходит
   в Higgsfield сама: она собирает пакет — текст запроса для Claude chat с подключённым Higgsfield и портреты актёров, —
   а готовые картинки (vz-scene-01.png…) принимает обратно и вставляет в свои сцены с пометкой «ИИ». */
(function (V) {
  "use strict";
  const U = V.U;
  const Hf = (V.Higgs = {});
  Hf.REF = "https://higgsfield.ai?fpr=den-901ad0";
  Hf.MODEL = "nano_banana_pro";

  const MOOD = {
    calm: "calm, quiet composition",
    joy: "light, lively, sunny",
    tense: "dramatic, hard shadows",
    chaos: "dynamic, crowded, motion",
    mystery: "foggy, mysterious, night",
    sad: "melancholic, empty, winter light",
  };
  const pad = (n) => String(n).padStart(2, "0");
  // имена файлов — латиницей: кириллица в имени скачиваемого файла теряется в части браузеров
  const TR = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya" };
  const slug = (s) =>
    String(s || "actor")
      .toLowerCase()
      .replace(/[а-яё]/g, (c) => TR[c] ?? c)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40)
      .replace(/-+$/, "") || "actor";
  Hf.sceneFile = (i) => `vz-scene-${pad(i + 1)}.png`;

  /** Год, в который «напечатана» иллюстрация: середина диапазона истории */
  function yearOf(st) {
    const y = st.years || [];
    if (y[0] && y[1]) return Math.round((+y[0] + +y[1]) / 2);
    const m = String(st.title || "").match(/\b(1[89]\d\d)\b/);
    return m ? +m[1] : 1926;
  }

  /** Сцены, которым нужна иллюстрация: все по умолчанию */
  Hf.pack = (st) => {
    if (!st || !st.scenes || !st.scenes.length)
      throw new Error("Сначала соберите историю");
    const year = yearOf(st);
    const ar = st.aspect || "16:9";
    const cast = (st.cast || []).filter((c) => c.scrap && V.Lib.get(c.scrap));
    const actorFile = (c) => `vz-actor-${slug(c.name)}.png`;
    const lines = st.scenes.map((sc, i) => {
      const who = (sc.castIds || [])
        .map((id) => cast.find((c) => c.id === id))
        .filter(Boolean);
      const subject = String(sc.full || sc.caption || "")
        .replace(/\s+/g, " ")
        .trim();
      const kw = (sc.kw || []).join(", ");
      return [
        `${i + 1}. **${Hf.sceneFile(i)}**`,
        `   Сюжет (переведи на английский): ${subject}`,
        kw ? `   Ключевые слова: ${kw}` : "",
        sc.place ? `   Место: ${sc.place}` : "",
        `   Настроение: ${MOOD[sc.mood] || "documentary"}`,
        who.length
          ? `   В кадре: ${who.map((c) => `${c.name} — возьми ${actorFile(c)} как image_references, чтобы герой был похож`).join("; ")}`
          : "",
      ]
        .filter(Boolean)
        .join("\n");
    });
    const md = `# Пакет для Higgsfield — «${st.title || "История"}»

Вставьте всё, что ниже черты, в **Claude chat** или **Cowork** с подключённым коннектором Higgsfield. Портреты актёров (файлы vz-actor-*.png) приложите к тому же сообщению, если они есть. Готовые картинки скачайте и загрузите в «Вырезку» кнопкой «Вернуть картинки» — имена файлов должны остаться vz-scene-01.png, vz-scene-02.png…

Нет Higgsfield? ${Hf.REF} (партнёрская ссылка)

---

Сгенерируй в Higgsfield ${st.scenes.length} иллюстраций для документального коллажа из старых газет — по одной на сцену из списка ниже.

Правила:
- модель ${Hf.MODEL}, разрешение 2k, соотношение сторон ${ar};
- плати из безлимита (use_unlim: true); если безлимит эту модель не покрывает — спроси меня, кредиты не трать;
- запускай пачкой (generate_image_batch), потом покажи все результаты одним списком;
- для каждой сцены составь английский промпт по шаблону ниже, подставив сюжет, место и настроение;
- если в сюжете реальный человек (политик, актёр, участник процесса) — не рисуй его узнаваемый портрет: покажи место, обстановку, предметы или фигуру со спины и издали; ИИ-картинку не должны принять за настоящий снимок;
- дай ссылки на скачивание и подпиши каждую ссылку именем файла из списка.

Шаблон промпта:
"Editorial newspaper illustration printed in ${year}: <сюжет по-английски, одна ясная сцена, 1–3 фигуры>. Pen-and-ink engraving with coarse halftone dots, black ink on yellowed newsprint, high contrast, period-accurate ${year} clothing, interiors and objects, <настроение>. No text, no letters, no captions, no frame, no modern objects."

Сцены:

${lines.join("\n\n")}
`;
    const files = cast.map((c) => ({
      name: actorFile(c),
      scrap: V.Lib.get(c.scrap),
    }));
    return { md, files, name: slug(st.title || "story") };
  };

  /** Скачать пакет: текст запроса и портреты актёров */
  Hf.download = async (st) => {
    const { md, files, name } = Hf.pack(st);
    U.download(
      new Blob([md], { type: "text/markdown;charset=utf-8" }),
      `higgsfield-${name}.md`,
    );
    for (const f of files) {
      const c = f.scrap.img || f.scrap.canvas;
      if (!c || !c.toBlob) continue;
      const blob = await new Promise((res) => c.toBlob(res, "image/png"));
      if (blob) {
        await U.sleep(250); // браузеры блокируют пачку скачиваний без паузы
        U.download(blob, f.name);
      }
    }
    return files.length;
  };

  /** Номер сцены из имени файла: vz-scene-03.png → 2 */
  Hf.sceneIndex = (name) => {
    const m = String(name).match(/scene[-_ ]?0*(\d+)/i);
    return m ? +m[1] - 1 : -1;
  };

  /**
   * Вернуть картинки из Higgsfield: каждая встаёт главной в свою сцену.
   * Пометка generated: в титрах — «ИИ-иллюстрация», а не архивный снимок.
   */
  Hf.importFiles = async (files, { log = () => {} } = {}) => {
    const St = V.Story,
      st = St.story;
    if (!st || !st.scenes.length)
      throw new Error("Сначала соберите или откройте историю");
    let done = 0;
    for (const f of files) {
      const i = Hf.sceneIndex(f.name);
      const sc = st.scenes[i];
      if (!sc) {
        log(
          `${f.name}: не понял, к какой сцене (нужно имя вида vz-scene-01.png)`,
          "err",
        );
        continue;
      }
      const canvas = await U.blobToCanvas(f);
      const id = await V.Lib.add(
        canvas,
        {
          title: "ИИ-иллюстрация (Higgsfield)",
          source: "Higgsfield, сгенерировано ИИ",
          license: "Сгенерировано ИИ — не архивный материал",
          generated: true,
        },
        "cut",
      );
      const lib = V.Lib.get(id);
      if (lib) lib._pic = 2;
      const keep = V.Scene.scrapIds(sc.scene).filter((x) => {
        const s = V.Lib.get(x);
        return s && !(s.meta && s.meta.generated);
      });
      const look = St.LOOKS[st.look] || St.LOOKS.auto;
      const built = St.buildScene(
        { caption: sc.caption, phrase: "" },
        [id, ...keep].slice(0, 7),
        i,
        {
          look,
          aspect: st.aspect,
          seed: (i + 1) * 7919,
          caption: sc.caption,
        },
      );
      // иллюстрация — главный план сцены: крупно, целиком, без обрезки; вырезки из газет ложатся поверх
      const scn = built.scene,
        Ls = scn.layers;
      const k0 = Ls.findIndex((l) => l.type === "scrap" && l.scrapId === id);
      if (k0 >= 0 && lib) {
        const L = Ls.splice(k0, 1)[0];
        const W = scn.w,
          H = scn.h;
        const k = Math.min((W * 0.84) / lib.w, (H * 0.6) / lib.h);
        Object.assign(L, { crop: null, w: lib.w * k, h: lib.h * k, x: W / 2, y: H * 0.42, rot: -1.2 });
        const first = Ls.findIndex((l) => l.type === "scrap");
        Ls.splice(first < 0 ? Ls.length : first, 0, L);
      }
      sc.scene = built.scene;
      if (St.addCredit) St.addCredit(V.Lib.get(id));
      done++;
      log(`Сцена ${i + 1}: вставлена ${f.name}`, "ok");
    }
    if (done) St.changed();
    return done;
  };

  /** Кнопки на панели историй */
  Hf.bind = () => {
    const pk = document.getElementById("hfPack"),
      im = document.getElementById("hfImport");
    if (pk)
      pk.addEventListener("click", async () => {
        try {
          const n = await Hf.download(V.Story.story);
          U.toast(
            `Пакет скачан${n ? `, портретов актёров: ${n}` : ""}. Вставьте текст в Claude chat с Higgsfield.`,
            "ok",
          );
        } catch (e) {
          U.toast(e.message, "err");
        }
      });
    if (im)
      im.addEventListener("change", async (e) => {
        const files = [...e.target.files];
        e.target.value = "";
        if (!files.length) return;
        try {
          const n = await Hf.importFiles(files, {
            log: (m, k) => k === "err" && U.toast(m, "err"),
          });
          if (n) U.toast(`Вставлено иллюстраций: ${n}`, "ok");
        } catch (er) {
          U.toast(er.message, "err");
        }
      });
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", Hf.bind);
  else Hf.bind();
})(window.V);
