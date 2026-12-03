/* Экспорт: PNG, видео (MediaRecorder), анимированный GIF (свой кодировщик) */
(function (V) {
  "use strict";
  const U = V.U;
  const X = (V.Export = {});

  X.videoMime = () => {
    if (!window.MediaRecorder) return null;
    const c = [
      "video/mp4;codecs=avc1.42E01E",
      "video/mp4",
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
    ];
    return (
      c.find((m) => {
        try {
          return MediaRecorder.isTypeSupported(m);
        } catch (e) {
          return false;
        }
      }) || null
    );
  };

  /**
   * Записать видео в реальном времени.
   * render(ctx, t, w, h) рисует кадр; duration в секундах.
   */
  /** Форматы, в которые браузер пишет видео вместе со звуком */
  X.videoAudioMime = () => {
    if (!window.MediaRecorder) return null;
    const c = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    return c.find((m) => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } }) || null;
  };
  /**
   * Записать видео в реальном времени.
   * render(ctx, t, w, h) рисует кадр; duration в секундах.
   * audio(audioCtx, dest) — необязательно: запускает звук в dest и возвращает {stop()}.
   */
  X.video = async ({ render, duration, w, h, fps = 30, onProgress, signal, audio }) => {
    const mime = audio ? X.videoAudioMime() : X.videoMime();
    if (!mime) throw new Error("Этот браузер не умеет записывать видео с холста");
    const c = U.canvas(w, h), ctx = c.getContext("2d");
    render(ctx, 0, w, h);
    const stream = c.captureStream(fps);
    let ac = null, sound = null;
    if (audio) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const dest = ac.createMediaStreamDestination();
      dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
      sound = await audio(ac, dest);
    }
    return new Promise((resolve, reject) => {
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 9_000_000, audioBitsPerSecond: 160_000 });
      const chunks = [];
      rec.ondataavailable = (e) => e.data && e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        if (sound) sound.stop();
        if (ac) ac.close();
        if (signal && signal.aborted) return reject(new Error("Отменено"));
        resolve({ blob: new Blob(chunks, { type: mime.split(";")[0] }), ext: mime.includes("mp4") ? "mp4" : "webm" });
      };
      rec.onerror = (e) => reject(e.error || new Error("Ошибка записи"));
      rec.start(250);
      const t0 = performance.now();
      const tick = () => {
        const t = (performance.now() - t0) / 1000;
        if ((signal && signal.aborted) || t >= duration) {
          render(ctx, Math.min(t, duration), w, h);
          setTimeout(() => rec.state !== "inactive" && rec.stop(), 120);
          if (onProgress) onProgress(1);
          return;
        }
        render(ctx, t, w, h);
        if (onProgress) onProgress(t / duration);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };

  /* ---------------- GIF ---------------- */
  function medianCut(samples, n) {
    // samples: Uint8Array RGB подряд
    const count = samples.length / 3;
    let boxes = [{ idx: Uint32Array.from({ length: count }, (_, i) => i) }];
    const range = (b) => {
      let mn = [255, 255, 255],
        mx = [0, 0, 0];
      for (const i of b.idx)
        for (let c = 0; c < 3; c++) {
          const v = samples[i * 3 + c];
          if (v < mn[c]) mn[c] = v;
          if (v > mx[c]) mx[c] = v;
        }
      const rg = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]];
      b.ch = rg.indexOf(Math.max(...rg));
      b.r = rg[b.ch] * Math.log2(b.idx.length + 1);
      return b;
    };
    boxes = boxes.map(range);
    while (boxes.length < n) {
      boxes.sort((a, b) => b.r - a.r);
      const b = boxes[0];
      if (!b || b.idx.length < 2 || b.r <= 0) break;
      const ch = b.ch;
      const arr = Array.from(b.idx).sort(
        (p, q) => samples[p * 3 + ch] - samples[q * 3 + ch],
      );
      const mid = arr.length >> 1;
      boxes.splice(
        0,
        1,
        range({ idx: Uint32Array.from(arr.slice(0, mid)) }),
        range({ idx: Uint32Array.from(arr.slice(mid)) }),
      );
    }
    return boxes.map((b) => {
      let r = 0,
        g = 0,
        bl = 0;
      for (const i of b.idx) {
        r += samples[i * 3];
        g += samples[i * 3 + 1];
        bl += samples[i * 3 + 2];
      }
      const k = b.idx.length || 1;
      return [Math.round(r / k), Math.round(g / k), Math.round(bl / k)];
    });
  }
  function lzw(indices, minCode, out) {
    const clear = 1 << minCode,
      eoi = clear + 1;
    let codeSize = minCode + 1,
      next = eoi + 1,
      table = new Map();
    let cur = 0,
      shift = 0;
    const buf = [];
    const emit = (code) => {
      cur |= code << shift;
      shift += codeSize;
      while (shift >= 8) {
        buf.push(cur & 255);
        cur >>>= 8;
        shift -= 8;
      }
    };
    emit(clear);
    let ib = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (ib << 8) | k;
      const c = table.get(key);
      if (c === undefined) {
        emit(ib);
        if (next === 4096) {
          emit(clear);
          next = eoi + 1;
          codeSize = minCode + 1;
          table = new Map();
        } else {
          if (next >= 1 << codeSize) codeSize++;
          table.set(key, next++);
        }
        ib = k;
      } else ib = c;
    }
    emit(ib);
    emit(eoi);
    if (shift > 0) buf.push(cur & 255);
    out.push(minCode);
    for (let i = 0; i < buf.length; i += 255) {
      const n = Math.min(255, buf.length - i);
      out.push(n);
      for (let j = 0; j < n; j++) out.push(buf[i + j]);
    }
    out.push(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  /** Анимированный GIF: кадры рисуются пошагово, поэтому результат не зависит от скорости компьютера */
  X.gif = async ({ render, duration, w, h, fps = 12, onProgress, signal }) => {
    const n = Math.max(1, Math.round(duration * fps));
    const c = U.canvas(w, h),
      ctx = c.getContext("2d", { willReadFrequently: true });
    // палитра по нескольким кадрам
    const samp = [];
    const sampleEvery = Math.max(1, Math.floor((w * h * 6) / 70000));
    for (let s = 0; s < 6; s++) {
      render(ctx, (duration * s) / 6, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      for (let i = 0; i < d.length; i += 4 * sampleEvery)
        samp.push(d[i], d[i + 1], d[i + 2]);
    }
    const pal = medianCut(Uint8Array.from(samp), 256);
    while (pal.length < 256) pal.push([0, 0, 0]);
    const cacheIdx = new Int16Array(32768).fill(-1);
    const nearest = (r, g, b) => {
      const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      let v = cacheIdx[key];
      if (v >= 0) return v;
      let best = 0,
        bd = 1e9;
      for (let i = 0; i < 256; i++) {
        const p = pal[i],
          dr = p[0] - r,
          dg = p[1] - g,
          db = p[2] - b,
          dd = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
        if (dd < bd) {
          bd = dd;
          best = i;
        }
      }
      cacheIdx[key] = best;
      return best;
    };
    const out = [];
    const str = (s) => {
      for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
    };
    const u16 = (v) => out.push(v & 255, (v >> 8) & 255);
    str("GIF89a");
    u16(w);
    u16(h);
    out.push(0xf7, 0, 0);
    for (const p of pal) out.push(p[0], p[1], p[2]);
    out.push(0x21, 0xff, 11);
    str("NETSCAPE2.0");
    out.push(3, 1);
    u16(0);
    out.push(0);
    const delay = Math.round(100 / fps);
    const idx = new Uint8Array(w * h);
    for (let f = 0; f < n; f++) {
      if (signal && signal.aborted) throw new Error("Отменено");
      render(ctx, f / fps, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      for (let y = 0, p = 0; y < h; y++) {
        for (let x = 0; x < w; x++, p++) {
          const o = p * 4,
            t = (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * 2.2;
          idx[p] = nearest(
            U.clamp(d[o] + t, 0, 255),
            U.clamp(d[o + 1] + t, 0, 255),
            U.clamp(d[o + 2] + t, 0, 255),
          );
        }
      }
      out.push(0x21, 0xf9, 4, 0x04);
      u16(delay);
      out.push(0, 0);
      out.push(0x2c);
      u16(0);
      u16(0);
      u16(w);
      u16(h);
      out.push(0);
      lzw(idx, 8, out);
      if (onProgress) onProgress((f + 1) / n);
      if (f % 2 === 0) await U.sleep(0);
    }
    out.push(0x3b);
    return new Blob([Uint8Array.from(out)], { type: "image/gif" });
  };

  X.png = async (render, w, h, name = "kollazh.png") => {
    const c = U.canvas(w, h);
    render(c.getContext("2d"), w, h);
    U.download(await U.toBlob(c), name);
  };
})(window.V);
