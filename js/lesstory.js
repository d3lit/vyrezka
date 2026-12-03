/* Les.Story — этап проработки истории.
   Les.Story (сценарный мастер: структура, биты с напряжением, персонажи, места, раскадровка) — там история
   продумывается; «Вырезка» — там она собирается из газет. Мост в обе стороны:
   - Les.toPlan: проект Les.Story (*.les-story.json) → план фильма: сцены из битов, кастинг персонажей, места;
   - Les.fromPlan: план или готовая история «Вырезки» → проект Les.Story, чтобы доработать структуру и вернуть обратно. */
(function (V) {
  "use strict";
  const U = V.U;
  const Les = (V.Les = {});
  Les.URL = "https://claude.ai/artifact/8vwaKU9N1PNivc9xrN3R5z";

  const str = (v) =>
    typeof v === "string" ? v.trim() : v == null ? "" : String(v);
  /** Это проект Les.Story? */
  Les.is = (j) =>
    !!(
      j &&
      typeof j === "object" &&
      j.beats &&
      typeof j.beats === "object" &&
      Array.isArray(j.chars || []) &&
      !j.format
    );

  /** Главный образ персонажа (картинка из Les.Story: фото, Comfy Cloud) */
  function mainImage(c) {
    const looks = Array.isArray(c.looks) ? c.looks : [];
    const l =
      looks.find((x) => x.id === c.main && x.img) ||
      looks.find((x) => x.img && (x.kind === "photo" || x.kind === "comfy"));
    const img = l && str(l.img);
    return /^(data:image\/|https:)/.test(img) ? img : "";
  }

  /** Настроение сцены из напряжения бита (0–10) и знака заряда (+/−) */
  Les.mood = (ten, ch) => {
    if (ten >= 9) return ch === "+" ? "chaos" : "tense";
    if (ten >= 6) return ch === "+" ? "tense" : "mystery";
    if (ten <= 3) return ch === "+" ? "joy" : "calm";
    return ch === "+" ? "joy" : "sad";
  };
  const STYLE = {
    calm: "grid",
    joy: "dada",
    tense: "constr",
    chaos: "dada",
    mystery: "surreal",
    sad: "surreal",
  };
  const TRANS = {
    calm: "fade",
    joy: "slide",
    tense: "tear",
    chaos: "shutter",
    mystery: "iris",
    sad: "fade",
  };

  /** Подпись для диктора из текста бита: одна мысль, до ~18 слов, датлайн — место сцены */
  Les.caption = (text, place) => {
    const sents = str(text)
      .replace(/\s+/g, " ")
      .match(/[^.!?…]+[.!?…»"]*/g) || [str(text)];
    let cap = sents[0].trim();
    // если первое предложение короткое, добавляем второе
    if (
      cap.split(" ").length < 9 &&
      sents[1] &&
      (cap + " " + sents[1]).split(" ").length <= 20
    )
      cap += " " + sents[1].trim();
    const words = cap.split(" ");
    if (words.length > 20)
      cap =
        words
          .slice(0, 18)
          .join(" ")
          .replace(/[,;:—–-]+$/, "") + "…";
    const pl = str(place).split(/[,.(]/)[0].trim();
    if (
      pl &&
      pl.split(" ").length <= 3 &&
      !cap.toLowerCase().startsWith(pl.toLowerCase())
    )
      cap = U.cap(pl) + ". " + cap;
    return cap;
  };

  /**
   * Проект Les.Story → план фильма.
   * Возвращает {title, logline, scenes:[{caption, full, keywords_en, keywords_ru, mood, style, transition, cast:[id], place}], cast:[…], places:[…]}
   */
  Les.toPlan = (P, { count } = {}) => {
    const method = P.beats[P.method]
      ? P.method
      : Object.keys(P.beats).find((k) => (P.beats[k] || []).length) || "";
    let beats = (P.beats[method] || []).filter((b) => str(b && b.text));
    if (!beats.length)
      throw new Error("В проекте Les.Story нет битов с текстом");
    if (count && beats.length > count) {
      // оставляем начало, конец и самые напряжённые биты, сохраняя порядок
      const keep = new Set([0, beats.length - 1]);
      beats
        .map((b, i) => [i, +b.ten || 5])
        .sort((a, b) => b[1] - a[1])
        .forEach(([i]) => keep.size < count && keep.add(i));
      beats = beats.filter((_, i) => keep.has(i));
    }
    const places = (P.places || []).map((p) => ({
      id: str(p.id),
      name: str(p.name),
      desc: str(p.desc),
      words: str(p.words),
    }));
    const cast = (P.chars || []).map((c) => ({
      id: str(c.id) || "c_" + U.uid(),
      name: str(c.name) || "Без имени",
      role: str(c.role),
      arch: str(c.arch),
      look: str(c.look),
      proto: str(c.proto),
      want: str(c.want),
      img: mainImage(c),
    }));
    const placeOf = (id) => places.find((p) => p.id === id);
    const scenes = beats.map((b, i) => {
      const ten = Number.isFinite(+b.ten) ? +b.ten : 5,
        ch = b.ch === "-" ? "-" : "+";
      const mood = Les.mood(ten, ch);
      const pl = placeOf(str(b.place));
      // персонажи сцены: фигуры в кадрах раскадровки + упомянутые в тексте
      const figIds = new Set();
      (b.shots || []).forEach((s) =>
        (s.figs || []).forEach((f) => f.c && figIds.add(f.c)),
      );
      const named = V.Cast.inText(cast, b.text).map((c) => c.id);
      const sceneCast = [...new Set([...figIds, ...named])]
        .filter((id) => cast.some((c) => c.id === id))
        .slice(0, 2);
      const src = [b.text, pl && pl.desc, pl && pl.words, b.scene]
        .filter(Boolean)
        .join(" ");
      const kw = V.Story.toEnglish(src);
      return {
        caption: Les.caption(b.text, pl && pl.name),
        full: str(b.text),
        keywords_en: kw.length ? kw.slice(0, 3) : [],
        keywords_ru: (pl ? [pl.name] : []).filter(Boolean),
        mood,
        style: STYLE[mood],
        phrase: "",
        transition: TRANS[mood],
        cast: sceneCast,
        place: pl ? pl.name : "",
        ten,
        idx: i,
      };
    });
    // сцене без ключевых слов даём слова соседей или жанра
    scenes.forEach((s, i) => {
      if (!s.keywords_en.length)
        s.keywords_en =
          (scenes[i - 1] || scenes[i + 1] || {}).keywords_en || [];
    });
    return {
      title: str(P.title) || "История из Les.Story",
      logline: str(P.logline),
      method,
      scenes,
      cast: cast.filter((c) => scenes.some((s) => s.cast.includes(c.id))),
      places,
    };
  };

  /** План или история «Вырезки» → проект Les.Story (импортируется там через «Импорт проекта JSON») */
  Les.fromPlan = (src) => {
    const scenes = src.scenes || [];
    const cast = src.cast || [];
    const P = {
      id: "vz_" + U.uid(),
      title: str(src.title) || "История из «Вырезки»",
      logline: str(src.logline),
      idea: "",
      question: "",
      clock: "",
      reality: scenes.map((s) => str(s.full || s.caption)).join("\n"),
      updated: Date.now(),
      opts: {
        format: "Короткий метр, 1–3 минуты",
        genre: "Хроника, коллаж",
        tone: "Газетный, ироничный",
        lang: "ru",
      },
      method: "circle",
      chars: cast.map((c) => ({
        id: c.id,
        name: c.name,
        role: c.role || "",
        arch: c.arch || "Союзник",
        look: c.look || "",
        proto: c.proto || "",
        k: "fact",
        looks: [],
      })),
      places: [],
      beats: {
        circle: scenes.map((s, i) => {
          const n = scenes.length;
          const ten = Number.isFinite(s.ten)
            ? s.ten
            : Math.round(
                n > 1
                  ? 3 +
                      7 *
                        Math.sin((Math.PI * i) / (n - 1)) *
                        (i < n - 1 ? 1 : 0.4)
                  : 5,
              );
          return {
            text: str(s.full || s.caption),
            ten,
            ch: /joy|calm/.test(s.mood || "") ? "+" : "-",
            scene: "",
            place: "",
            shots: [],
          };
        }),
      },
    };
    return P;
  };

  /** Сохранить файл проекта Les.Story */
  Les.download = (src) => {
    const P = Les.fromPlan(src);
    const blob = new Blob([JSON.stringify(P, null, 1)], {
      type: "application/json",
    });
    const name =
      (P.title || "story").replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 60) +
      ".les-story.json";
    U.download
      ? U.download(blob, name)
      : Object.assign(document.createElement("a"), {
          href: URL.createObjectURL(blob),
          download: name,
        }).click();
  };
})(window.V);
