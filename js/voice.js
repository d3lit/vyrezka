/* Озвучка: синтез речи (ElevenLabs), свои аудиофайлы, музыкальная подложка, воспроизведение и запись в фильм */
(function (V) {
  "use strict";
  const U = V.U;
  const Vo = (V.Voice = {});

  /* ---------- настройки ---------- */
  Vo.MODELS = [
    ["eleven_multilingual_v2", "Multilingual v2 — ровный дикторский"],
    ["eleven_v3", "Eleven v3 — выразительный, понимает [теги]"],
  ];
  Vo.settings = () =>
    Object.assign(
      {
        key: "",
        voiceId: "JBFqnCBsd6RMkjVDRZzb",
        model: "eleven_multilingual_v2",
        stability: 0.45,
      },
      U.ls.get("voice", {}),
    );
  Vo.save = (s) => U.ls.set("voice", Object.assign(Vo.settings(), s));
  Vo.ready = () => !!Vo.settings().key;

  /* ---------- звук ---------- */
  let actx = null;
  Vo.ctx = () =>
    (actx = actx || new (window.AudioContext || window.webkitAudioContext)());
  const decoded = new Map();
  Vo.decode = async (data, ctx = Vo.ctx()) => {
    const key = data.length + ":" + data.slice(-64);
    if (decoded.has(key)) return decoded.get(key);
    const buf = await (await fetch(data)).arrayBuffer();
    const ab = await new Promise((res, rej) =>
      ctx.decodeAudioData(buf, res, rej),
    );
    decoded.set(key, ab);
    return ab;
  };
  const toData = (blob) =>
    new Promise((res) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.readAsDataURL(blob);
    });
  const pack = async (blob, label) => {
    const data = await toData(blob);
    const ab = await Vo.decode(data);
    return { data, dur: ab.duration, voice: label };
  };

  /** Синтез через ElevenLabs. Ключ хранится только в этом браузере и уходит только на api.elevenlabs.io */
  Vo.tts = async (text, { signal } = {}) => {
    const s = Vo.settings();
    if (!s.key)
      throw new Error("Нужен ключ ElevenLabs — впишите его в настройках");
    const r = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(s.voiceId)}?output_format=mp3_44100_128`,
      {
        method: "POST",
        signal,
        headers: {
          "xi-api-key": s.key,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: s.model,
          voice_settings: { stability: s.stability, similarity_boost: 0.75 },
        }),
      },
    );
    if (r.status === 401) throw new Error("ElevenLabs не принял ключ");
    if (r.status === 429)
      throw new Error("ElevenLabs: слишком много запросов, подождите минуту");
    if (!r.ok)
      throw new Error(
        `ElevenLabs ответил ${r.status}: ${(await r.text()).slice(0, 160)}`,
      );
    return pack(await r.blob(), `ElevenLabs · ${s.model}`);
  };
  /** Свой файл: озвучка из любого сервиса (Яндекс, Magnific, запись с микрофона) */
  Vo.fromFile = (file) => pack(file, file.name);

  /**
   * Воспроизвести озвучку с момента from (секунды истории).
   * cues — [{at, voice}], music — {data, gain}. opts.dest — куда вести звук (для записи фильма).
   * Музыка приседает под голосом, как у диктора кинохроники.
   */
  Vo.start = async (
    cues,
    music,
    from = 0,
    { ctx = Vo.ctx(), dest = null } = {},
  ) => {
    if (ctx.state === "suspended") await ctx.resume().catch(() => {});
    const out = ctx.createGain();
    out.connect(ctx.destination);
    if (dest) out.connect(dest);
    const t0 = ctx.currentTime + 0.05;
    const nodes = [];
    for (const c of cues) {
      if (c.at + (c.voice.dur || 0) <= from) continue;
      try {
        const ab = await Vo.decode(c.voice.data, ctx);
        const src = ctx.createBufferSource();
        src.buffer = ab;
        src.connect(out);
        const when = t0 + Math.max(0, c.at - from),
          offset = Math.max(0, from - c.at);
        src.start(when, offset);
        nodes.push(src);
      } catch (e) {
        console.warn("голос не воспроизвёлся", e);
      }
    }
    if (music && music.data) {
      try {
        const ab = await Vo.decode(music.data, ctx);
        const src = ctx.createBufferSource(),
          g = ctx.createGain();
        src.buffer = ab;
        src.loop = true;
        src.connect(g).connect(out);
        const base = music.gain == null ? 0.18 : music.gain,
          low = base * 0.35;
        g.gain.setValueAtTime(base, t0);
        for (const c of cues) {
          const a = t0 + c.at - from,
            b = a + (c.voice.dur || 0);
          if (b <= t0) continue;
          g.gain.setTargetAtTime(low, Math.max(t0, a - 0.15), 0.08);
          g.gain.setTargetAtTime(base, Math.max(t0, b + 0.1), 0.25);
        }
        src.start(t0, from % ab.duration);
        nodes.push(src);
      } catch (e) {
        console.warn("музыка не воспроизвелась", e);
      }
    }
    return {
      stop: () => {
        nodes.forEach((n) => {
          try {
            n.stop();
          } catch (e) {
            /* уже остановлен */
          }
        });
        out.disconnect();
      },
    };
  };
})(window.V);
