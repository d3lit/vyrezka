/* Хранилище: IndexedDB (вырезки, истории) с запасным вариантом в памяти */
(function (V) {
  "use strict";
  const U = V.U;
  const DB = "vyrezka",
    VER = 1,
    STORES = ["scraps", "projects"];
  let dbp = null;
  const mem = { scraps: new Map(), projects: new Map() };
  let memOnly = false;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise((res) => {
      try {
        const rq = indexedDB.open(DB, VER);
        rq.onupgradeneeded = () => {
          const db = rq.result;
          for (const s of STORES)
            if (!db.objectStoreNames.contains(s))
              db.createObjectStore(s, { keyPath: "id" });
        };
        rq.onsuccess = () => res(rq.result);
        rq.onerror = () => {
          memOnly = true;
          res(null);
        };
        rq.onblocked = () => {
          memOnly = true;
          res(null);
        };
      } catch (e) {
        memOnly = true;
        res(null);
      }
    });
    return dbp;
  }
  async function tx(store, mode, fn) {
    const db = await open();
    if (!db || memOnly) return fn(null);
    return new Promise((res, rej) => {
      const t = db.transaction(store, mode);
      const st = t.objectStore(store);
      let out;
      Promise.resolve(fn(st)).then((v) => (out = v));
      t.oncomplete = () => res(out);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error || new Error("abort"));
    });
  }
  const req = (r) =>
    new Promise((res, rej) => {
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });

  V.Store = {
    async put(store, obj) {
      if (memOnly || !(await open())) {
        mem[store].set(obj.id, obj);
        return;
      }
      try {
        await tx(store, "readwrite", (st) => req(st.put(obj)));
      } catch (e) {
        console.warn("IDB put", e);
        mem[store].set(obj.id, obj);
      }
    },
    async get(store, id) {
      if (memOnly || !(await open())) return mem[store].get(id);
      return tx(store, "readonly", (st) => req(st.get(id)));
    },
    async all(store) {
      if (memOnly || !(await open())) return [...mem[store].values()];
      try {
        return await tx(store, "readonly", (st) => req(st.getAll()));
      } catch (e) {
        return [...mem[store].values()];
      }
    },
    async del(store, id) {
      mem[store].delete(id);
      if (memOnly || !(await open())) return;
      await tx(store, "readwrite", (st) => req(st.delete(id)));
    },
  };

  /* ---------- Библиотека вырезок ---------- */
  const items = new Map(); // id -> {id, kind, w, h, blob, img, url, meta, created, fav}
  const ev = U.emitter();
  const Lib = (V.Lib = {
    items,
    on: ev.on,
    get: (id) => items.get(id),
    list(kind) {
      const arr = [...items.values()].sort((a, b) => b.created - a.created);
      return kind && kind !== "all" ? arr.filter((s) => s.kind === kind) : arr;
    },
    picked() {
      return this.list().filter((s) => s.fav);
    },
    async load() {
      const rows = await V.Store.all("scraps");
      for (const r of rows) {
        try {
          const img = await U.blobToCanvas(r.blob);
          items.set(r.id, { ...r, img, url: URL.createObjectURL(r.blob) });
        } catch (e) {
          console.warn("битая вырезка", r.id);
        }
      }
      ev.emit("change");
    },
    /** Добавить холст как вырезку. kind: cut | word | page | text */
    async add(canvas, meta = {}, kind = "cut") {
      const id = "s_" + U.uid();
      const blob = await U.toBlob(canvas);
      const rec = {
        id,
        kind,
        w: canvas.width,
        h: canvas.height,
        blob,
        meta,
        created: Date.now(),
        fav: false,
      };
      items.set(id, { ...rec, img: canvas, url: URL.createObjectURL(blob) });
      V.Store.put("scraps", rec);
      ev.emit("change");
      return id;
    },
    async remove(ids) {
      for (const id of [].concat(ids)) {
        const it = items.get(id);
        if (it && it.url) URL.revokeObjectURL(it.url);
        items.delete(id);
        await V.Store.del("scraps", id);
      }
      ev.emit("change");
    },
    setFav(id, v) {
      const it = items.get(id);
      if (!it) return;
      it.fav = v;
      const { img, url, ...rec } = it;
      V.Store.put("scraps", rec);
      ev.emit("change");
    },
    clearFav() {
      for (const it of items.values()) if (it.fav) this.setFav(it.id, false);
    },
    /** Слово-вырезка по тексту (для анонимок из газетных слов) */
    findWord(word) {
      const w = String(word)
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]/gu, "");
      if (!w) return null;
      const c = this.list("word").filter(
        (s) =>
          (s.meta.text || "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "") ===
          w,
      );
      return c.length ? c[Math.floor(Math.random() * c.length)] : null;
    },
    /** Импорт вырезки из dataURL (при загрузке проекта) */
    async importData(rec) {
      if (items.has(rec.id)) return rec.id;
      const blob = await (await fetch(rec.data)).blob();
      const img = await U.blobToCanvas(blob);
      const r = {
        id: rec.id,
        kind: rec.kind,
        w: img.width,
        h: img.height,
        blob,
        meta: rec.meta || {},
        created: rec.created || Date.now(),
        fav: false,
      };
      items.set(r.id, { ...r, img, url: URL.createObjectURL(blob) });
      V.Store.put("scraps", r);
      ev.emit("change");
      return r.id;
    },
  });
})(window.V);
