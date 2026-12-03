/* Панель библиотеки вырезок (используется в Ножницах и на Столе) */
(function (V) {
  "use strict";
  const U = V.U,
    h = U.h;
  const KINDS = [
    ["all", "Все"],
    ["cut", "Вырезки"],
    ["word", "Слова"],
    ["page", "Страницы"],
    ["fav", "★ Отмеченные"],
  ];

  V.LibUI = {
    mount(el, { title = "Библиотека", onPick = null, hint = "" } = {}) {
      const st = { filter: "all", select: false, sel: new Set() };
      const render = () => {
        const all = V.Lib.list();
        let list =
          st.filter === "fav"
            ? all.filter((s) => s.fav)
            : st.filter === "all"
              ? all
              : all.filter((s) => s.kind === st.filter);
        const shown = list.slice(0, 400);
        el.replaceChildren(
          h(
            "div",
            { class: "lib-head" },
            h("h2", {}, `${title} · ${all.length}`),
            h(
              "button",
              {
                class: "btn sm" + (st.select ? " ink" : ""),
                onclick: () => {
                  st.select = !st.select;
                  st.sel.clear();
                  render();
                },
              },
              st.select ? "Готово" : "Выбрать",
            ),
          ),
          h(
            "div",
            { class: "lib-filter", role: "group", "aria-label": "Фильтр" },
            KINDS.map(([k, l]) =>
              h(
                "button",
                {
                  class: st.filter === k ? "on" : "",
                  onclick: () => {
                    st.filter = k;
                    render();
                  },
                },
                l,
              ),
            ),
          ),
          shown.length
            ? h(
                "div",
                { class: "lib-grid" },
                shown.map((s) => item(s)),
              )
            : h(
                "div",
                { class: "lib-empty" },
                all.length
                  ? "В этой категории пусто."
                  : hint ||
                      "Пока ни одной вырезки. Откройте газету в Архиве и режьте!",
              ),
          st.select
            ? h(
                "div",
                { class: "lib-foot" },
                h(
                  "button",
                  {
                    class: "btn sm",
                    onclick: () => {
                      shown.forEach((s) => st.sel.add(s.id));
                      render();
                    },
                  },
                  "Выделить все",
                ),
                h(
                  "button",
                  {
                    class: "btn sm primary",
                    disabled: !st.sel.size,
                    onclick: async () => {
                      const n = st.sel.size;
                      await V.Lib.remove([...st.sel]);
                      st.sel.clear();
                      U.toast(`Удалено вырезок: ${n}`);
                    },
                  },
                  `Удалить (${st.sel.size})`,
                ),
              )
            : h(
                "div",
                { class: "lib-foot" },
                all.some((s) => s.fav)
                  ? h(
                      "button",
                      { class: "btn sm", onclick: () => V.Lib.clearFav() },
                      "Снять звёздочки",
                    )
                  : null,
              ),
        );
      };
      const item = (s) => {
        const m = s.meta || {};
        const tip = [
          m.text && `«${m.text}»`,
          m.title,
          m.date,
          m.license || V.Src.label(m.source),
        ]
          .filter(Boolean)
          .join(" · ");
        const b = h(
          "div",
          {
            class: "scrap" + (st.sel.has(s.id) ? " sel" : ""),
            title: tip,
            draggable: "true",
            tabindex: "0",
            role: "button",
            "aria-label":
              (m.text || m.title || "вырезка") + (onPick ? " — добавить" : ""),
            ondragstart: (e) => {
              e.dataTransfer.setData("text/x-scrap", s.id);
              e.dataTransfer.effectAllowed = "copy";
            },
            onclick: () => {
              if (st.select) {
                st.sel.has(s.id) ? st.sel.delete(s.id) : st.sel.add(s.id);
                render();
              } else if (onPick) onPick(s.id);
            },
            onkeydown: (e) => {
              if (e.key === "Enter") e.currentTarget.click();
              if (e.key === "Delete") V.Lib.remove(s.id);
            },
          },
          h("img", { src: s.url, alt: "", loading: "lazy" }),
          s.kind !== "cut"
            ? h(
                "span",
                { class: "kind" },
                { word: "слово", page: "стр.", text: "текст" }[s.kind] ||
                  s.kind,
              )
            : null,
          h(
            "button",
            {
              class: "fav" + (s.fav ? " on" : ""),
              title: "Отметить для генератора",
              "aria-label": "Отметить",
              onclick: (e) => {
                e.stopPropagation();
                V.Lib.setFav(s.id, !s.fav);
              },
            },
            svgUse("i-star"),
          ),
        );
        return b;
      };
      V.Lib.on("change", U.debounce(render, 60));
      render();
      return { render };
    },
  };
  function svgUse(id) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const u = document.createElementNS("http://www.w3.org/2000/svg", "use");
    u.setAttribute("href", "#" + id);
    s.append(u);
    return s;
  }
  V.svgUse = svgUse;
})(window.V);
