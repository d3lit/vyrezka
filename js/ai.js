/* Необязательный рассказчик на Claude: пишет план истории по найденным в архивах вырезкам */
(function (V) {
  "use strict";
  const U = V.U;
  const AI = (V.AI = {});
  AI.MODELS = [
    ["claude-opus-5-5", "Claude Opus 5.5 — лучшее качество"],
    ["claude-sonnet-5-5", "Claude Sonnet 5.5 — быстрее и дешевле"],
    ["claude-haiku-5-5", "Claude Haiku 5.5 — самый дешёвый"],
  ];
  AI.key = () => U.ls.get("claudeKey", "");
  AI.model = () => U.ls.get("claudeModel", "claude-opus-5-5");
  AI.ready = () => !!AI.key();

  /** Официальный SDK лежит рядом (vendor/anthropic-sdk.js) и подгружается только по требованию */
  AI.sdk = () => {
    if (window.Anthropic) return Promise.resolve(window.Anthropic);
    // однофайловая сборка держит SDK внутри страницы как неисполняемый текст
    const inl = document.getElementById("anthropic-sdk-src");
    if (inl) {
      const s = document.createElement("script");
      s.textContent = inl.textContent;
      document.head.append(s);
      return window.Anthropic
        ? Promise.resolve(window.Anthropic)
        : Promise.reject(new Error("SDK не загрузился"));
    }
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "vendor/anthropic-sdk.js";
      s.onload = () =>
        window.Anthropic
          ? res(window.Anthropic)
          : rej(new Error("SDK не загрузился"));
      s.onerror = () =>
        rej(new Error("Не найден файл vendor/anthropic-sdk.js"));
      document.head.append(s);
    });
  };

  const SCHEMA = (styles, transitions) => ({
    type: "object",
    properties: {
      title: { type: "string" },
      scenes: {
        type: "array",
        items: {
          type: "object",
          properties: {
            caption: { type: "string" },
            keywords_en: { type: "array", items: { type: "string" } },
            keywords_ru: { type: "array", items: { type: "string" } },
            mood: {
              type: "string",
              enum: ["calm", "tense", "chaos", "joy", "mystery", "sad"],
            },
            style: { type: "string", enum: styles },
            phrase: { type: "string" },
            transition: { type: "string", enum: transitions },
          },
          required: [
            "caption",
            "keywords_en",
            "keywords_ru",
            "mood",
            "style",
            "phrase",
            "transition",
          ],
          additionalProperties: false,
        },
      },
    },
    required: ["title", "scenes"],
    additionalProperties: false,
  });

  const SYSTEM = `You are the story editor of "Вырезка", a studio that makes short animated cut-and-paste films out of scanned public-domain newspapers and magazines (1850s–1960s). You plan a film scene by scene. The studio will search the archives with your keywords, cut pieces out of the scans and glue them into a collage for each scene, so every scene must be something that can be shown with old printed material: people, machines, animals, buildings, headlines, advertisements, weather, crowds.

Write all captions, the title and Russian keywords in Russian. Captions are read aloud by a narrator: one idea per scene, at most 18 words (about 120 characters), vivid and concrete. Start a caption with a short dateline of one to three words and a period when it helps orientation ("Лондон. …", "1934 год. …"). Where it is true to the material, include one concrete number with its unit ("−32 °C", "100 пассажиров", "19 дней"): it is shown on screen as a big stamp. Link scenes with "but" or "therefore", never "and then": each scene is a turn or a consequence of the previous one, and the last scene is a payoff or an irony, not one more item in a list. Put the strongest moment in the second-to-last scene. You may quote one of the archival snippets you are given, in its original language, inside «guillemets», when it fits the story; never invent a quotation and present it as archival. keywords_en are two or three concrete English nouns that old newspapers really printed (for example "airship", "circus", "detective", "telephone"), used to find matching scans. phrase is an optional slogan of at most four words to be printed in big cut-out letters on the collage, or an empty string.`;

  AI.planStory = async ({
    theme,
    genre,
    count,
    from,
    to,
    snippets = [],
    styles,
    transitions,
    signal,
  }) => {
    const Anthropic = await AI.sdk();
    const client = new Anthropic({
      apiKey: AI.key(),
      dangerouslyAllowBrowser: true,
      maxRetries: 2,
    });
    const model = AI.model();
    const lines = snippets
      .slice(0, 30)
      .map((s, i) => `${i + 1}. [${s.date || "?"}, ${s.title}] ${s.text}`);
    const styleList = styles.map(([id, d]) => `${id} — ${d}`).join("; ");
    const user = `Theme from the user: ${theme || "(none — invent one that suits the snippets)"}
Genre: ${genre}
Number of scenes: ${count}
Years of the archive material: ${from || "any"}–${to || "any"}

Collage styles you can choose per scene: ${styleList}.
Transitions between scenes: ${transitions.join(", ")}.

Archival snippets found for this theme (OCR, may contain errors):
${lines.length ? lines.join("\n") : "(nothing found — rely on the theme)"}

Plan the film: a short Russian title and exactly ${count} scenes.`;
    const req = {
      model,
      max_tokens: 16000,
      system: SYSTEM,
      messages: [{ role: "user", content: user }],
      output_config: {
        effort: "medium",
        format: {
          type: "json_schema",
          schema: SCHEMA(
            styles.map((s) => s[0]),
            transitions,
          ),
        },
      },
    };
    // Если модель откажет по соображениям безопасности, сервер сам повторит запрос на запасной модели
    if (/opus-5-5|sonnet-5-5/.test(model))
      Object.assign(req, {
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      });
    let resp;
    try {
      resp = await client.beta.messages.create(req, { signal });
    } catch (err) {
      if (err instanceof Anthropic.AuthenticationError)
        throw new Error("Claude не принял ключ — проверьте его в настройках");
      if (err instanceof Anthropic.PermissionDeniedError)
        throw new Error("У ключа нет доступа к выбранной модели");
      if (err instanceof Anthropic.RateLimitError)
        throw new Error("Слишком много запросов к Claude, подождите минуту");
      if (err instanceof Anthropic.APIConnectionError)
        throw new Error("Нет связи с Claude API");
      if (err instanceof Anthropic.APIError)
        throw new Error(
          `Claude API ответил ошибкой ${err.status || ""}: ${err.message}`,
        );
      throw err;
    }
    if (resp.stop_reason === "refusal")
      throw new Error(
        "Claude отказался писать эту историю — попробуйте другую тему",
      );
    if (resp.stop_reason === "max_tokens")
      throw new Error("Ответ Claude оборвался — уменьшите число сцен");
    const text = resp.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");
    let plan;
    try {
      plan = JSON.parse(text);
    } catch (e) {
      throw new Error("Claude вернул неожиданный ответ");
    }
    if (!plan.scenes || !plan.scenes.length)
      throw new Error("В плане нет сцен");
    return plan;
  };

  /** Проект Les.Story → подписи для диктора и поисковые слова (бит за битом, порядок и число сцен не меняются) */
  AI.adaptLes = async (plan, { signal } = {}) => {
    const Anthropic = await AI.sdk();
    const client = new Anthropic({ apiKey: AI.key(), dangerouslyAllowBrowser: true, maxRetries: 2 });
    const n = plan.scenes.length;
    const schema = {
      type: "object",
      properties: {
        scenes: { type: "array", items: { type: "object", properties: { caption: { type: "string" }, keywords_en: { type: "array", items: { type: "string" } } }, required: ["caption", "keywords_en"], additionalProperties: false } },
        cast: { type: "array", items: { type: "object", properties: { id: { type: "string" }, query_en: { type: "array", items: { type: "string" } } }, required: ["id", "query_en"], additionalProperties: false } },
      },
      required: ["scenes", "cast"],
      additionalProperties: false,
    };
    const user = `Film: «${plan.title}». ${plan.logline || ""}
Beats (one scene each, keep the order, exactly ${n}):
${plan.scenes.map((s, i) => `${i + 1}. [tension ${s.ten}/10${s.place ? ", place: " + s.place : ""}] ${s.full}`).join("\n")}

Characters:
${plan.cast.map((c) => `- id ${c.id}: ${c.name}${c.role ? ", " + c.role : ""}${c.look ? ", looks: " + c.look : ""}`).join("\n") || "(none)"}

For every beat write a Russian narrator caption (one idea, at most 18 words, start with a 1–3 word dateline and a period when it helps) and 2–3 concrete English nouns that old newspapers printed, to find matching scans. For every character give 1–3 English search words an old newspaper would print in a photo caption for such a person (e.g. "schoolgirl", "electrician", "landlady", "policeman").`;
    const resp = await client.messages.create(
      { model: AI.model(), max_tokens: 8000, system: SYSTEM, messages: [{ role: "user", content: user }], output_config: { effort: "low", format: { type: "json_schema", schema } } },
      { signal },
    );
    if (resp.stop_reason === "refusal") throw new Error("Claude отказался");
    const out = JSON.parse(resp.content.filter((b) => b.type === "text").map((b) => b.text).join(""));
    const scenes = plan.scenes.map((s, i) => {
      const a = out.scenes[i];
      return a ? { ...s, caption: a.caption || s.caption, keywords_en: a.keywords_en && a.keywords_en.length ? a.keywords_en : s.keywords_en } : s;
    });
    const cast = plan.cast.map((c) => {
      const a = (out.cast || []).find((x) => x.id === c.id);
      return a && a.query_en && a.query_en.length ? { ...c, query_en: a.query_en } : c;
    });
    return { ...plan, scenes, cast };
  };
})(window.V);
