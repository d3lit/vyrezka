/* Вырезка — общие помощники */
window.V = window.V || {};
(function (V) {
  "use strict";
  const U = (V.U = {});

  U.$ = (s, r = document) => r.querySelector(s);
  U.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  U.esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  U.uid = () =>
    Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
  U.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /** Элемент: U.h('div', {class:'x', onclick:fn}, 'текст', child) */
  U.h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on") && typeof v === "function")
        el.addEventListener(k.slice(2), v);
      else if (k === "class") el.className = v;
      else if (k === "style" && typeof v === "object")
        Object.assign(el.style, v);
      else if (k === "dataset") Object.assign(el.dataset, v);
      else if (k === "html") el.innerHTML = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.append(
        kid instanceof Node ? kid : document.createTextNode(String(kid)),
      );
    }
    return el;
  };

  /* ---------- случайность с зерном ---------- */
  U.hashStr = (s) => {
    let h = 2166136261 >>> 0;
    s = String(s);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  U.hash2 = (a, b) => {
    let h =
      Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^
      Math.imul(b + 0x7f4a7c15, 0xc2b2ae35);
    h ^= h >>> 15;
    h = Math.imul(h, 0x2c1b3c6d);
    h ^= h >>> 12;
    return (h >>> 0) / 4294967296;
  };
  U.rng = (seed) => {
    let a = (typeof seed === "number" ? seed : U.hashStr(seed)) >>> 0;
    const r = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.range = (x, y) => x + r() * (y - x);
    r.int = (x, y) => Math.floor(x + r() * (y - x + 1));
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    r.chance = (p) => r() < p;
    r.sign = () => (r() < 0.5 ? -1 : 1);
    r.shuffle = (arr) => {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    };
    r.gauss = () => (r() + r() + r() - 1.5) / 1.5;
    r.logRange = (x, y) => Math.exp(r.range(Math.log(x), Math.log(y)));
    return r;
  };

  U.ease = {
    linear: (t) => t,
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inCubic: (t) => t * t * t,
    inOutCubic: (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    outBack: (t) => {
      const c1 = 1.70158,
        c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    outElastic: (t) =>
      t === 0
        ? 0
        : t === 1
          ? 1
          : Math.pow(2, -10 * t) *
              Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) +
            1,
    outBounce: (t) => {
      const n1 = 7.5625,
        d1 = 2.75;
      if (t < 1 / d1) return n1 * t * t;
      if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
      if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
      return n1 * (t -= 2.625 / d1) * t + 0.984375;
    },
  };

  /* ---------- холсты и картинки ---------- */
  U.canvas = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  U.toBlob = (c, type = "image/png", q) =>
    new Promise((res, rej) =>
      c.toBlob((b) => (b ? res(b) : rej(new Error("toBlob"))), type, q),
    );

  const imgCache = new Map();
  /** Загрузка картинки с CORS (нужно, чтобы потом резать её на холсте). */
  U.loadImage = (url, { timeout = 45000, cache = true } = {}) => {
    if (cache && imgCache.has(url)) return imgCache.get(url);
    const p = new Promise((res, rej) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      const tm = setTimeout(() => {
        img.src = "";
        rej(new Error("Картинка грузится слишком долго"));
      }, timeout);
      img.onload = () => {
        clearTimeout(tm);
        res(img);
      };
      img.onerror = () => {
        clearTimeout(tm);
        rej(new Error("Не удалось загрузить изображение"));
      };
      img.src = url;
    });
    if (cache) {
      imgCache.set(url, p);
      p.catch(() => imgCache.delete(url));
      if (imgCache.size > 120) imgCache.delete(imgCache.keys().next().value);
    }
    return p;
  };
  U.blobToCanvas = async (blob) => {
    let bmp;
    if (window.createImageBitmap) {
      try {
        bmp = await createImageBitmap(blob);
      } catch (e) {
        bmp = null;
      }
    }
    if (!bmp) {
      const url = URL.createObjectURL(blob);
      bmp = await U.loadImage(url, { cache: false });
      URL.revokeObjectURL(url);
    }
    const c = U.canvas(bmp.width, bmp.height);
    c.getContext("2d").drawImage(bmp, 0, 0);
    if (bmp.close) bmp.close();
    return c;
  };
  U.download = (blob, name) => {
    const a = U.h("a", { href: URL.createObjectURL(blob), download: name });
    document.body.append(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 2000);
  };

  /* ---------- сеть ---------- */
  U.fetchJSON = async (url, { timeout = 30000, retries = 2, signal } = {}) => {
    for (let attempt = 0; ; attempt++) {
      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), timeout);
      const onAbort = () => ctrl.abort();
      if (signal) signal.addEventListener("abort", onAbort);
      try {
        const r = await fetch(url, { signal: ctrl.signal });
        if ((r.status === 429 || r.status >= 500) && attempt < retries) {
          await U.sleep(1500 * (attempt + 1) + Math.random() * 800);
          continue;
        }
        if (!r.ok) throw new Error(`Сервер ответил ${r.status}`);
        return await r.json();
      } catch (e) {
        if (signal && signal.aborted) throw new Error("Отменено");
        if (attempt < retries && e.name !== "SyntaxError") {
          await U.sleep(1200 * (attempt + 1));
          continue;
        }
        if (e.name === "AbortError")
          throw new Error("Источник не ответил вовремя");
        if (e instanceof TypeError)
          throw new Error(
            "архив не ответил (нет сети или он ограничил число запросов)",
          );
        throw e;
      } finally {
        clearTimeout(tm);
        if (signal) signal.removeEventListener("abort", onAbort);
      }
    }
  };

  /* ---------- текст ---------- */
  U.stripHtml = (s) => {
    // DOMParser не выполняет скрипты и не грузит картинки — безопасно для чужого HTML
    const doc = new DOMParser().parseFromString(String(s || ""), "text/html");
    return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
  };
  U.yearOf = (s) => {
    const m = String(s || "").match(/\b(1[5-9]\d\d|20[0-2]\d)\b/);
    return m ? +m[1] : null;
  };
  const VOWELS = /[aeiouyаеёиоуыэюя]/i;
  /** Слово похоже на настоящее (а не на мусор распознавания)? */
  U.goodWord = (w) =>
    /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё'’-]{1,}$/.test(w) &&
    VOWELS.test(w) &&
    !/(.)\1\1/.test(w);
  /** Вытащить из распознанного текста читаемые фрагменты по 3–9 слов. */
  U.fragments = (text, { min = 3, max = 9, keywords = [] } = {}) => {
    const words = String(text || "")
      .replace(/[«»"“”„]/g, " ")
      .split(/\s+/)
      .filter(Boolean);
    const out = [];
    let run = [];
    const flush = () => {
      if (run.length >= min) {
        for (let i = 0; i < run.length; i += max) {
          const part = run.slice(i, i + max);
          if (part.length >= min) out.push(part.join(" "));
        }
      }
      run = [];
    };
    for (const raw of words) {
      const w = raw.replace(/^[^\wА-Яа-яЁё]+|[^\wА-Яа-яЁё.!?,;:]+$/g, "");
      const core = w.replace(/[.!?,;:]+$/, "");
      if (U.goodWord(core) && core.length < 18) {
        run.push(w);
        if (/[.!?]$/.test(w)) flush();
      } else flush();
    }
    flush();
    const kw = keywords.map((k) => k.toLowerCase()).filter(Boolean);
    const score = (f) => {
      const l = f.toLowerCase();
      let s = Math.min(f.split(" ").length, 7);
      for (const k of kw) if (l.includes(k)) s += 6;
      if (/^[A-ZА-ЯЁ]/.test(f)) s += 1;
      return s;
    };
    return out
      .map((f) => ({ f, s: score(f) }))
      .sort((a, b) => b.s - a.s)
      .map((x) => x.f);
  };
  /** Приглашение в Claude для тех, у кого его ещё нет (реферальная ссылка автора проекта) */
  U.CLAUDE_REF = "https://claude.ai/referral/lO-RI6Xuuw?s=claude_ai";
  /** Партнёрские ссылки автора проекта на другие нейросети студии */
  U.ELEVEN_REF = "https://try.elevenlabs.io/jo39m6nyd710";
  U.MAGNIFIC_REF = "https://referral.magnific.com/mzbaeePK";
  U.HIGGS_REF = "https://higgsfield.ai?fpr=den-901ad0";
  U.cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  U.titleCase = (s) =>
    String(s || "")
      .toLowerCase()
      .replace(/(^|[\s(\-])([a-zа-яё])/g, (m, a, b) => a + b.toUpperCase());

  /* ---------- интерфейс ---------- */
  U.toast = (msg, type = "info", ms = 3200) => {
    const box = document.getElementById("toasts");
    if (!box) return;
    const t = U.h("div", { class: "toast " + type, role: "status" }, msg);
    box.append(t);
    setTimeout(() => t.classList.add("out"), ms);
    setTimeout(() => t.remove(), ms + 400);
  };
  U.debounce = (fn, ms = 200) => {
    let t;
    return (...a) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...a), ms);
    };
  };
  U.ls = {
    get(k, d) {
      try {
        const v = localStorage.getItem("vyrezka." + k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("vyrezka." + k, JSON.stringify(v));
      } catch (e) {
        /* хранилище недоступно */
      }
    },
  };

  /** Простейшая шина событий */
  U.emitter = () => {
    const m = new Map();
    return {
      on(ev, fn) {
        (m.get(ev) || m.set(ev, new Set()).get(ev)).add(fn);
        return () => m.get(ev).delete(fn);
      },
      emit(ev, ...a) {
        (m.get(ev) || []).forEach((fn) => {
          try {
            fn(...a);
          } catch (e) {
            console.error(e);
          }
        });
      },
    };
  };
  V.bus = U.emitter();

  /** Ограничитель параллельных задач */
  U.limiter = (n) => {
    let active = 0;
    const q = [];
    const next = () => {
      if (active >= n || !q.length) return;
      active++;
      const { fn, res, rej } = q.shift();
      fn()
        .then(res, rej)
        .finally(() => {
          active--;
          next();
        });
    };
    return (fn) =>
      new Promise((res, rej) => {
        q.push({ fn, res, rej });
        next();
      });
  };
})(window.V);
