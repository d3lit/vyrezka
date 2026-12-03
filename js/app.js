/* Оболочка: вкладки, диалоги, настройки, запуск */
(function (V) {
  "use strict";
  const U = V.U,
    h = U.h,
    $ = U.$;
  const TABS = ["archive", "cutter", "desk", "story"];
  let deskVisited = false;

  const App = (V.App = { tab: "archive" });
  App.go = (tab) => {
    if (!TABS.includes(tab)) tab = "archive";
    App.tab = tab;
    U.$$(".tabs button").forEach((b) => {
      const on = b.dataset.tab === tab;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", String(on));
    });
    U.$$("main > .tab").forEach((s) =>
      s.classList.toggle("on", s.id === "tab-" + tab),
    );
    if (location.hash !== "#" + tab) history.replaceState(null, "", "#" + tab);
    if (tab !== "story" && V.Story.playing) V.Story.play(false);
    requestAnimationFrame(() => {
      if (tab === "cutter") V.Cutter.redraw();
      if (tab === "desk") {
        V.Desk.onShow();
        if (!deskVisited) {
          deskVisited = true;
          V.Desk.firstRun();
        }
      }
      if (tab === "story") V.Story.onShow();
    });
  };

  /* ---------- диалоги ---------- */
  App.dialog = (content) => {
    const d = $("#dlg");
    $("#dlgBody").replaceChildren(content);
    if (!d.open) {
      try {
        d.showModal();
      } catch (e) {
        d.setAttribute("open", "");
      }
    }
  };
  App.closeDialog = () => {
    const d = $("#dlg");
    if (d.open) d.close();
  };

  App.settings = () => {
    const key = h("input", {
      type: "password",
      value: V.AI.key(),
      placeholder: "sk-ant-…",
      autocomplete: "off",
      spellcheck: "false",
    });
    const model = h(
      "select",
      {},
      V.AI.MODELS.map(([v, l]) => h("option", { value: v }, l)),
    );
    model.value = V.AI.model();
    const vs = V.Voice.settings();
    const elKey = h("input", { type: "password", value: vs.key, placeholder: "ключ ElevenLabs", autocomplete: "off", spellcheck: "false" });
    const elVoice = h("input", { value: vs.voiceId, placeholder: "ID голоса", autocomplete: "off", spellcheck: "false" });
    const elModel = h("select", {}, V.Voice.MODELS.map(([v, l]) => h("option", { value: v }, l)));
    elModel.value = vs.model;
    const eu = h("input", {
      value: U.ls.get("europeanaKey", ""),
      placeholder: "api2demo (демо-ключ)",
      autocomplete: "off",
    });
    let armed = false;
    const clearBtn = h(
      "button",
      {
        type: "button",
        class: "btn sm",
        onclick: async () => {
          if (!armed) {
            armed = true;
            clearBtn.textContent = `Точно удалить все ${V.Lib.items.size} вырезок?`;
            return;
          }
          await V.Lib.remove([...V.Lib.items.keys()]);
          clearBtn.textContent = "Библиотека очищена";
        },
      },
      "Очистить библиотеку вырезок",
    );
    App.dialog(
      h(
        "div",
        {},
        h("h3", {}, "Настройки"),
        h("h2", {}, "Claude — рассказчик историй"),
        h(
          "p",
          { class: "muted" },
          "Без ключа истории сочиняются по встроенным сюжетам. С ключом Claude API сценарий пишет Claude: он читает найденные в архивах обрывки и придумывает связный сюжет. Ключ хранится только в этом браузере и отправляется только на api.anthropic.com. Ключ можно получить на console.anthropic.com.",
        ),
        h("p", { class: "muted small" }, "Нет Claude? ", h("a", { href: U.CLAUDE_REF, target: "_blank", rel: "noopener" }, "Зарегистрируйтесь по приглашению ↗"), " — с аккаунтом claude.ai работает и Les.Story, сценарный мастер для проработки историй."),
        h("label", { class: "field" }, h("span", {}, "Ключ Claude API"), key),
        h("label", { class: "field" }, h("span", {}, "Модель"), model),
        h("h2", {}, "Озвучка — ElevenLabs"),
        h("p", { class: "muted" }, "Лучшее качество русской речи по сравнениям 2026 года — у ElevenLabs и Яндекс SpeechKit. С ключом ElevenLabs кнопка «Озвучить» в «Историях» начитает заставку и все сцены. Голос — ID из библиотеки ElevenLabs (по умолчанию George; русские дикторы есть в Voice Library). Ключ хранится только в этом браузере и отправляется только на api.elevenlabs.io. Без ключа можно загрузить свои файлы озвучки из любого сервиса в карточки сцен."),
        h("p", { class: "muted small" }, "Нет ElevenLabs? ", h("a", { href: U.ELEVEN_REF, target: "_blank", rel: "noopener sponsored" }, "Зарегистрируйтесь по приглашению ↗"), " (партнёрская ссылка)."),
        h("label", { class: "field" }, h("span", {}, "Ключ ElevenLabs API"), elKey),
        h("div", { class: "row2" }, h("label", { class: "field" }, h("span", {}, "ID голоса"), elVoice), h("label", { class: "field" }, h("span", {}, "Модель"), elModel)),
        h("h2", {}, "Europeana"),
        h(
          "p",
          { class: "muted" },
          "Работает на общем демо-ключе. Если он упрётся в лимит — получите бесплатный ключ на pro.europeana.eu.",
        ),
        h("label", { class: "field" }, h("span", {}, "Ключ Europeana API"), eu),
        h("h2", {}, "Ещё нейросети студии"),
        h("p", { class: "muted small" }, "Чем мы пользуемся вне «Вырезки»: ", h("a", { href: U.MAGNIFIC_REF, target: "_blank", rel: "noopener sponsored" }, "Magnific ↗"), " — озвучка, апскейл и обработка картинок; ", h("a", { href: U.HIGGS_REF, target: "_blank", rel: "noopener sponsored" }, "Higgsfield ↗"), " — генерация видео и картинок. Ссылки партнёрские: регистрация по ним поддерживает проект."),
        h("h2", {}, "Данные"),
        h(
          "p",
          { class: "muted" },
          "Вырезки и истории хранятся в этом браузере (IndexedDB). Чтобы перенести историю — «Экспорт» во вкладке «Истории».",
        ),
        clearBtn,
        h(
          "div",
          { class: "foot" },
          h("button", { class: "btn", value: "cancel" }, "Закрыть"),
          h(
            "button",
            {
              class: "btn primary",
              value: "ok",
              onclick: () => {
                U.ls.set("claudeKey", key.value.trim());
                U.ls.set("claudeModel", model.value);
                U.ls.set("europeanaKey", eu.value.trim());
                V.Voice.save({ key: elKey.value.trim(), voiceId: elVoice.value.trim() || "JBFqnCBsd6RMkjVDRZzb", model: elModel.value });
                V.bus.emit("settings");
                U.toast("Настройки сохранены", "ok");
              },
            },
            "Сохранить",
          ),
        ),
      ),
    );
  };

  App.help = () => {
    const kb = (k) => h("span", { class: "kbd" }, k);
    App.dialog(
      h(
        "div",
        {},
        h("h3", {}, "Как работает «Вырезка»"),
        h(
          "p",
          {},
          h("b", {}, "Архив. "),
          "Пять источников: газеты США 1770–1963 (Библиотека Конгресса), журналы Internet Archive — «Крокодил», «Огонёк», «Мурзилка», pulp-фантастика, Popular Mechanics, — плакаты и обложки Wikimedia Commons, фонды Europeana и офлайн-Типография. Можно загрузить и свои сканы.",
        ),
        h(
          "p",
          {},
          h("b", {}, "Ножницы. "),
          "Рамка ",
          kb("R"),
          ", лассо ",
          kb("L"),
          ", многоугольник ",
          kb("P"),
          " (щелчки, ",
          kb("Enter"),
          " — вырезать), слова ",
          kb("W"),
          " — щёлкайте по распознанным словам, рука ",
          kb("H"),
          " или зажатый ",
          kb("Пробел"),
          ". Колесо мыши — масштаб. Края: рваный, ножницы, зубцы; обработка — сепия, ксерокс, газетный растр.",
        ),
        h(
          "p",
          {},
          h("b", {}, "Стол. "),
          "Девять стилей коллажа собираются из вырезок одним нажатием. Перетаскивайте куски, тяните красный уголок для поворота и масштаба. Каждому слою — своё появление и движение, сцене — камера, тряска, зерно и «кадры в секунду» для стоп-моушена. ",
          kb("Ctrl+Z"),
          " — отмена, ",
          kb("Ctrl+D"),
          " — копия, ",
          kb("[ ]"),
          " — порядок.",
        ),
        h(
          "p",
          {},
          h("b", {}, "Истории. "),
          "Задайте тему и жанр: приложение само найдёт в архивах страницы под каждую сцену, нарежет их, склеит коллажи, подпишет интертитрами и соединит переходами. Цитаты в подписях берутся из настоящего распознанного текста найденных газет. Кнопка «Озвучить» начитает подписи голосом (ElevenLabs, ключ — в настройках), «Музыка» подложит трек. Готовый фильм — в MP4/WebM со звуком или GIF; в конце — титры с источниками.",
        ),
        h(
          "p",
          { class: "muted" },
          "О правах: материалы Библиотеки Конгресса в Chronicling America находятся в общественном достоянии. У Internet Archive, Commons и Europeana права зависят от конкретного файла — лицензия показывается в подсказке вырезки и в титрах. Проверяйте её перед публикацией.",
        ),
        h(
          "div",
          { class: "foot" },
          h("button", { class: "btn primary", value: "ok" }, "Понятно"),
        ),
      ),
    );
  };

  async function init() {
    U.$$(".tabs button").forEach((b) =>
      b.addEventListener("click", () => App.go(b.dataset.tab)),
    );
    $("#btnSettings").addEventListener("click", App.settings);
    $("#btnHelp").addEventListener("click", App.help);
    const count = () => ($("#libCount").textContent = String(V.Lib.items.size));
    V.Lib.on("change", count);
    await V.Lib.load();
    count();
    V.Archive.init();
    V.Cutter.init();
    V.Desk.init();
    await V.Story.init();
    window.addEventListener("hashchange", () => App.go(location.hash.slice(1)));
    App.go(location.hash.slice(1) || "archive");
    if (!U.ls.get("seenHelp", false)) {
      U.ls.set("seenHelp", true);
      setTimeout(App.help, 600);
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init);
  else init();
})(window.V);
