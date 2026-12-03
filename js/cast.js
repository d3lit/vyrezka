/* Кастинг: у каждого персонажа истории — один «актёр» из старых газет.
   Ищем в архиве полосы, где слово про персонажа стоит в подписи под иллюстрацией, вырезаем фигуру силуэтом
   (или овалом-камеей, если модель силуэтов недоступна) и дальше ставим эту же вырезку во все сцены с ним. */
(function (V) {
  "use strict";
  const U = V.U;
  const Cast = (V.Cast = {});

  /* кто это: русские слова → английские слова, которыми газеты подписывали фотографии */
  const PERSON = {
    девоч: "girl",
    девушк: "young woman",
    школьниц: "schoolgirl",
    мальчик: "boy",
    мальчишк: "boy",
    школьник: "schoolboy",
    парен: "youth",
    юнош: "youth",
    женщин: "woman",
    дам: "lady",
    мать: "mother",
    мама: "mother",
    мамы: "mother",
    отец: "father",
    папа: "father",
    старик: "old man",
    старух: "old woman",
    бабушк: "grandmother",
    дедушк: "grandfather",
    вдов: "widow",
    невест: "bride",
    жених: "groom",
    жена: "wife",
    муж: "husband",
    ребён: "baby",
    ребен: "baby",
    дети: "children",
    солдат: "soldier",
    офицер: "officer",
    генерал: "general",
    полицейск: "policeman",
    полиц: "police",
    участков: "policeman",
    милиционер: "policeman",
    сыщик: "detective",
    детектив: "detective",
    шпион: "spy",
    бандит: "bandit",
    доктор: "doctor",
    врач: "physician",
    медсестр: "nurse",
    учител: "teacher",
    профессор: "professor",
    учён: "scientist",
    учен: "scientist",
    изобретател: "inventor",
    инженер: "engineer",
    рабоч: "workman",
    электрик: "electrician",
    шахтёр: "miner",
    шахтер: "miner",
    фермер: "farmer",
    крестьян: "farmer",
    моряк: "sailor",
    капитан: "captain",
    лётчи: "aviator",
    летчи: "aviator",
    пилот: "aviator",
    шофёр: "chauffeur",
    шофер: "chauffeur",
    судья: "judge",
    адвокат: "lawyer",
    прокурор: "prosecutor",
    присяжн: "jury",
    сенатор: "senator",
    мэр: "mayor",
    президент: "president",
    король: "king",
    королев: "queen",
    принц: "prince",
    принцесс: "princess",
    актрис: "actress",
    актёр: "actor",
    актер: "actor",
    певиц: "singer",
    певец: "singer",
    танцовщ: "dancer",
    балерин: "ballerina",
    клоун: "clown",
    фокусник: "magician",
    боксёр: "boxer",
    боксер: "boxer",
    спортсмен: "athlete",
    журналист: "reporter",
    репортёр: "reporter",
    репортер: "reporter",
    управдом: "landlady",
    хозяйк: "landlady",
    сосед: "neighbor",
    торговец: "merchant",
    продав: "salesman",
    банкир: "banker",
    миллионер: "millionaire",
    священник: "clergyman",
    пастор: "pastor",
    монахин: "nun",
    собак: "dog",
    пёс: "dog",
    пес: "dog",
    кошк: "cat",
    кот: "cat",
    лошад: "horse",
    конь: "horse",
    робот: "robot",
  };
  const ARCH = {
    Наставник: "old man",
    Тень: "villain",
    Трикстер: "clown",
    Вестник: "messenger",
    Страж: "guard",
  };

  /** Поисковые слова для персонажа: от самых точных к общим */
  Cast.queries = (ch) => {
    if (Array.isArray(ch.query_en) && ch.query_en.length)
      return ch.query_en.slice(0, 4);
    const text = [ch.look, ch.role, ch.proto, ch.desc, ch.name]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const found = [];
    for (const raw of text.split(/[^\p{L}]+/u)) {
      if (raw.length < 3) continue;
      if (/^[a-z-]+$/.test(raw)) continue;
      const key = Object.keys(PERSON)
        .filter((k) => raw.startsWith(k) && (k.length > 4 || raw.length <= k.length + 3))
        .sort((a, b) => b.length - a.length)[0];
      if (key && !found.includes(PERSON[key])) found.push(PERSON[key]);
    }
    if (!found.length && ARCH[ch.arch]) found.push(ARCH[ch.arch]);
    // запасной запрос — просто «женщина» / «мужчина»: редкие роли («управдом») в фотоархиве не подписаны
    const g = Cast.gender(ch.name);
    if (!found.includes(g)) found.push(g);
    return found.slice(0, 3);
  };

  /** Пол по имени: фамилия (-ов/-ова) надёжнее, мужские уменьшительные на -а/-я — исключения */
  const MALE_A = /^(гена|миша|саша|паша|коля|ваня|петя|вася|дима|леша|лёша|сережа|серёжа|илья|никита|фома|кузьма|гоша|жора|толя|юра|боря|витя|костя|слава|федя|алеша|алёша|лева|лёва)$/i;
  Cast.gender = (name) => {
    const ws = String(name || "").trim().toLowerCase().split(/\s+/);
    for (const w of ws.slice(1)) {
      if (/(ова|ева|ина|ская|цкая|овна|евна|ична)$/.test(w)) return "woman";
      if (/(ов|ев|ин|ский|цкий|ович|евич|ич)$/.test(w)) return "man";
    }
    const f = ws[0] || "";
    return MALE_A.test(f) ? "man" : /[ая]$/.test(f) ? "woman" : "man";
  };

  /** Персонажи, которые есть в тексте сцены: по имени (основа 4+ букв) */
  Cast.inText = (cast, text) => {
    const t = " " + String(text || "").toLowerCase().replace(/ё/g, "е") + " ";
    return cast.filter((c) =>
      String(c.name || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .split(/[\s.,]+/)
        .filter((w) => w.length >= 3)
        .some((w) => {
          // основа имени без окончания + до трёх букв окончания, по границам слова: «Вера» → «Веру», «Веры»
          const stem = w.length >= 4 ? w.replace(/[аяоеыиуйь]$/, "") : w;
          // беглая гласная: «Кравец» → «Кравца», «Орёл» → «Орла»
          const alt = /[^аеиоуыяю][её][цклнр]$/.test(w) ? w.slice(0, -2) + w.slice(-1) : "";
          return [stem, alt].filter(Boolean).some((st) => new RegExp("[^а-яa-z]" + st.replace(/[^а-яa-z-]/g, "") + "[а-я]{0,3}[^а-яa-z]").test(t));
        }),
    );
  };

  /** Лучшая иллюстрация полосы для запроса: та, в подписи или рядом с которой стоит искомое слово */
  async function bestPicture(page, terms) {
    const pics = await V.Src.pictures(page, { max: 8 });
    if (!pics.length) return null;
    const words = await V.Src.words(page).catch(() => []);
    const hit = (w) =>
      terms.some((t) =>
        t.split(" ").some(
          (p) =>
            p.length > 2 &&
            w.text
              .toLowerCase()
              .replace(/[^a-z]/g, "")
              .startsWith(p),
        ),
      );
    const hits = words.filter(hit);
    let best = null;
    for (const p of pics) {
      // подпись под картинкой (до трети её высоты ниже) или сбоку
      // слово в подписи прямо под снимком (или в строке над ним) — это его подпись
      const cap = hits.filter((w) => w.x + w.w > p.x - p.w * 0.05 && w.x < p.x + p.w * 1.05 && ((w.y > p.y + p.h * 0.8 && w.y < p.y + p.h * 1.3) || (w.y > p.y - p.h * 0.15 && w.y < p.y))).length;
      const near = cap || hits.filter((w) => w.x + w.w > p.x - p.w * 0.3 && w.x < p.x + p.w * 1.3 && w.y > p.y - p.h * 0.3 && w.y < p.y + p.h * 1.6).length;
      // один человек — портретный снимок умеренного размера; фотополоса или толпа — хуже
      const portrait = p.aspect > 0.4 && p.aspect < 1.05 ? 1.5 : p.aspect < 1.4 ? 1 : 0.6;
      const areaF = (p.w * p.h) / (page.width * page.height || 1);
      // фотополоса или вёрстка из нескольких снимков — не «актёр»: пропускаем
      if (areaF > 0.12 || p.layout) continue;
      const size = areaF > 0.06 ? 0.7 : areaF < 0.004 ? 0.5 : 1;
      const s = p.score * portrait * size * (cap ? 4 : near ? 1.8 : 1);
      if (!best || s > best.s) best = { ...p, s, near };
    }
    return best;
  }

  /* Фотоархив Библиотеки Конгресса (Bain, Harris & Ewing, National Photo Co.): один снимок — один кадр,
     поэтому портрет одного человека находится гораздо чаще, чем на газетной полосе */
  const PHOTOS = "https://www.loc.gov/photos/";
  const BAD = /\b(group|groups|crowd|class|team|parade|paintings?|drawings?|map|building|street|view|interior|exterior|members|staff|unit|corps)\b/i;
  async function photoPortrait(q, { from, to, used, signal }) {
    const a = Math.max(1860, (from || 1900) - 15),
      b = Math.min(1963, (to || 1930) + 5);
    const url = `${PHOTOS}?fo=json&c=25&at=results&fa=online-format:image&dates=${a}/${b}&q=${encodeURIComponent(q + " portrait")}`;
    const d = await U.fetchJSON(url, { signal, retries: 1 });
    const cand = [];
    for (const r of d.results || []) {
      const key = "lp:" + (r.id || r.url);
      const title = String(r.title || "");
      const im = (r.image_url || []).slice(-1)[0] || "";
      const m = im.match(/#h=(\d+)&w=(\d+)/);
      // только снимки и гравюры, не страницы книг
      if ([].concat(r.original_format || []).some((f) => /book|manuscript|map|newspaper/i.test(f))) continue;
      if (!m || used.has(key) || BAD.test(title)) continue;
      // несколько человек в названии («Eleanor and Billy…», «children») — не один актёр
      if (/\band\b|&|children|family|brothers|sisters|couple/i.test(title)) continue;
      const h = +m[1],
        w = +m[2];
      const aspect = w / h;
      if (aspect < 0.5 || aspect > 0.95 || h < 400) continue;
      // «portrait» — почти наверняка один человек; вымышленного героя играет безымянный портрет,
      // а не реальный человек с именем (особенно в отрицательной роли)
      const s = (/portrait|head-and-shoulders|half-length|full-length/i.test(title) ? 2 : 1) * (/unidentified|unknown|anonymous/i.test(title) ? 3 : /,|\bMiss\b|\bMrs\b|\bMr\b/.test(title) ? 0.7 : 1) * (/\[|\]/.test(title) ? 0.9 : 1);
      cand.push({ r, key, title, src: im.split("#")[0], s });
    }
    cand.sort((x, y) => y.s - x.s);
    return cand.slice(0, 3);
  }

  /** Вырезать фигуру из холста: силуэт, если модель есть; иначе — овальная камея с бумажной каймой */
  Cast.cutFigure = async (canvas, { seed = 1 } = {}) => {
    if (await V.Sil.check()) {
      try {
        const { canvas: sil, cover, solid, parts } = await V.Sil.cut(canvas, { seed });
        // рваный силуэт (много кусков, «дырявая» фигура) хуже аккуратной камеи
        if (sil && cover > 0.06 && cover < 0.93 && (parts || 1) <= 2 && (solid == null || solid > 0.42))
          return { canvas: sil, silhouette: true };
      } catch (e) {
        /* модель не справилась — делаем камею */
      }
    }
    const w = canvas.width,
      h = canvas.height;
    const c = V.Cut.make(
      canvas,
      V.Cut.ellipse(w / 2, h / 2, w * 0.47, h * 0.48, 64),
      { edge: "clean", border: Math.max(4, Math.min(w, h) * 0.025), seed },
    );
    return { canvas: c, silhouette: false };
  };

  /**
   * Найти и вырезать «актёра» для персонажа.
   * ch: {id, name, look?, role?, query_en?, img?} — img (dataURL/URL) — свой образ персонажа, он важнее архива.
   * Возвращает id вырезки в библиотеке или null.
   */
  Cast.character = async (
    ch,
    { from, to, used = new Set(), log = () => {}, signal } = {},
  ) => {
    const meta0 = { character: ch.name, castId: ch.id || ch.name };
    const r = U.rng(
      U.hash2
        ? Math.floor(U.hash2(String(ch.name).length, 7) * 1e9)
        : Date.now(),
    );
    if (ch.img) {
      try {
        const blob = await (await fetch(ch.img)).blob();
        const src = await U.blobToCanvas(blob);
        const { canvas, silhouette } = await Cast.cutFigure(src, {
          seed: r.int(1, 1e9),
        });
        const id = await V.Lib.add(
          canvas,
          { ...meta0, title: "Образ персонажа", source: "les", silhouette },
          "cut",
        );
        log(
          `${ch.name}: взят образ из проекта${silhouette ? ", вырезан силуэтом" : ""}`,
          "ok",
        );
        return id;
      } catch (e) {
        log(`${ch.name}: образ из проекта не открылся, ищу в архиве`, "err");
      }
    }
    const terms = Cast.queries(ch);
    const LOC = V.Src.byId.loc;
    // 1) отдельный портрет из фотоархива
    for (const q of terms) {
      if (signal && signal.aborted) throw new Error("Отменено");
      let cand = [];
      try {
        cand = await photoPortrait(q, { from, to, used, signal });
      } catch (e) {
        continue;
      }
      // силуэт лучше камеи: перебираем до трёх снимков, камею берём, только если силуэта не вышло
      let spare = null;
      for (const c of cand) {
        try {
          const img = await U.loadImage(c.src, { cache: false });
          const k = Math.min(1, 1100 / Math.max(img.width, img.height));
          const canvas = U.canvas(Math.round(img.width * k), Math.round(img.height * k));
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          const got = await Cast.cutFigure(canvas, { seed: r.int(1, 1e9) });
          if (got.silhouette) {
            spare = { c, got };
            break;
          }
          if (!spare) spare = { c, got };
        } catch (e) {
          /* следующий снимок */
        }
      }
      if (spare) {
        const { c, got } = spare;
        used.add(c.key);
        const date = String(c.r.date || "").slice(0, 10);
        const doc = {
          title: c.title,
          date,
          source: "Библиотека Конгресса, фотоархив",
          link: c.r.url || c.r.id,
          license: "Без известных ограничений (фотоархив LoC)",
        };
        const id = await V.Lib.add(got.canvas, { ...meta0, ...doc, silhouette: got.silhouette, query: q, photo: true }, "cut");
        const sc = V.Lib.get(id);
        if (sc) sc._pic = 2;
        log(`${ch.name}: «${q}» — ${c.title}${date ? ", " + date.slice(0, 4) : ""}${got.silhouette ? " (силуэт)" : " (камея)"}`, "ok");
        return { id, doc };
      }
    }
    // 2) иллюстрация с газетной полосы
    for (const q of terms) {
      if (signal && signal.aborted) throw new Error("Отменено");
      let res;
      try {
        res = await LOC.search({ q: q + " photo", from, to, page: 1 });
        if (!res.items.length) res = await LOC.search({ q, from, to, page: 1 });
      } catch (e) {
        continue;
      }
      const items = res.items.filter((it) => !used.has(it.key)).slice(0, 4);
      for (const it of items) {
        if (signal && signal.aborted) throw new Error("Отменено");
        try {
          const doc = await LOC.open(it);
          const page = doc.pages[0];
          const pic = await bestPicture(page, [q]);
          if (!pic || (!pic.near && items.indexOf(it) < items.length - 1))
            continue;
          used.add(it.key);
          const pad = Math.min(pic.w, pic.h) * 0.02;
          const { canvas } = await V.Src.cropRegion(
            page,
            {
              x: pic.x - pad,
              y: pic.y - pad,
              w: pic.w + pad * 2,
              h: pic.h + pad * 2,
            },
            1100,
          );
          const { canvas: cut, silhouette } = await Cast.cutFigure(canvas, {
            seed: r.int(1, 1e9),
          });
          const id = await V.Lib.add(
            cut,
            {
              ...meta0,
              title: doc.title,
              date: doc.date,
              source: doc.source,
              link: doc.link,
              license: doc.license,
              silhouette,
              query: q,
            },
            "cut",
          );
          // актёр — главный герой кадра: генератор ставит его на первое место
          const sc = V.Lib.get(id);
          if (sc) sc._pic = 2;
          log(
            `${ch.name}: «${q}» — ${doc.title}${doc.date ? ", " + doc.date : ""}${silhouette ? " (силуэт)" : " (камея)"}`,
            "ok",
          );
          return { id, doc };
        } catch (e) {
          /* следующая полоса */
        }
      }
    }
    log(`${ch.name}: подходящей фотографии не нашлось`, "err");
    return null;
  };

  /** Кастинг всех персонажей (по одному запросу за раз — архив не любит толпу) */
  Cast.all = async (cast, opts = {}) => {
    const out = {};
    for (const ch of cast.slice(0, 8)) {
      const got = await Cast.character(ch, opts);
      if (got)
        out[ch.id || ch.name] = typeof got === "string" ? { id: got } : got;
    }
    return out;
  };
})(window.V);
