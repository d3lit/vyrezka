/* Дизайн-система фильма: токены (цвет, шрифт, размер, движение) для каждой стилистики.
   Все размеры — доли высоты кадра (H), всё время — секунды. Подробности — DESIGN-SYSTEM.md */
(function (V) {
  "use strict";
  const F = V.Proc.FONTS;

  /* ---------- шкала шрифтов: модульная, шаг 1.25 от подписи ---------- */
  const base = 0.05; // подпись (кегль плашки) = 5% высоты кадра: читается с телефона
  const TYPE = {
    tag: base * 0.56, // датлайн, счётчик, источник
    caption: base, // подпись диктора
    lead: base * 1.25, // вторая строка заголовка, подзаголовок
    title: base * 2.4, // название фильма
    number: base * 3.05, // главная цифра сцены
  };

  /* ---------- движение ---------- */
  const MOTION = {
    snap: 0.18, // штамп, появление цифры
    quick: 0.35, // слово подписи, подчёркивание
    base: 0.6, // переход камеры между битами
    slow: 1.2, // дыхание камеры внутри бита
    beatMin: 1.8, // короче бит не читается
    beatMax: 3.4, // длиннее — кадр «застаивается»
    wordLead: 0.08, // слово появляется чуть раньше, чем звучит
  };

  /* ---------- сетка ---------- */
  const GRID = {
    margin: 0.06, // поля по ширине
    safeTop: 0.07,
    capZone: 0.22, // нижняя зона под подпись: туда не ставим героя
    eye: 0.42, // высота «линии взгляда» для героя в крупном плане (доля H)
  };

  /* ---------- палитры стилистик ----------
     ink — текст на листе, accent — единственный акцентный цвет (одна функция: «смотри сюда»),
     mark — маркер под ключевым словом, pen — цвет пометок поверх вырезок */
  const LOOK = {
    default: {
      dark: false,
      ink: "#141210",
      accent: "#d7261e",
      mark: "#f2d04a",
      pen: "#d7261e",
      display: F.serif,
      body: F.serif,
      tag: F.grotesk,
      num: F.didone,
    },
    chronicle: {
      dark: false,
      ink: "#141210",
      accent: "#d7261e",
      mark: "#f2d04a",
      pen: "#c81e16",
      display: F.serif,
      body: F.serif,
      tag: F.grotesk,
      num: F.didone,
    },
    dada: {
      dark: false,
      ink: "#141210",
      accent: "#d7261e",
      mark: "#f2d04a",
      pen: "#141210",
      display: F.didone,
      body: F.serif,
      tag: F.grotesk,
      num: F.heavy,
    },
    constr: {
      dark: false,
      ink: "#141210",
      accent: "#d7261e",
      mark: "#141210",
      markFg: "#ffffff",
      pen: "#d7261e",
      display: F.constr,
      body: F.grotesk,
      tag: F.grotesk,
      num: F.constr,
    },
    silent: {
      dark: true,
      ink: "#f0eadc",
      accent: "#e8dcc0",
      mark: "#e8dcc0",
      markFg: "#141210",
      pen: "#f0eadc",
      display: F.serif,
      body: F.serif,
      tag: F.serif,
      num: F.serif,
    },
    noir: {
      dark: true,
      ink: "#e8e2d2",
      accent: "#e8e2d2",
      mark: "#e8e2d2",
      markFg: "#0d0c0b",
      pen: "#f4f0e6",
      display: F.mono,
      body: F.mono,
      tag: F.mono,
      num: F.mono,
    },
    zine: {
      dark: false,
      ink: "#141210",
      accent: "#ff2d7a",
      mark: "#ff2d7a",
      markFg: "#ffffff",
      pen: "#ff2d7a",
      display: F.russo,
      body: F.russo,
      tag: F.mono,
      num: F.heavy,
    },
    popart: {
      dark: false,
      ink: "#141210",
      accent: "#e8231c",
      mark: "#f7d548",
      pen: "#141210",
      display: F.russo,
      body: F.russo,
      tag: F.russo,
      num: F.heavy,
    },
    theatre: {
      dark: false,
      ink: "#2b2118",
      accent: "#b3261e",
      mark: "#e9c46a",
      pen: "#b3261e",
      display: F.display,
      body: F.serif,
      tag: F.serif,
      num: F.display,
    },
    blueprint: {
      dark: true,
      ink: "#ffffff",
      accent: "#ffffff",
      mark: "#ffffff",
      markFg: "#0b2a52",
      pen: "#ffffff",
      display: F.mono,
      body: F.mono,
      tag: F.mono,
      num: F.mono,
    },
    album: {
      dark: false,
      ink: "#2b1d0e",
      accent: "#b3261e",
      mark: "#e9c46a",
      pen: "#2b1d0e",
      display: F.hand,
      body: F.mono,
      tag: F.mono,
      num: F.hand,
    },
    newsreel: {
      dark: false,
      ink: "#141210",
      accent: "#d7261e",
      mark: "#f2d04a",
      pen: "#d7261e",
      display: F.grotesk,
      body: F.grotesk,
      tag: F.grotesk,
      num: F.grotesk,
    },
  };

  const DS = (V.DS = { TYPE, MOTION, GRID, LOOK });
  DS.look = (id) => Object.assign({}, LOOK.default, LOOK[id] || {});
  /** Тёмная ли бумага сцены — для пометок, которые должны быть видны поверх */
  DS.darkPaper = (type) => ["black", "blueprint", "red"].includes(type);
})(window.V);
