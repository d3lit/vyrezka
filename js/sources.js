/* Открытые архивы: Библиотека Конгресса, Internet Archive, Wikimedia Commons, Europeana, Типография, свои файлы */
(function (V) {
  "use strict";
  const U = V.U;
  const Src = (V.Src = { list: [], byId: {} });
  const reg = (s) => {
    Src.list.push(s);
    Src.byId[s.id] = s;
  };

  /* ============ общие операции над страницами ============ */
  async function iiifInfo(page) {
    if (page.width && page.height) return;
    const info = await U.fetchJSON(page.iiif.base + "/info.json");
    page.width = info.width;
    page.height = info.height;
  }
  async function loadRetry(url) {
    try {
      return await U.loadImage(url);
    } catch (e) {
      await U.sleep(1800);
      return U.loadImage(url + (url.includes("?") ? "&" : "?") + "r=1");
    }
  }
  /** Картинка страницы для показа: {img, scale}, где scale = пиксели картинки / пиксели полного скана */
  Src.pageImage = async (page, maxSide = 1800) => {
    if (page.canvas) {
      page.width = page.canvas.width;
      page.height = page.canvas.height;
      return { img: page.canvas, scale: 1 };
    }
    if (page.iiif) {
      await iiifInfo(page);
      const k = Math.min(1, maxSide / Math.max(page.width, page.height));
      const tw = Math.max(1, Math.round(page.width * k));
      const img = await loadRetry(
        `${page.iiif.base}/full/${tw},/0/default.jpg`,
      );
      return { img, scale: img.naturalWidth / page.width };
    }
    let lastErr;
    for (const url of [].concat(page.url || [], page.fallbackUrls || [])) {
      try {
        const img = await U.loadImage(url);
        page.width = img.naturalWidth;
        page.height = img.naturalHeight;
        return { img, scale: 1 };
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error("Нет изображения страницы");
  };
  /** Вырезать прямоугольник (в координатах полного скана) в хорошем качестве. Возвращает {canvas, k}, k = пиксели/единицу скана */
  Src.cropRegion = async (page, rect, maxSide = 1400) => {
    if (page.iiif) await iiifInfo(page);
    const x = Math.max(0, Math.round(rect.x)),
      y = Math.max(0, Math.round(rect.y));
    const w = Math.max(
      1,
      Math.round(Math.min(rect.w, (page.width || 1e9) - x)),
    );
    const h = Math.max(
      1,
      Math.round(Math.min(rect.h, (page.height || 1e9) - y)),
    );
    if (page.iiif) {
      const k0 = Math.min(1, maxSide / Math.max(w, h));
      const img = await loadRetry(
        `${page.iiif.base}/${x},${y},${w},${h}/${Math.max(1, Math.round(w * k0))},/0/default.jpg`,
      );
      const c = U.canvas(img.naturalWidth, img.naturalHeight);
      c.getContext("2d").drawImage(img, 0, 0);
      return { canvas: c, k: img.naturalWidth / w, ox: x, oy: y };
    }
    const { img } = await Src.pageImage(page, 99999);
    const k = Math.min(1, maxSide / Math.max(w, h));
    const c = U.canvas(w * k, h * k);
    c.getContext("2d").drawImage(img, x, y, w, h, 0, 0, c.width, c.height);
    return { canvas: c, k, ox: x, oy: y };
  };
  /**
   * Заголовки полосы: слова собираются в строки, строки одного кегля — в блоки.
   * Возвращает блоки от самого крупного шрифта к мелкому: {text, x, y, w, h, size}.
   */
  Src.headlines = async (page, { minRatio = 1.7, limit = 12 } = {}) => {
    const words = (await Src.words(page)).filter(
      (w) => w.h > 0 && w.w > 0 && /[\p{L}\p{N}]/u.test(w.text),
    );
    if (!words.length) return [];
    const hs = words.map((w) => w.h).sort((a, b) => a - b);
    const body = hs[Math.floor(hs.length * 0.5)];
    const big = words
      .filter((w) => w.h >= body * minRatio)
      .sort((a, b) => a.y - b.y || a.x - b.x);
    // строки: близко по вертикали, схожий кегль, небольшой зазор по горизонтали
    const lines = [];
    for (const w of big) {
      const ln = lines.find(
        (l) =>
          Math.abs(l.cy - (w.y + w.h / 2)) < l.h * 0.45 &&
          w.h / l.h < 1.35 &&
          l.h / w.h < 1.35 &&
          w.x - (l.x + l.w) < l.h * 2.5 &&
          w.x + w.w > l.x - l.h * 2.5,
      );
      if (ln) {
        const x2 = Math.max(ln.x + ln.w, w.x + w.w),
          y2 = Math.max(ln.y + ln.h, w.y + w.h);
        ln.x = Math.min(ln.x, w.x);
        ln.y = Math.min(ln.y, w.y);
        ln.w = x2 - ln.x;
        ln.h = y2 - ln.y;
        ln.cy = ln.y + ln.h / 2;
        ln.words.push(w);
      } else
        lines.push({
          x: w.x,
          y: w.y,
          w: w.w,
          h: w.h,
          cy: w.y + w.h / 2,
          words: [w],
        });
    }
    lines.forEach(
      (l) =>
        (l.text = l.words
          .sort((a, b) => a.x - b.x)
          .map((w) => w.text)
          .join(" ")),
    );
    // блоки: строки одного кегля, стоящие друг под другом
    lines.sort((a, b) => a.y - b.y);
    const blocks = [];
    for (const l of lines) {
      const b = blocks.find(
        (k) =>
          l.y - (k.y + k.h) < k.size * 0.9 &&
          l.y >= k.y &&
          Math.abs(l.h - k.size) / k.size < 0.3 &&
          l.x < k.x + k.w &&
          l.x + l.w > k.x,
      );
      if (b) {
        const x2 = Math.max(b.x + b.w, l.x + l.w),
          y2 = Math.max(b.y + b.h, l.y + l.h);
        b.x = Math.min(b.x, l.x);
        b.w = x2 - b.x;
        b.h = y2 - b.y;
        b.text += " " + l.text;
      } else
        blocks.push({
          x: l.x,
          y: l.y,
          w: l.w,
          h: l.h,
          size: l.h,
          text: l.text,
        });
    }
    return blocks
      .filter((b) => b.text.replace(/[^\p{L}]/gu, "").length >= 4)
      .sort((a, b) => b.size - a.size)
      .slice(0, limit);
  };
  /** Вырезать заголовочный блок в хорошем качестве */
  Src.cutBlock = async (page, b, { pad = 0.25, maxSide = 1500 } = {}) => {
    const p = b.size * pad;
    return Src.cropRegion(
      page,
      { x: b.x - p, y: b.y - p, w: b.w + p * 2, h: b.h + p * 2 },
      maxSide,
    );
  };

  /**
   * Иллюстрации и фотографии на полосе: участки, где нет распознанного текста, но много краски.
   * Возвращает прямоугольники в координатах полосы {x, y, w, h, score, aspect}, от лучших к худшим.
   * Без распознанного текста (журналы) возвращает [] — там работает обычная автонарезка.
   */
  Src.pictures = async (page, { max = 6 } = {}) => {
    if (page._pics) return page._pics.slice(0, max);
    const words = (await Src.words(page).catch(() => [])).filter((w) => w.w > 0 && w.h > 0);
    if (words.length < 40) return [];
    const { img, scale } = await Src.pageImage(page, 900);
    const IW = img.naturalWidth || img.width, IH = img.naturalHeight || img.height;
    const g = Math.max(6, Math.round(Math.max(IW, IH) / 110)); // клетка сетки, px картинки
    const GW = Math.ceil(IW / g), GH = Math.ceil(IH / g), N = GW * GH;
    const c = U.canvas(IW, IH), x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0, IW, IH);
    let d;
    try { d = x.getImageData(0, 0, IW, IH).data; } catch (e) { return []; }
    // клетки с текстом: рамка каждого слова с запасом в пол-высоты строки
    const text = new Uint8Array(N);
    for (const w of words) {
      const p = w.h * 0.45;
      const x0 = Math.floor(((w.x - p) * scale) / g), x1 = Math.floor(((w.x + w.w + p) * scale) / g);
      const y0 = Math.floor(((w.y - p * 0.6) * scale) / g), y1 = Math.floor(((w.y + w.h + p * 0.6) * scale) / g);
      for (let yy = Math.max(0, y0); yy <= Math.min(GH - 1, y1); yy++)
        for (let xx = Math.max(0, x0); xx <= Math.min(GW - 1, x1); xx++) text[yy * GW + xx] = 1;
    }
    // тон бумаги — светлый процентиль; «краска» — пиксели заметно темнее бумаги
    const hist = new Uint32Array(256);
    for (let i = 0; i < d.length; i += 16) hist[(d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) | 0]++;
    let acc = 0, tot = 0, paper = 220;
    for (let v = 0; v < 256; v++) tot += hist[v];
    for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > tot * 0.3) { paper = v; break; } }
    const inkT = paper * 0.72;
    const pic = new Uint8Array(N);
    for (let gy = 0; gy < GH; gy++)
      for (let gx = 0; gx < GW; gx++) {
        if (text[gy * GW + gx]) continue;
        let ink = 0, n = 0, sum = 0, sum2 = 0;
        for (let yy = gy * g; yy < Math.min(IH, gy * g + g); yy += 2)
          for (let xx = gx * g; xx < Math.min(IW, gx * g + g); xx += 2) {
            const o = (yy * IW + xx) * 4, v = d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11;
            n++; sum += v; sum2 += v * v; if (v < inkT) ink++;
          }
        const mean = sum / n, sd = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
        // фото — серое поле или растр, рисунок — много штрихов
        if (ink / n > 0.22 || (mean < paper * 0.82 && sd > 10)) pic[gy * GW + gx] = 1;
      }
    // склеиваем соседние клетки (зазор в одну клетку) и собираем связные области
    const lab = new Int32Array(N), comps = [];
    const stack = [];
    for (let i = 0; i < N; i++) {
      if (!pic[i] || lab[i]) continue;
      const cp = { x0: 1e9, y0: 1e9, x1: -1, y1: -1, n: 0 };
      lab[i] = comps.length + 1;
      stack.push(i);
      while (stack.length) {
        const p = stack.pop(), px = p % GW, py = (p / GW) | 0;
        cp.n++;
        if (px < cp.x0) cp.x0 = px; if (px > cp.x1) cp.x1 = px;
        if (py < cp.y0) cp.y0 = py; if (py > cp.y1) cp.y1 = py;
        // соседи вплотную: белый промежуток даже в одну клетку разделяет снимки на фотополосе
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const qx = px + dx, qy = py + dy;
            if (qx < 0 || qy < 0 || qx >= GW || qy >= GH) continue;
            const q = qy * GW + qx;
            if (pic[q] && !lab[q]) { lab[q] = lab[i]; stack.push(q); }
          }
      }
      comps.push(cp);
    }
    const out = [];
    for (const cp of comps) {
      const cw = cp.x1 - cp.x0 + 1, ch = cp.y1 - cp.y0 + 1;
      const fill = cp.n / (cw * ch), areaF = (cw * ch) / N;
      if (areaF < 0.012 || cw < GW * 0.07 || ch < GH * 0.05 || fill < 0.4) continue;
      // внутри много строк текста — это вёрстка из нескольких снимков с подписями, а не один снимок
      let tin = 0;
      for (let yy = cp.y0; yy <= cp.y1; yy++) for (let xx = cp.x0; xx <= cp.x1; xx++) tin += text[yy * GW + xx];
      const layout = tin / (cw * ch) > 0.1;
      const aspect = cw / ch;
      if (aspect > 4 || aspect < 0.2) continue; // линейки и колонтитулы
      if (cp.y0 < GH * 0.1 && aspect > 1.5) continue; // шапка газеты
      // крупные, плотные и «портретные» области лучше
      const score = Math.sqrt(areaF) * fill * (aspect < 1.4 ? 1.25 : 1) * (areaF > 0.45 ? 0.3 : 1) * (layout ? 0.15 : 1);
      out.push({ x: (cp.x0 * g) / scale, y: (cp.y0 * g) / scale, w: (cw * g) / scale, h: (ch * g) / scale, score, aspect, layout });
    }
    out.sort((a, b) => b.score - a.score);
    page._pics = out;
    return out.slice(0, max);
  };

  Src.words = async (page) => {
    if (!page.wordsFn) return [];
    if (!page._words)
      page._words = page.wordsFn().catch((e) => {
        page._words = null;
        throw e;
      });
    return page._words;
  };

  /* ============ Библиотека Конгресса: Chronicling America ============ */
  const LOC = "https://www.loc.gov/collections/chronicling-america/";
  function locItem(r) {
    const iu = (r.image_url || [])[0] || "";
    const base = iu.split("/full/")[0];
    let width = 0,
      height = 0;
    const m = iu.match(/pct:([\d.]+).*#h=(\d+)&w=(\d+)/);
    if (m) {
      const f = parseFloat(m[1]) / 100;
      width = Math.round(+m[3] / f);
      height = Math.round(+m[2] / f);
    }
    const pt =
      (r.partof_title || [])[0] || (r.other_title || [])[0] || r.title || "";
    const place = (pt.match(/\(([^)]+)\)/) || [])[1] || "";
    const name =
      U.titleCase(pt.replace(/\s*\(.*$/, "").replace(/\s+\d{4}-.*$/, "")) ||
      "Газета";
    // ссылка на координаты слов есть не во всех ответах — собираем её из идентификатора скана
    const svcId = (base.split("/iiif/")[1] || "").replace(/:/g, "/");
    const wordsUrl = r.word_coordinates_url
      ? r.word_coordinates_url.replace(/&q=[^&]*/, "").replace(/&relevant_snippet=[^&]*/, "")
      : svcId.startsWith("service/ndnp/")
        ? `https://tile.loc.gov/text-services/word-coordinates-service?segment=/${svcId}.xml&format=alto_xml`
        : "";
    return {
      key: "loc:" + r.id,
      source: "loc",
      title: name,
      subtitle: [place && U.titleCase(place), (r.language || [])[0]]
        .filter(Boolean)
        .join(" · "),
      date: r.date || "",
      year: U.yearOf(r.date),
      thumb: ((r.image_url || [])[1] || iu).split("#")[0],
      link: r.url || r.id,
      text: (r.description || []).join(" "),
      license:
        "Библиотека Конгресса США, общественное достояние (без известных ограничений)",
      _page: { iiif: { base, v: 2 }, width, height, wordsUrl },
      _raw: r,
    };
  }
  async function locWords(page) {
    const d = await U.fetchJSON(page.wordsUrl);
    const v = Object.values(d)[0];
    if (!v || !v.coords) return [];
    await iiifInfo(page);
    const s = page.width / +v.width;
    const out = [];
    for (const [term, occ] of Object.entries(v.coords)) {
      for (const o of occ) {
        const c = o.coordinates;
        if (!c || c[2] <= 0) continue;
        out.push({
          text: term,
          x: c[0] * s,
          y: c[1] * s,
          w: c[2] * s,
          h: c[3] * s,
        });
      }
    }
    return out;
  }
  reg({
    id: "loc",
    fromResult: locItem,
    /** Все выпуски, вышедшие в указанный день (YYYY-MM-DD): ищем по выдаче, отсортированной по дате */
    async issuesOn(date, { signal, onStep } = {}) {
      const y = date.slice(0, 4);
      const get = async (sp) =>
        U.fetchJSON(
          LOC +
            "?" +
            new URLSearchParams({
              fo: "json",
              c: "100",
              at: "results,pagination",
              dates: `${y}/${y}`,
              sb: "date",
              sp: String(sp),
            }),
          { timeout: 90000, retries: 1, signal },
        );
      const first = await get(1);
      const pages = Math.max(
        1,
        Math.ceil(((first.pagination && first.pagination.of) || 100) / 100),
      );
      let lo = 1,
        hi = pages,
        step = 0;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        const d = await get(mid);
        if (onStep) onStep(++step);
        const rs = d.results || [];
        if (!rs.length || rs[rs.length - 1].date < date) lo = mid + 1;
        else hi = mid;
      }
      const out = new Map();
      for (let sp = Math.max(1, lo - 1); sp <= Math.min(pages, lo + 3); sp++) {
        const rs = (await get(sp)).results || [];
        rs.filter(
          (r) => r.date === date && r.image_url && r.image_url.length,
        ).forEach((r) => out.set(r.id, r));
        if (rs.length && rs[rs.length - 1].date > date) break;
      }
      return [...out.values()].map(locItem);
    },
    name: "Газеты США",
    org: "Библиотека Конгресса · Chronicling America",
    years: [1770, 1963],
    hasWords: true,
    about:
      "Более 20 млн газетных полос 1770–1963 годов. У каждой страницы есть распознанный текст с координатами слов — их можно вырезать по одному.",
    langs: [
      ["", "любой язык"],
      ["english", "английский"],
      ["german", "немецкий"],
      ["french", "французский"],
      ["spanish", "испанский"],
      ["italian", "итальянский"],
      ["polish", "польский"],
      ["czech", "чешский"],
    ],
    presets: [
      ["", "всё подряд"],
      ["airship", "дирижабли"],
      ["circus", "цирк"],
      ["moon", "луна"],
      ["mystery", "тайны"],
      ["fashion", "мода"],
      ["automobile", "автомобили"],
      ["wonder", "чудеса"],
    ],
    async search({ q, from, to, page = 1, lang, preset, signal }) {
      const p = new URLSearchParams({
        fo: "json",
        c: "24",
        sp: String(page),
        at: "results,pagination",
      });
      const query = [q, preset].filter(Boolean).join(" ");
      if (query) p.set("q", query);
      if (from || to) p.set("dates", `${from || 1770}/${to || 1963}`);
      if (lang) p.set("fa", "language:" + lang);
      const d = await U.fetchJSON(LOC + "?" + p.toString(), {
        timeout: 90000,
        retries: 1,
        signal,
      });
      const items = (d.results || [])
        .filter((r) => r.image_url && r.image_url.length)
        .map(locItem);
      const pg = d.pagination || {};
      return { items, total: pg.of || items.length, more: !!pg.next };
    },
    async open(item) {
      const pg = item._page;
      const page = {
        index: 0,
        label: item.date,
        thumb: item.thumb,
        iiif: pg.iiif,
        width: pg.width,
        height: pg.height,
        wordsUrl: pg.wordsUrl,
        wordsFn: pg.wordsUrl
          ? function () {
              return locWords(this);
            }
          : null,
      };
      return {
        key: item.key,
        source: "loc",
        title: item.title,
        date: item.date,
        year: item.year,
        link: item.link,
        text: item.text,
        license: item.license,
        pages: [page],
      };
    },
    /** Найти слово в газетах и вырезать самое крупное его появление (обычно — из заголовка) */
    async cutWord(word, { from, to, skip = 0, signal } = {}) {
      const p = new URLSearchParams({
        fo: "json",
        c: "8",
        q: word,
        at: "results,pagination",
      });
      if (from || to) p.set("dates", `${from || 1770}/${to || 1963}`);
      const d = await U.fetchJSON(LOC + "?" + p.toString(), {
        timeout: 90000,
        retries: 1,
        signal,
      });
      const res = (d.results || []).filter(
        (r) => r.word_coordinates_url && r.image_url,
      );
      let tried = 0;
      for (const r of res.slice(skip)) {
        if (tried++ > 4) break;
        try {
          const it = locItem(r);
          const wc = await U.fetchJSON(r.word_coordinates_url, { signal });
          const v = Object.values(wc)[0];
          // сначала точные совпадения слова (а не «moon-ground»), среди них — самые крупные, из заголовков
          const norm = (t) =>
            String(t)
              .toLowerCase()
              .replace(/[^\p{L}\p{N}]/gu, "");
          const terms = Object.entries((v && v.searchTerms) || {});
          const exact = terms.filter(([t]) => norm(t) === norm(word));
          const boxes = (exact.length ? exact : terms).flatMap(([, b]) => b);
          if (!boxes.length) continue;
          boxes.sort((a, b) => b[3] - a[3]);
          const page = {
            iiif: it._page.iiif,
            width: it._page.width,
            height: it._page.height,
          };
          await iiifInfo(page);
          const s = page.width / +v.width;
          const [bx, by, bw, bh] = boxes[0].map((n) => n * s);
          const pad = bh * 0.22;
          const { canvas } = await Src.cropRegion(
            page,
            { x: bx - pad, y: by - pad, w: bw + pad * 2, h: bh + pad * 2 },
            700,
          );
          return {
            canvas,
            meta: {
              text: word,
              title: it.title,
              date: it.date,
              source: "loc",
              link: it.link,
              license: it.license,
            },
          };
        } catch (e) {
          /* пробуем следующую газету */
        }
      }
      return null;
    },
  });

  /* ============ Internet Archive ============ */
  const IA_PRESETS = [
    ["magazines", "Все журналы", "collection:magazine_rack"],
    ["krokodil", "«Крокодил» (СССР)", "collection:krokodil_magazine"],
    ["ogonek", "«Огонёк»", "collection:sparkmagazine"],
    [
      "soviet",
      "Советские журналы",
      "collection:magazine_rack AND language:(rus OR Russian)",
    ],
    [
      "murzilka",
      "«Мурзилка» и детские",
      "title:(мурзилка OR пионер OR костёр OR веселые)",
    ],
    ["pulp", "Pulp-фантастика 1920–50-х", "collection:pulpmagazinearchive"],
    [
      "mechanics",
      "Popular Mechanics / Science",
      'collection:magazine_rack AND title:("popular science" OR "popular mechanics" OR "science and invention")',
    ],
    ["newspapers", "Газеты", "collection:newspapers"],
  ];
  function iaLabel(l) {
    if (!l) return "";
    if (typeof l === "string") return l;
    const v = Object.values(l)[0];
    return Array.isArray(v) ? v[0] : String(v || "");
  }
  reg({
    id: "ia",
    name: "Журналы мира",
    org: "Internet Archive",
    years: [1850, 2005],
    hasWords: true,
    about:
      "Сотни тысяч журналов и газет: «Крокодил», «Огонёк», «Мурзилка», американская pulp-фантастика, Popular Mechanics. У многих выпусков есть распознанный текст с координатами.",
    presets: IA_PRESETS.map(([id, label]) => [id, label]),
    async search({ q, from, to, page = 1, preset = "magazines" }) {
      const pr = IA_PRESETS.find((p) => p[0] === preset) || IA_PRESETS[0];
      let query = `mediatype:texts AND (${pr[2]})`;
      if (q) query += ` AND (${q.replace(/[():]/g, " ")})`;
      if (from || to) query += ` AND year:[${from || 1500} TO ${to || 2030}]`;
      const p = new URLSearchParams({
        q: query,
        rows: "24",
        page: String(page),
        output: "json",
      });
      for (const f of ["identifier", "title", "year", "date", "imagecount"])
        p.append("fl[]", f);
      p.append("sort[]", "downloads desc");
      const d = await U.fetchJSON(
        "https://archive.org/advancedsearch.php?" + p.toString(),
      );
      const docs = (d.response && d.response.docs) || [];
      const items = docs.map((x) => ({
        key: "ia:" + x.identifier,
        source: "ia",
        id: x.identifier,
        title: Array.isArray(x.title) ? x.title[0] : x.title || x.identifier,
        subtitle: x.imagecount ? x.imagecount + " стр." : "",
        date: (x.date || "").slice(0, 10) || (x.year ? String(x.year) : ""),
        year: +x.year || U.yearOf(x.date) || U.yearOf(x.title),
        thumb: `https://archive.org/services/img/${encodeURIComponent(x.identifier)}`,
        link: `https://archive.org/details/${encodeURIComponent(x.identifier)}`,
        text: Array.isArray(x.title) ? x.title[0] : x.title || "",
        license: "Internet Archive — проверьте права на конкретный выпуск",
      }));
      const total = (d.response && d.response.numFound) || items.length;
      return { items, total, more: page * 24 < total };
    },
    async open(item) {
      const m = await U.fetchJSON(
        `https://iiif.archive.org/iiif/3/${encodeURIComponent(item.id)}/manifest.json`,
        { timeout: 60000 },
      );
      const canv = (m.items || []).slice(0, 400);
      const pages = canv
        .map((c, i) => {
          const body = (((c.items || [])[0] || {}).items || [])[0]?.body || {};
          const svc = [].concat(body.service || [])[0] || {};
          const base = svc.id || svc["@id"] || "";
          const anno = ((c.annotations || [])[0] || {}).id;
          const label = iaLabel(c.label) || "стр. " + (i + 1);
          return {
            index: i,
            label,
            iiif: base ? { base, v: 3 } : null,
            url: base ? null : body.id,
            // настоящий размер скана узнаём из info.json: «холст» манифеста бывает другим
            width: base ? 0 : c.width,
            height: base ? 0 : c.height,
            canvasW: c.width,
            canvasH: c.height,
            thumb: base ? `${base}/full/200,/0/default.jpg` : body.id,
            wordsFn: anno
              ? async function () {
                  const a = await U.fetchJSON(anno, { retries: 0 });
                  if (this.iiif) await iiifInfo(this);
                  const k =
                    this.canvasW && this.width ? this.width / this.canvasW : 1;
                  const out = [];
                  for (const it of a.items || []) {
                    const txt = String((it.body && it.body.value) || "").trim();
                    const tg =
                      typeof it.target === "string"
                        ? it.target
                        : (it.target && (it.target.id || it.target.source)) ||
                          "";
                    const mm = tg.match(/xywh=(\d+),(\d+),(\d+),(\d+)/);
                    if (!txt || !mm) continue;
                    out.push({
                      text: txt,
                      x: +mm[1] * k,
                      y: +mm[2] * k,
                      w: +mm[3] * k,
                      h: +mm[4] * k,
                    });
                  }
                  return out;
                }
              : null,
          };
        })
        .filter((p) => p.iiif || p.url);
      const summary = iaLabel(m.summary);
      return {
        key: item.key,
        source: "ia",
        title: iaLabel(m.label) || item.title,
        date: item.date,
        year: item.year,
        link: item.link,
        text: [item.title, summary].filter(Boolean).join(". "),
        license: item.license,
        pages,
      };
    },
  });

  /* ============ Wikimedia Commons ============ */
  const COMMONS_PRESETS = [
    ["newspaper front page", "газетные полосы"],
    ["magazine cover", "обложки журналов"],
    ["poster", "плакаты"],
    ["Soviet poster", "советские плакаты"],
    ["advertisement vintage", "старая реклама"],
    ["postcard", "открытки"],
    ["engraving", "гравюры"],
    ["old map", "старые карты"],
    ["", "свой запрос"],
  ];
  reg({
    id: "commons",
    name: "Плакаты и обложки",
    org: "Wikimedia Commons",
    years: [1500, 2000],
    hasWords: false,
    about:
      "Свободные изображения: газетные полосы, обложки, плакаты, реклама, открытки. Лицензия — в карточке каждой вырезки. Годы фильтруются по дате снимка, если она известна.",
    presets: COMMONS_PRESETS.map(([q, l]) => [q, l]),
    async search({ q, from, to, page = 1, preset = "newspaper front page" }) {
      const query = ["filetype:bitmap", preset, q].filter(Boolean).join(" ");
      const p = new URLSearchParams({
        action: "query",
        generator: "search",
        gsrsearch: query,
        gsrnamespace: "6",
        gsrlimit: "30",
        gsroffset: String((page - 1) * 30),
        prop: "imageinfo",
        iiprop: "url|size|extmetadata",
        iiurlwidth: "1280",
        iiextmetadatafilter:
          "DateTimeOriginal|ImageDescription|LicenseShortName|Artist|ObjectName",
        format: "json",
        origin: "*",
      });
      const d = await U.fetchJSON(
        "https://commons.wikimedia.org/w/api.php?" + p.toString(),
      );
      const pages = Object.values((d.query && d.query.pages) || {}).sort(
        (a, b) => a.index - b.index,
      );
      let items = pages
        .filter((pg) => pg.imageinfo && pg.imageinfo[0])
        .map((pg) => {
          const ii = pg.imageinfo[0],
            em = ii.extmetadata || {};
          const val = (k) => U.stripHtml((em[k] || {}).value || "");
          const date = val("DateTimeOriginal");
          const full = ii.thumburl || ii.url;
          const thumb = /\/1280px-/.test(full)
            ? full.replace("/1280px-", "/330px-")
            : full;
          return {
            key: "commons:" + pg.pageid,
            source: "commons",
            title:
              val("ObjectName") ||
              pg.title
                .replace(/^File:/, "")
                .replace(/\.[a-z0-9]+$/i, "")
                .replace(/_/g, " "),
            subtitle: val("LicenseShortName"),
            date,
            year: U.yearOf(date),
            thumb,
            full,
            link:
              ii.descriptionurl ||
              `https://commons.wikimedia.org/?curid=${pg.pageid}`,
            text: val("ImageDescription"),
            license: [
              val("Artist"),
              val("LicenseShortName"),
              "Wikimedia Commons",
            ]
              .filter(Boolean)
              .join(" · "),
          };
        });
      if (from || to)
        items = items.filter(
          (it) =>
            !it.year || ((!from || it.year >= from) && (!to || it.year <= to)),
        );
      return {
        items,
        total:
          (d.query && d.query.searchinfo && d.query.searchinfo.totalhits) ||
          null,
        more: !!d.continue,
      };
    },
    async open(item) {
      return {
        key: item.key,
        source: "commons",
        title: item.title,
        date: item.date,
        year: item.year,
        link: item.link,
        text: item.text,
        license: item.license,
        pages: [
          { index: 0, label: item.title, thumb: item.thumb, url: item.full },
        ],
      };
    },
  });

  /* ============ Europeana ============ */
  reg({
    id: "europeana",
    name: "Архивы Европы",
    org: "Europeana",
    years: [1600, 2000],
    hasWords: false,
    about:
      "Открытые фонды европейских музеев и библиотек. Работает на демо-ключе; свой ключ можно вписать в настройках. Многие записи доступны только как превью.",
    presets: [
      ["newspaper OR gazeta OR zeitung OR journal", "газеты"],
      ["magazine cover OR illustrated magazine", "журналы"],
      ["poster OR plakat OR affiche", "плакаты"],
      ["advertisement OR reklama OR werbung", "реклама"],
      ["", "свой запрос"],
    ],
    async search({
      q,
      from,
      to,
      page = 1,
      preset = "newspaper OR gazeta OR zeitung OR journal",
    }) {
      const key = U.ls.get("europeanaKey", "") || "api2demo";
      const query =
        [preset && `(${preset})`, q && `(${q})`]
          .filter(Boolean)
          .join(" AND ") || "*";
      const p = new URLSearchParams({
        wskey: key,
        query,
        reusability: "open",
        media: "true",
        thumbnail: "true",
        rows: "24",
        start: String((page - 1) * 24 + 1),
        profile: "standard",
      });
      p.append("qf", "TYPE:IMAGE");
      if (from || to) p.append("qf", `YEAR:[${from || 1000} TO ${to || 2030}]`);
      const d = await U.fetchJSON(
        "https://api.europeana.eu/record/v2/search.json?" + p.toString(),
      );
      const items = (d.items || [])
        .map((it) => {
          const years = (it.year || []).map(Number).filter(Boolean).sort();
          const prev = (it.edmPreview || [])[0] || "";
          const shown = (it.edmIsShownBy || [])[0] || "";
          return {
            key: "eu:" + it.id,
            source: "europeana",
            title: (it.title || [])[0] || "Без названия",
            subtitle: (it.dataProvider || [])[0] || "",
            date: years.length ? String(years[0]) : "",
            year: years[0] || null,
            thumb: prev ? prev + "&size=w200" : "",
            full: /\.(jpe?g|png|gif|webp)(\?|$)/i.test(shown) ? shown : "",
            preview: prev ? prev + "&size=w400" : "",
            link: it.guid || "https://www.europeana.eu/item" + it.id,
            text: [(it.title || [])[0], (it.dcDescription || [])[0] || ""].join(
              ". ",
            ),
            license: [
              (it.dataProvider || [])[0],
              (it.rights || [])[0],
              "Europeana",
            ]
              .filter(Boolean)
              .join(" · "),
          };
        })
        .filter((x) => x.thumb);
      return {
        items,
        total: d.totalResults || items.length,
        more: page * 24 < (d.totalResults || 0),
      };
    },
    async open(item) {
      return {
        key: item.key,
        source: "europeana",
        title: item.title,
        date: item.date,
        year: item.year,
        link: item.link,
        text: item.text,
        license: item.license,
        pages: [
          {
            index: 0,
            label: item.title,
            thumb: item.thumb,
            url: item.full || item.preview,
            fallbackUrls: [item.preview],
          },
        ],
      };
    },
  });

  /* ============ Типография (работает без сети) ============ */
  function typoDoc(seed, lang, year) {
    const kinds = ["front", "text", "front"];
    let main = null;
    const pages = kinds.map((kind, i) => ({
      index: i,
      label: "полоса " + (i + 1),
      kind,
      seed: seed + i * 101,
      get canvas() {
        if (!this._np)
          this._np = V.Proc.newspaper({
            seed: this.seed,
            lang,
            year,
            kind: this.kind,
          });
        if (i === 0) main = this._np;
        return this._np.canvas;
      },
      get thumb() {
        if (!this._thumb) {
          const c = this.canvas,
            t = U.canvas(200, (200 * c.height) / c.width);
          t.getContext("2d").drawImage(c, 0, 0, t.width, t.height);
          this._thumb = t.toDataURL("image/jpeg", 0.7);
        }
        return this._thumb;
      },
      wordsFn: async function () {
        this.canvas;
        return this._np.words;
      },
    }));
    const first = pages[0];
    first.canvas;
    main = first._np;
    return { title: main.title, date: main.date, text: main.text, pages };
  }
  reg({
    id: "typo",
    name: "Типография",
    org: "офлайн-генератор",
    years: [1880, 1960],
    hasWords: true,
    about:
      "Газеты, которых никогда не было: печатаются прямо в браузере, без интернета. Шапки, заголовки, растровые картинки и реклама — всё можно резать.",
    langs: [
      ["ru", "дореформенный русский"],
      ["en", "английский"],
    ],
    presets: [["", "свежий тираж"]],
    async search({ q = "", from, to, page = 1, lang = "ru" }) {
      await V.Proc.fontsReady;
      const items = [];
      for (let i = 0; i < 12; i++) {
        const seed = U.hashStr(q + ":" + page + ":" + i + ":" + lang);
        const r = U.rng(seed);
        const year = r.int(from || 1880, to || 1960);
        const doc = typoDoc(seed, lang === "en" ? "en" : "ru", year);
        items.push({
          key: "typo:" + seed,
          source: "typo",
          seed,
          lang,
          title: doc.title,
          subtitle: "3 полосы",
          date: doc.date,
          year,
          thumb: doc.pages[0].thumb,
          link: "",
          text: doc.text,
          license: "сгенерировано Типографией",
          _doc: doc,
        });
      }
      return { items, total: null, more: true };
    },
    async open(item) {
      const d = item._doc || typoDoc(item.seed, item.lang, item.year);
      return {
        key: item.key,
        source: "typo",
        title: d.title,
        date: d.date,
        year: item.year,
        link: "",
        text: d.text,
        license: item.license,
        pages: d.pages,
      };
    },
  });

  /* ============ Свои сканы ============ */
  Src.fromFiles = async (files) => {
    const pages = [];
    let i = 0;
    for (const f of files) {
      if (!/^image\//.test(f.type)) continue;
      const url = URL.createObjectURL(f);
      pages.push({ index: i++, label: f.name, thumb: url, url });
    }
    if (!pages.length)
      throw new Error("Нужны файлы изображений (JPG, PNG, WebP)");
    return {
      key: "local:" + U.uid(),
      source: "local",
      title: files[0].name.replace(/\.[^.]+$/, ""),
      date: "",
      year: null,
      link: "",
      text: "",
      license: "ваш файл",
      pages,
    };
  };

  Src.label = (id) =>
    Src.byId[id] ? Src.byId[id].org : id === "local" ? "ваш файл" : id;
})(window.V);
