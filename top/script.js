/*
  Шаблон сайту — збирає сторінку з data.js (window.SITE).
  Цей файл однаковий для всіх клієнтів, редагувати його не потрібно.
  Типи шаблону (SITE.type): "cafe" | "auto" | "dental" | "flowers".
*/
(function () {
  "use strict";

  var S = window.SITE;
  var app = document.getElementById("app");
  if (!S) { app.innerHTML = '<p style="padding:40px;text-align:center">Не знайдено data.js</p>'; return; }

  // ---------- Налаштування типів ----------
  var TYPES = {
    cafe:    { catalogId: "menu",     catalogNav: "Меню",    pricePrefix: "",    allTab: "Усе",         layout: "list" },
    auto:    { catalogId: "services", catalogNav: "Послуги", pricePrefix: "від ", allTab: "Усі послуги", layout: "list" },
    dental:  { catalogId: "services", catalogNav: "Послуги", pricePrefix: "від ", allTab: "Усі послуги", layout: "list", form: true, doctors: true },
    flowers: { catalogId: "catalog",  catalogNav: "Букети",  pricePrefix: "від ", allTab: "Усі",         layout: "cards", order: true }
  };
  var T = TYPES[S.type] || TYPES.cafe;

  // ---------- Утиліти ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) { return Number(n).toLocaleString("uk-UA").replace(/\s/g, " "); }
  function price(item) {
    return (item.pricePrefix != null ? item.pricePrefix : T.pricePrefix) + money(item.price) + " ₴" + (item.unit ? " " + item.unit : "");
  }

  var phone = String(S.phone).replace(/[^\d+]/g, "");
  var LINK = {
    tel: "tel:" + phone,
    viber: "viber://chat?number=" + encodeURIComponent(phone),
    tg: "https://t.me/" + phone
  };
  function viberWithText(text) { return LINK.viber + "&draft=" + encodeURIComponent(text); }

  // ---------- Тема ----------
  var rootStyle = document.documentElement.style;
  Object.keys(S.theme || {}).forEach(function (k) {
    rootStyle.setProperty("--" + k.replace(/[A-Z]/g, function (m) { return "-" + m.toLowerCase(); }), S.theme[k]);
  });

  // ---------- <head> ----------
  document.title = (S.seo && S.seo.title) || S.name;
  var md = document.querySelector('meta[name="description"]');
  if (md && S.seo) md.setAttribute("content", S.seo.description || "");
  var mt = document.querySelector('meta[name="theme-color"]');
  if (mt && S.theme) mt.setAttribute("content", S.theme.accent);
  var ic = document.querySelector('link[rel="icon"]');
  if (ic) ic.href = "data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>" + S.logoEmoji + "</text></svg>");

  // ---------- Кнопки зв'язку ----------
  var ICON = {
    call: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>',
    viber: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2C6.5 2 2 5.9 2 10.7c0 2.7 1.4 5.1 3.7 6.7V22l4.1-2.4c.7.1 1.4.2 2.2.2 5.5 0 10-3.9 10-8.8S17.5 2 12 2z"/></svg>',
    tg: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.4 3.6 2.9 10.8c-1.2.5-1.2 1.2 0 1.6l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.7c.3-1.3-.5-1.9-1.7-1.1zM9.6 14.3l8.3-7.6-6.9 8.8-.3 3.3-1.1-4.5z"/></svg>'
  };
  var BTN = {
    call:  { href: LINK.tel,   cls: "btn--primary", icon: ICON.call, label: "Подзвонити" },
    viber: { href: LINK.viber, cls: "btn--viber",   icon: ICON.viber, label: "Viber" },
    tg:    { href: LINK.tg,    cls: "btn--tg",      icon: ICON.tg, label: "Telegram" }
  };
  function btn(kind, label, extra) {
    var b = BTN[kind];
    var ext = kind === "tg" ? ' target="_blank" rel="noopener"' : "";
    return '<a href="' + b.href + '" class="btn ' + b.cls + " " + (extra || "") + '"' + ext + ' aria-label="' + esc(label || b.label) + '">' +
      b.icon + " <span>" + esc(label || b.label) + "</span></a>";
  }
  function contactButtons(extra, labels) {
    labels = labels || {};
    return btn("call", labels.call || "Подзвонити", extra) + btn("viber", labels.viber || "Viber", extra) + btn("tg", labels.tg || "Telegram", extra);
  }

  // ---------- Години роботи ----------
  var DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"];
  var DAYS_ACC = ["понеділок", "вівторок", "середу", "четвер", "п'ятницю", "суботу", "неділю"];
  var H = S.hours; // 7 елементів, з понеділка: ["09:00","19:00"] або null
  var offLabel = S.hoursOffLabel || "вихідний";
  function hm(s) { return s.replace(/^0/, ""); }
  function mins(s) { var p = s.split(":"); return (+p[0]) * 60 + (+p[1]); }
  function rangeText(h) { return h ? hm(h[0]) + "–" + hm(h[1]) : offLabel; }
  var uniform = H.every(function (h) { return h && h[0] === H[0][0] && h[1] === H[0][1]; });
  function groups() {
    var out = [];
    H.forEach(function (h, i) {
      var key = rangeText(h), last = out[out.length - 1];
      if (last && last.key === key) last.to = i; else out.push({ from: i, to: i, key: key, off: !h });
    });
    return out;
  }
  function groupLabel(g) { return g.from === g.to ? DAYS[g.from] : DAYS[g.from] + "–" + DAYS[g.to]; }
  var hoursSummary = uniform ? "Щодня " + rangeText(H[0]) : groups().map(function (g) { return groupLabel(g) + " " + g.key; }).join(", ");

  function kyivNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Kyiv", hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false }).formatToParts(new Date());
      var get = function (t) { return (parts.find(function (p) { return p.type === t; }) || {}).value; };
      var idx = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
      return { m: (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10), d: idx[get("weekday")] };
    } catch (e) {
      var n = new Date();
      return { m: n.getHours() * 60 + n.getMinutes(), d: (n.getDay() + 6) % 7 };
    }
  }
  function openStatus() {
    var n = kyivNow(), today = H[n.d];
    if (today && n.m >= mins(today[0]) && n.m < mins(today[1])) return { cls: "is-open", text: "Зараз відчинено · до " + hm(today[1]), day: n.d };
    if (!today && S.hoursOffLabel) return { cls: "is-note", text: "Сьогодні — " + S.hoursOffLabel, day: n.d };
    if (today && n.m < mins(today[0])) return { cls: "is-closed", text: "Зачинено · відкриємось сьогодні о " + hm(today[0]), day: n.d };
    for (var k = 1; k <= 7; k++) {
      var j = (n.d + k) % 7;
      if (H[j]) return { cls: "is-closed", text: "Зачинено · відкриємось " + (k === 1 ? "завтра" : "у " + DAYS_ACC[j]) + " о " + hm(H[j][0]), day: n.d };
    }
    return { cls: "is-closed", text: "Зачинено", day: n.d };
  }

  // ---------- Навігація ----------
  var nav = [];
  if (S.about) nav.push(["about", S.about.nav || "Про нас"]);
  if (S.catalog) nav.push([T.catalogId, S.catalog.nav || T.catalogNav]);
  if (T.form && S.form) nav.push(["booking", S.form.nav || "Запис"]);
  (S.promos || []).forEach(function (p) { if (p.nav) nav.push([p.id, p.nav]); });
  nav.push(["hours", "Години"]);
  nav.push(["contacts", "Контакти"]);

  document.getElementById("top").innerHTML =
    '<div class="container topbar__inner">' +
      '<a href="#top" class="logo" aria-label="' + esc(S.name) + ' — на початок"><span class="logo__icon">' + S.logoEmoji + '</span><span class="logo__text">' + esc(S.shortName || S.name) + "</span></a>" +
      '<nav class="nav" id="nav" aria-label="Головне меню">' + nav.map(function (n) { return '<a href="#' + n[0] + '">' + esc(n[1]) + "</a>"; }).join("") + "</nav>" +
      btn("call", "Подзвонити", "btn--sm topbar__call") +
      '<button class="burger" id="burger" aria-label="Відкрити меню" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>' +
    "</div>";

  // ---------- Секції ----------
  var html = "";
  var hero = S.hero || {};
  var he = hero.emojis || [];

  html +=
    '<section class="hero"><div class="hero__bg" aria-hidden="true"><span class="blob blob--1"></span><span class="blob blob--2"></span>' +
      he.slice(0, 4).map(function (e, i) { return '<span class="float float--' + (i + 1) + '">' + e + "</span>"; }).join("") +
    '</div><div class="container hero__inner">' +
      '<span class="status" id="open-status"><span class="status__dot"></span><span class="status__text">' + esc(hoursSummary) + "</span></span>" +
      (hero.kicker ? '<p class="hero__kicker">' + esc(hero.kicker) + "</p>" : "") +
      '<h1 class="hero__title">' + (hero.titleBefore ? esc(hero.titleBefore) + " " : "") + '<span class="hl">' + esc(hero.titleHighlight || S.name) + "</span></h1>" +
      '<p class="hero__lead">' + esc(hero.lead) + "</p>" +
      '<div class="hero__actions">' + btn("call", "Подзвонити", "btn--lg") + btn("viber", "Viber", "btn--lg") + btn("tg", "Telegram", "btn--lg") + "</div>" +
      (hero.chips ? '<ul class="chips">' + hero.chips.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "") +
    "</div></section>";

  // Про нас / Чому ми
  if (S.about) {
    var a = S.about;
    html +=
      '<section class="section" id="about"><div class="container">' +
        '<p class="eyebrow">' + esc(a.eyebrow || "Про нас") + '</p><h2 class="section__title">' + esc(a.title) + "</h2>" +
        (a.text ? '<p class="section__lead">' + esc(a.text) + "</p>" : "") +
        '<div class="features">' + (a.features || []).map(function (f) {
          return '<article class="feature"><div class="feature__icon">' + f.icon + "</div><h3>" + esc(f.title) + "</h3><p>" + esc(f.text) + "</p></article>";
        }).join("") + "</div>" +
      "</div></section>";
  }

  // Каталог: меню / послуги / букети
  if (S.catalog) {
    var c = S.catalog;
    var cats = c.categories || [];
    var tabs = cats.length > 1
      ? '<div class="tabs" role="tablist" aria-label="Категорії"><button class="tab is-active" role="tab" aria-selected="true" data-filter="all">' + esc(T.allTab) + "</button>" +
        cats.map(function (k) { return '<button class="tab" role="tab" aria-selected="false" data-filter="' + esc(k.id) + '">' + esc(k.name) + "</button>"; }).join("") + "</div>"
      : "";
    var catName = {};
    cats.forEach(function (k) { catName[k.id] = k.name; });

    var items = (c.items || []).map(function (it, i) {
      var g = it.bg ? ' style="--g1:' + it.bg[0] + ";--g2:" + it.bg[1] + '"' : "";
      if (T.layout === "cards") {
        return '<article class="card" data-cat="' + esc(it.cat) + '">' +
          '<div class="card__img"' + g + '>' + (it.tag ? '<span class="card__tag">' + esc(it.tag) + "</span>" : "") + "<span>" + it.emoji + "</span></div>" +
          '<div class="card__body"><h3>' + esc(it.name) + "</h3>" + (it.desc ? "<p>" + esc(it.desc) + "</p>" : "") +
          '<div class="card__foot"><span class="card__price">' + price(it) + '</span><button class="btn btn--primary btn--sm" data-order="' + i + '">Замовити</button></div></div>' +
        "</article>";
      }
      return '<article class="item" data-cat="' + esc(it.cat) + '"><div class="item__emoji"' + g + ">" + it.emoji + "</div>" +
        '<div class="item__body"><div class="item__head"><h3>' + esc(it.name) + '</h3><span class="price">' + price(it) + "</span></div>" +
        (it.desc ? "<p>" + esc(it.desc) + "</p>" : "") + "</div></article>";
    }).join("");

    html +=
      '<section class="section section--tint" id="' + T.catalogId + '"><div class="container">' +
        '<p class="eyebrow">' + esc(c.eyebrow || T.catalogNav) + '</p><h2 class="section__title">' + esc(c.title) + "</h2>" +
        (c.text ? '<p class="section__lead">' + esc(c.text) + "</p>" : "") +
        tabs +
        '<div class="' + (T.layout === "cards" ? "card-grid" : "list-grid") + '" id="catalog-grid">' + items + "</div>" +
        (c.note ? '<p class="note note--center">' + esc(c.note) + "</p>" : "") +
      "</div></section>";
  }

  // Лікарі (dental) — лише заглушки
  if (T.doctors && S.doctors) {
    var d = S.doctors, n = d.count || 3, cards = "";
    for (var i = 0; i < n; i++) {
      cards += '<article class="doctor"><div class="doctor__photo" aria-hidden="true">👤</div><h3>Фото та ім\'я лікаря</h3><p>' + esc((d.roles || [])[i] || "Спеціалізація") + "</p></article>";
    }
    html +=
      '<section class="section" id="doctors"><div class="container">' +
        '<p class="eyebrow">' + esc(d.eyebrow || "Лікарі") + '</p><h2 class="section__title">' + esc(d.title || "Наші лікарі") + "</h2>" +
        (d.text ? '<p class="section__lead">' + esc(d.text) + "</p>" : "") +
        '<div class="doctors">' + cards + "</div>" +
      "</div></section>";
  }

  // Онлайн-запис (dental)
  if (T.form && S.form) {
    var f = S.form;
    var opts = '<option value="">Оберіть послугу</option>';
    (S.catalog.categories || []).forEach(function (k) {
      var its = S.catalog.items.filter(function (it) { return it.cat === k.id; });
      opts += '<optgroup label="' + esc(k.name) + '">' + its.map(function (it) { return "<option>" + esc(it.name) + "</option>"; }).join("") + "</optgroup>";
    });
    opts += '<option>Не знаю — потрібна консультація</option>';
    html +=
      '<section class="section section--tint" id="booking"><div class="container booking">' +
        '<div><p class="eyebrow">' + esc(f.eyebrow || "Онлайн-запис") + '</p><h2 class="section__title">' + esc(f.title) + "</h2>" +
          '<p class="section__lead">' + esc(f.text) + "</p>" +
          (f.steps ? '<ol class="steps">' + f.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" : "") +
        "</div>" +
        '<form class="form" id="booking-form" novalidate>' +
          '<div class="field"><label for="f-name">Ім\'я</label><input id="f-name" name="name" autocomplete="name" placeholder="Як до вас звертатися" required><span class="field__error">Вкажіть ім\'я</span></div>' +
          '<div class="field"><label for="f-phone">Телефон</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+380" required><span class="field__error">Вкажіть номер телефону</span></div>' +
          '<div class="field"><label for="f-service">Послуга</label><select id="f-service" name="service">' + opts + "</select></div>" +
          '<div class="field"><label for="f-day">Бажаний день</label><input id="f-day" name="day" type="date"></div>' +
          '<div class="form__send"><button type="submit" class="btn btn--viber" data-via="viber">' + ICON.viber + ' <span>Надіслати у Viber</span></button><button type="submit" class="btn btn--tg" data-via="tg">' + ICON.tg + ' <span>Надіслати в Telegram</span></button></div>' +
          '<p class="form__hint">Дані нікуди не зберігаються: відкриється чат клініки з готовим текстом заявки. Або просто подзвоніть: <a href="' + LINK.tel + '">' + esc(S.phoneDisplay) + "</a></p>" +
        "</form>" +
      "</div></section>";
  }

  // Промо-блоки (доставка, запис, банкети…)
  (S.promos || []).forEach(function (p, idx) {
    var e = p.emojis || [];
    var list = p.steps
      ? '<ol class="steps">' + p.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>"
      : p.list ? '<ul class="checklist">' + p.list.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "";
    html +=
      '<section class="section' + (idx % 2 ? " section--tint" : "") + '" id="' + esc(p.id) + '"><div class="container promo">' +
        '<div><p class="eyebrow">' + esc(p.eyebrow) + '</p><h2 class="section__title">' + esc(p.title) + "</h2>" +
          '<p class="section__lead">' + esc(p.text) + "</p>" + list +
          '<div class="hero__actions">' + contactButtons("", p.buttons) + "</div>" +
          (p.note ? '<p class="note">' + esc(p.note) + "</p>" : "") +
        "</div>" +
        '<div class="promo__card" aria-hidden="true">' +
          e.slice(0, 4).map(function (x, i) { return '<span class="pe pe--' + (i + 1) + '">' + x + "</span>"; }).join("") +
          (p.caption ? '<div class="promo__caption"><strong>' + esc(p.caption[0]) + "</strong><span>" + esc(p.caption[1] || "") + "</span></div>" : "") +
        "</div>" +
      "</div></section>";
  });

  // Години роботи
  var hoursCard = uniform
    ? '<div class="hours__big">' + hm(H[0][0]) + " <span>–</span> " + hm(H[0][1]) + '</div><ul class="week">' +
      DAYS.map(function (d, i) { return '<li data-day="' + i + '">' + d + "</li>"; }).join("") + "</ul>"
    : '<ul class="rows">' + groups().map(function (g) {
        return '<li data-from="' + g.from + '" data-to="' + g.to + '"' + (g.off ? ' class="is-off"' : "") + "><span>" + groupLabel(g) + "</span><span>" + esc(g.key) + "</span></li>";
      }).join("") + "</ul>";
  html +=
    '<section class="section section--tint" id="hours"><div class="container hours">' +
      '<div><p class="eyebrow">Години роботи</p><h2 class="section__title">' + esc(S.hoursTitle || (uniform ? "Чекаємо щодня" : "Графік роботи")) + "</h2>" +
        '<p class="section__lead">' + esc(S.hoursNote || (uniform ? "Без вихідних." : "Перед візитом можна уточнити за телефоном.")) + "</p></div>" +
      '<div class="hours__card">' + hoursCard + '<p class="hours__now" id="hours-now"></p></div>' +
    "</div></section>";

  // Карта
  var q = encodeURIComponent(S.mapQuery || (S.address + ", " + S.city));
  html +=
    '<section class="section" id="map"><div class="container">' +
      '<p class="eyebrow">Як нас знайти</p><h2 class="section__title">' + esc(S.address) + ", " + esc(S.city) + "</h2>" +
      '<div class="map"><iframe title="' + esc(S.name) + ' на карті" src="https://www.google.com/maps?q=' + q + '&hl=uk&z=16&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>' +
      '<a class="btn btn--ghost map__link" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + q + '">🧭 Прокласти маршрут</a>' +
    "</div></section>";

  // Контакти
  html +=
    '<section class="section section--accent" id="contacts"><div class="container">' +
      '<p class="eyebrow">Контакти</p><h2 class="section__title">' + esc(S.contactsTitle || "Зателефонуйте або напишіть") + "</h2>" +
      '<div class="contacts">' +
        '<a class="contact" href="' + LINK.tel + '"><span class="contact__icon">📞</span><span><small>Телефон</small><strong>' + esc(S.phoneDisplay) + "</strong></span></a>" +
        '<a class="contact" href="' + LINK.viber + '"><span class="contact__icon">💬</span><span><small>Viber</small><strong>Написати в чат</strong></span></a>' +
        '<a class="contact" href="' + LINK.tg + '" target="_blank" rel="noopener"><span class="contact__icon">✈️</span><span><small>Telegram</small><strong>Написати в чат</strong></span></a>' +
        '<div class="contact"><span class="contact__icon">📍</span><span><small>Адреса</small><strong>' + esc(S.address) + ", " + esc(S.city) + "</strong></span></div>" +
        '<div class="contact"><span class="contact__icon">🕘</span><span><small>Години</small><strong>' + esc(hoursSummary) + "</strong></span></div>" +
      "</div>" +
    "</div></section>";

  app.innerHTML = html;

  document.getElementById("footer").innerHTML =
    '<div class="container footer__inner"><span>' + S.logoEmoji + " " + esc(S.name) + " · " + esc(S.city) + (S.region ? ", " + esc(S.region) : "") + "</span><span>© " + new Date().getFullYear() + "</span></div>";

  document.getElementById("callbar").innerHTML = btn("call", "Подзвонити") + btn("viber", "Viber") + btn("tg", "Telegram");

  // ---------- Поведінка ----------
  var topbar = document.getElementById("top");
  var callbar = document.getElementById("callbar");
  function onScroll() {
    var y = window.scrollY;
    topbar.classList.toggle("is-scrolled", y > 8);
    callbar.classList.toggle("is-visible", y > 420);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var burger = document.getElementById("burger");
  var navEl = document.getElementById("nav");
  function setMenu(open) {
    navEl.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
  }
  burger.addEventListener("click", function () { setMenu(!navEl.classList.contains("is-open")); });
  navEl.addEventListener("click", function (e) { if (e.target.tagName === "A") setMenu(false); });

  // Фільтр за категоріями
  var tabEls = document.querySelectorAll(".tab");
  tabEls.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var fl = tab.getAttribute("data-filter");
      tabEls.forEach(function (t) { var on = t === tab; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", String(on)); });
      document.querySelectorAll("#catalog-grid > [data-cat]").forEach(function (el) {
        el.classList.toggle("is-filtered", fl !== "all" && el.getAttribute("data-cat") !== fl);
      });
    });
  });

  // Статус «відчинено / зачинено»
  function updateStatus() {
    var st = openStatus();
    var el = document.getElementById("open-status");
    el.classList.remove("is-open", "is-closed", "is-note");
    el.classList.add(st.cls);
    el.querySelector(".status__text").textContent = st.text;
    document.getElementById("hours-now").textContent = st.text.replace(" · ", ". ");
    document.querySelectorAll(".week li, .rows li").forEach(function (li) {
      var on = li.hasAttribute("data-day")
        ? +li.getAttribute("data-day") === st.day
        : st.day >= +li.getAttribute("data-from") && st.day <= +li.getAttribute("data-to");
      li.classList.toggle("is-today", on);
    });
  }
  updateStatus();
  setInterval(updateStatus, 60 * 1000);

  // ---------- Буфер обміну, тост, шторка ----------
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).catch(fallback);
    fallback();
    return Promise.resolve();
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
    }
  }
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-shown"); }, 5000);
  }
  // Відкрити месенджер із текстом. Viber підставляє текст сам (draft),
  // у Telegram за номером текст передати не можна — тому копіюємо його в буфер.
  function sendVia(via, text) {
    copyText(text);
    if (via === "viber") {
      window.location.href = viberWithText(text);
      toast("Відкриваємо Viber. Якщо текст не з'явився — він скопійований, вставте його в чат.");
    } else {
      window.open(LINK.tg, "_blank", "noopener");
      toast("Текст скопійовано — вставте його в чат Telegram і надішліть.");
    }
  }

  var sheet = document.getElementById("sheet");
  function openSheet(title, text) {
    sheet.innerHTML =
      '<div class="sheet__box" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
        "<h3>" + esc(title) + '</h3><div class="sheet__msg">' + esc(text) + "</div>" +
        '<p class="sheet__hint">Оберіть, куди надіслати. У Telegram вставте скопійований текст.</p>' +
        '<div class="sheet__btns">' +
          '<button class="btn btn--viber btn--block" data-via="viber">' + ICON.viber + ' Надіслати у Viber</button>' +
          '<button class="btn btn--tg btn--block" data-via="tg">' + ICON.tg + ' Надіслати в Telegram</button>' +
          '<a class="btn btn--ghost btn--block" href="' + LINK.tel + '">' + ICON.call + ' Подзвонити</a>' +
          '<button class="sheet__close" data-close>Скасувати</button>' +
        "</div></div>";
    sheet.hidden = false;
    sheet.onclick = function (e) {
      var via = e.target.closest("[data-via]");
      if (via) { sendVia(via.getAttribute("data-via"), text); closeSheet(); return; }
      if (e.target === sheet || e.target.hasAttribute("data-close")) closeSheet();
    };
  }
  function closeSheet() { sheet.hidden = true; sheet.innerHTML = ""; }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeSheet(); setMenu(false); } });

  // Замовлення букета (flowers)
  if (T.order) {
    document.getElementById("catalog-grid").addEventListener("click", function (e) {
      var b = e.target.closest("[data-order]");
      if (!b) return;
      var it = S.catalog.items[+b.getAttribute("data-order")];
      openSheet("Замовлення", "Хочу замовити: " + it.name + " (" + price(it) + ")");
    });
  }

  // Форма запису (dental)
  var form = document.getElementById("booking-form");
  if (form) {
    var dayInput = form.querySelector("#f-day");
    var now = new Date();
    dayInput.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    var via = "viber";
    form.querySelectorAll("[data-via]").forEach(function (b) { b.addEventListener("click", function () { via = b.getAttribute("data-via"); }); });
    form.addEventListener("input", function (e) { var fld = e.target.closest(".field"); if (fld) fld.classList.remove("is-invalid"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fName = document.getElementById("f-name"), fPhone = document.getElementById("f-phone"), fService = document.getElementById("f-service");
      var name = fName.value.trim(), tel = fPhone.value.trim();
      var ok = true;
      [[fName, name.length >= 2], [fPhone, tel.replace(/\D/g, "").length >= 9]].forEach(function (p) {
        p[0].closest(".field").classList.toggle("is-invalid", !p[1]);
        if (!p[1]) ok = false;
      });
      if (!ok) { form.querySelector(".is-invalid input").focus(); return; }
      var day = "";
      if (dayInput.value) {
        var dt = new Date(dayInput.value + "T12:00:00");
        day = DAYS[(dt.getDay() + 6) % 7] + ", " + dt.toLocaleDateString("uk-UA");
      }
      var text = "Заявка на запис — " + S.name +
        "\nІм'я: " + name +
        "\nТелефон: " + tel +
        "\nПослуга: " + (fService.value || "не обрано") +
        "\nБажаний день: " + (day || "будь-який");
      sendVia(via, text);
    });
  }

  // Плавна поява блоків
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".feature, .item, .card, .doctor, .promo__card, .form, .hours__card, .map, .contact").forEach(function (el) {
      el.classList.add("reveal"); io.observe(el);
    });
  }
})();
