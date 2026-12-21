/* Dagens Gündem – tek sayfalık statik uygulama (GitHub Pages) */
(function () {
  "use strict";

  const SECTIONS = [
    { key: "norge",  route: "norge",  tr: "Norveç",    no: "Norge",  ikon: "🏔️", sub: "Ülke gündemi" },
    { key: "agder",  route: "agder",  tr: "Øst-Agder", no: "Arendal · Grimstad · Lillesand", ikon: "⚓", sub: "Arendal, Grimstad, Lillesand ve çevresi" },
    { key: "verden", route: "verden", tr: "Dünya",     no: "Verden", ikon: "🌍", sub: "Norveç'in konuştuğu dünya haberleri" }
  ];
  // Konu illüstrasyonları (telifsiz: emoji + degrade). Yeni tema eklemek için buraya satır ekle.
  const TEMA = {
    rett:      { ikon: "⚖️", tr: "Hukuk",      no: "Rett",       c1: "#2b3a67", c2: "#6c7fb8" },
    politikk:  { ikon: "🏛️", tr: "Siyaset",    no: "Politikk",   c1: "#7a1f2b", c2: "#d0566a" },
    valg:      { ikon: "🗳️", tr: "Seçim",      no: "Valg",       c1: "#4a2a7a", c2: "#9a72d6" },
    okonomi:   { ikon: "💰", tr: "Ekonomi",    no: "Økonomi",    c1: "#1f5c45", c2: "#4fae86" },
    landbruk:  { ikon: "🌾", tr: "Tarım",      no: "Landbruk",   c1: "#6b5214", c2: "#d4a83a" },
    helse:     { ikon: "🏥", tr: "Sağlık",     no: "Helse",      c1: "#0f5f73", c2: "#3fb5c9" },
    mat:       { ikon: "🍞", tr: "Toplum",     no: "Samfunn",    c1: "#8a4b14", c2: "#e39a4f" },
    samfunn:   { ikon: "🤝", tr: "Toplum",     no: "Samfunn",    c1: "#8a4b14", c2: "#e39a4f" },
    energi:    { ikon: "⚡", tr: "Enerji",     no: "Energi",     c1: "#0d3b66", c2: "#3a86c8" },
    krig:      { ikon: "🛡️", tr: "Savaş",      no: "Krig",       c1: "#3d3d3d", c2: "#8a8f98" },
    teknologi: { ikon: "💻", tr: "Teknoloji",  no: "Teknologi",  c1: "#1a3d5c", c2: "#4a90c2" },
    kultur:    { ikon: "🎬", tr: "Kültür",     no: "Kultur",     c1: "#6a1b5d", c2: "#c45aa8" },
    sport:     { ikon: "⚽", tr: "Spor",       no: "Sport",      c1: "#1d5e2a", c2: "#4cae5b" },
    vaer:      { ikon: "❄️", tr: "Hava",       no: "Vær",        c1: "#2c5a80", c2: "#8fc1e3" },
    trafikk:   { ikon: "🚢", tr: "Ulaşım",     no: "Trafikk",    c1: "#1f4e6b", c2: "#5f9cc0" },
    utdanning: { ikon: "🎓", tr: "Eğitim",     no: "Utdanning",  c1: "#2a4a7a", c2: "#6f95d1" },
    natur:     { ikon: "🌲", tr: "Doğa",       no: "Natur",      c1: "#21503a", c2: "#5aa07a" },
    jul:       { ikon: "🎄", tr: "Noel",       no: "Jul",        c1: "#7a1426", c2: "#2f7a44" },
    krim:      { ikon: "🚨", tr: "Asayiş",     no: "Krim",       c1: "#4a1f1f", c2: "#a34b4b" },
    nyheter:   { ikon: "📰", tr: "Haber",      no: "Nyheter",    c1: "#0b2a4a", c2: "#3f6d9e" }
  };
  const AYLAR = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const GUNLER = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
  const MANEDER = ["januar","februar","mars","april","mai","juni","juli","august","september","oktober","november","desember"];
  const DAGER = ["søndag","mandag","tirsdag","onsdag","torsdag","fredag","lørdag"];

  const app = document.getElementById("app");
  const cache = {};
  let curDate = sessionStorage.getItem("dg-date") || null; // seçili sayı (arşivden gelince)

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function safeUrl(u) { return /^https:\/\//.test(u || "") ? u : "#"; }
  function parseDate(d) { const [y, m, dd] = d.split("-").map(Number); return new Date(y, m - 1, dd); }
  function trDate(d) { const x = parseDate(d); return `${x.getDate()} ${AYLAR[x.getMonth()]} ${x.getFullYear()}, ${GUNLER[x.getDay()]}`; }
  function trShort(d) { const x = parseDate(d); return `${x.getDate()} ${AYLAR[x.getMonth()]}`; }
  function noDate(d) { const x = parseDate(d); return `${DAGER[x.getDay()]} ${x.getDate()}. ${MANEDER[x.getMonth()]}`; }
  function isoWeek(d) {
    const x = parseDate(d); const t = new Date(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()));
    const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
    const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return { year: t.getUTCFullYear(), week: Math.ceil(((t - y0) / 864e5 + 1) / 7) };
  }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  async function getJSON(path) {
    if (cache[path]) return cache[path];
    const r = await fetch(path, { cache: "no-cache" });
    if (!r.ok) throw new Error(path + " " + r.status);
    return (cache[path] = await r.json());
  }
  const getIndex = () => getJSON("data/index.json");
  const getIssue = d => getJSON(`data/issues/${d}.json`);
  async function currentIssue() {
    const idx = await getIndex();
    const d = curDate && idx.issues.some(i => i.dato === curDate) ? curDate : idx.latest;
    return { idx, is: await getIssue(d), isLatest: d === idx.latest };
  }
  const collator = new Intl.Collator("nb");

  // ---------- word helpers ----------
  // Görünen biçim: isim → "sluttpakke (en)", fiil → "å spare", diğerleri olduğu gibi
  function label(w) {
    if (w.klasse === "subst" && w.kjonn) return `${w.no} (${w.kjonn})`;
    if (w.klasse === "verb") return `å ${w.no}`;
    return w.no;
  }
  function sortKey(w) { return w.no.replace(/^(å|en|ei|et)\s+/i, "").toLowerCase(); }
  function highlight(sentence, form) {
    const s = String(sentence || "");
    if (!form) return esc(s);
    const i = s.toLowerCase().indexOf(String(form).toLowerCase());
    if (i < 0) return esc(s);
    return esc(s.slice(0, i)) + "<b>" + esc(s.slice(i, i + form.length)) + "</b>" + esc(s.slice(i + form.length));
  }
  // Cümleye dokununca Türkçe çevirisi açılır
  function sentence(w) {
    const tr = w.setning_tr ? `<span class="str">${esc(w.setning_tr)}</span><span class="shint">çeviri için dokun</span>` : "";
    return `<blockquote class="sent"${w.setning_tr ? ' data-reveal role="button" tabindex="0" aria-expanded="false"' : ""}>«${highlight(w.setning, w.form)}»${tr}</blockquote>`;
  }
  // Kelimeye dokununca Türkçesi açılır
  function wordFace(w) {
    return `<button class="wface" data-reveal aria-expanded="false"><span class="wlabel">${esc(label(w))}</span><span class="wtr">${esc(w.tr)}</span><span class="whint">anlamı için dokun</span></button>`;
  }
  document.addEventListener("keydown", e => {
    const b = e.target.closest && e.target.closest("blockquote[data-reveal]");
    if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); b.click(); }
  });
  document.addEventListener("click", e => {
    if (e.target.closest("a")) return;
    const b = e.target.closest("[data-reveal]");
    if (!b) return;
    const open = b.classList.toggle("open");
    b.setAttribute("aria-expanded", open);
  });

  // ---------- personal word list (localStorage, only on this device) ----------
  const LKEY = "dg-listem";
  const listem = {
    all() { try { return JSON.parse(localStorage.getItem(LKEY) || "[]"); } catch (e) { return []; } },
    save(a) { localStorage.setItem(LKEY, JSON.stringify(a)); updateBadge(); },
    key(w) { return (sortKey(w) + "|" + (w.artikkel || "")).toLowerCase(); },
    has(w) { const k = this.key(w); return this.all().some(x => this.key(x) === k); },
    toggle(w) {
      const a = this.all(), k = this.key(w), i = a.findIndex(x => this.key(x) === k);
      if (i >= 0) a.splice(i, 1); else a.unshift(Object.assign({ eklendi: new Date().toISOString().slice(0, 10) }, w));
      this.save(a); return i < 0;
    }
  };
  function updateBadge() {
    const n = listem.all().length;
    document.querySelectorAll(".js-listem-n").forEach(b => { b.textContent = n || ""; b.hidden = !n; });
  }
  const wordStore = {}; let wid = 0;
  function addBtn(w) {
    const id = "w" + (++wid); wordStore[id] = w;
    const on = listem.has(w);
    return `<button class="add${on ? " on" : ""}" data-add="${id}" aria-pressed="${on}" title="${on ? "Listemden çıkar" : "Listeme ekle"}">${on ? "✓" : "+"}</button>`;
  }
  let toastT;
  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1800);
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    e.preventDefault();
    const w = wordStore[b.dataset.add]; if (!w) return;
    const added = listem.toggle(w);
    document.querySelectorAll("[data-add]").forEach(x => {
      const ww = wordStore[x.dataset.add];
      if (ww && listem.key(ww) === listem.key(w)) { x.classList.toggle("on", added); x.textContent = added ? "✓" : "+"; x.setAttribute("aria-pressed", added); x.title = added ? "Listemden çıkar" : "Listeme ekle"; }
    });
    toast(added ? `«${label(w)}» listene eklendi` : `«${label(w)}» listenden çıkarıldı`);
    if (!added && location.hash.startsWith("#/listem")) renderListem();
  });

  // ---------- shared pieces ----------
  function visual(a, big) {
    const t = TEMA[a.tema] || TEMA.nyheter;
    if (a.bilde && a.bilde.url) {
      return `<figure class="photo${big ? " big" : ""}"><img src="${esc(safeUrl(a.bilde.url))}" alt="${esc(a.bilde.alt || a.tittel_tr)}" loading="lazy">
        <figcaption>Foto: ${esc(a.bilde.kreditt || "")} · <a href="${esc(safeUrl(a.bilde.side))}" target="_blank" rel="noopener">${esc(a.bilde.lisens || "Wikimedia Commons")}</a></figcaption></figure>`;
    }
    return `<div class="art${big ? " big" : ""}" style="--c1:${t.c1};--c2:${t.c2}" aria-hidden="true">
      <span class="art-ikon">${t.ikon}</span><span class="art-lbl">${esc(t.tr)} · ${esc(t.no)}</span></div>`;
  }
  function thumb(a) {
    const t = TEMA[a.tema] || TEMA.nyheter;
    return `<span class="thumb" style="--c1:${t.c1};--c2:${t.c2}" aria-hidden="true">${t.ikon}</span>`;
  }
  function wordObj(w, a, dato) {
    return { no: w.no, klasse: w.klasse, kjonn: w.kjonn, form: w.form, tr: w.tr, setning: w.setning, setning_tr: w.setning_tr, artikkel: a.id, tittel_tr: a.tittel_tr, url: a.kilde && a.kilde.url, dato };
  }
  function archiveBanner(is, isLatest) {
    return isLatest ? "" : `<div class="banner">📅 ${esc(trDate(is.dato))} sayısına bakıyorsun. <a href="#/">Bugüne dön</a></div>`;
  }

  function articleCard(a, sec, big, dato) {
    const words = (a.ord || []).map(w => `<li>${wordFace(w)}${addBtn(wordObj(w, a, dato))}</li>`).join("");
    const plus = a.kilde && a.kilde.abonnement ? `<span class="pill plus">Abone haberi</span>` : "";
    const nyn = a.nynorsk ? `<span class="pill nyn">nynorsk</span>` : "";
    const upd = a.oppdatert ? `<span class="updated-badge">Güncellendi ${esc(a.oppdatert)}</span>` : "";
    return `<article class="card ${big ? "hero" : ""}" id="${esc(a.id)}">
      ${visual(a, big)}
      <div class="card-body">
        <div class="kicker">${esc(sec.tr)}${upd}</div>
        <h3>${esc(a.tittel_tr)}</h3>
        <p class="no-title">${esc(a.tittel_no)}</p>
        <p class="tr-text">${esc(a.tr)}</p>
        ${a.bakgrunn ? `<details class="bg"><summary>Bakgrunn – arka plan ve neden önemli</summary><p>${esc(a.bakgrunn)}</p></details>` : ""}
        ${a.no ? `<div class="no-box"><span class="lbl">Lett norsk · A2–B1</span><p>${esc(a.no)}</p></div>` : ""}
        ${words ? `<div class="words-h">Önemli kelimeler <span class="muted">· kelimeye dokun: anlamı · + listene ekle</span></div><ul class="words">${words}</ul>` : ""}
        <div class="src"><a href="${esc(safeUrl(a.kilde && a.kilde.url))}" target="_blank" rel="noopener">Orijinal haber: ${esc(a.kilde ? a.kilde.navn : "")} ↗</a>${plus}${nyn}</div>
      </div>
    </article>`;
  }

  // ---------- pages ----------
  async function renderToday() {
    const { is, isLatest } = await currentIssue();
    const arts = is.artikler || [];
    const words = arts.flatMap(a => (a.ord || []).map(w => ({ w, a })));
    const pick = words.length ? words[parseDate(is.dato).getDate() % words.length] : null;
    let html = archiveBanner(is, isLatest) + `<div class="masthead">
      <div class="issue-date">${esc(trDate(is.dato))} · Sayı ${esc(is.nummer)}</div>
      <h1>${isLatest ? "Bugün" : "O gün"}</h1>
      <p class="lead">${esc(is.leder_tr || "")}</p>
      ${is.leder_no ? `<p class="lead-no">${esc(is.leder_no)} <span>– ${esc(noDate(is.dato))}</span></p>` : ""}
    </div><div class="today">`;
    for (const s of SECTIONS) {
      const list = arts.filter(a => a.seksjon === s.key);
      if (!list.length) continue;
      html += `<section class="tblock sec-${s.key}"><a class="thead" href="#/${s.route}"><span>${s.ikon} ${s.tr}</span></a>
        ${list.map(a => `<a class="trow" href="#/${s.route}/${esc(a.id)}">${thumb(a)}<span><b>${esc(a.tittel_tr)}</b><i>${esc(a.tittel_no)}</i></span></a>`).join("")}</section>`;
    }
    html += `</div><div class="tiles">
      ${is.prat && is.prat.length ? `<a class="tile t-prat" href="#/sohbet"><span class="ti">${esc(is.prat[0].ikon || "💬")}</span><b>Bugün bunu konuşabilirsin</b><span>${esc(is.prat[0].tema_tr)}${is.prat.length > 1 ? ` ve ${is.prat.length - 1} konu daha` : ""}</span></a>` : ""}
      <a class="tile t-quiz" href="#/quiz"><span class="ti">🧠</span><b>Haftalık quiz</b><span>Bu haftanın haber ve kelimeleri</span></a>
      ${pick ? `<div class="tile t-word"><span class="ti">📌</span><b>Günün kelimesi</b>${wordFace(pick.w)}${sentence(pick.w)}</div>` : ""}
    </div>`;
    app.innerHTML = html;
  }

  async function renderSection(key, focusId) {
    const s = SECTIONS.find(x => x.key === key);
    const { is, isLatest } = await currentIssue();
    const list = (is.artikler || []).filter(a => a.seksjon === key);
    app.innerHTML = archiveBanner(is, isLatest) + `<div class="sechead sec-${key}"><div class="issue-date">${esc(trDate(is.dato))}</div>
      <h1>${s.ikon} ${s.tr}</h1><p class="muted">${esc(s.sub)}</p></div>
      ${list.length ? `<div class="grid sec-${key}">${list.map(a => articleCard(a, s, false, is.dato)).join("")}</div>` : `<p class="muted">Bu sayıda bu bölümde haber yok.</p>`}
      <div class="cta"><a class="btn alt" href="#/">← Bugün</a></div>`;
    if (focusId) {
      const el = document.getElementById(focusId);
      if (el) { el.scrollIntoView(); el.classList.add("focus"); return true; }
    }
    return false;
  }

  async function renderSohbet() {
    const { is, isLatest } = await currentIssue();
    const cards = (is.prat || []).map(p => {
      const ph = (p.setninger || []).map(s => `<li><span class="pno">${esc(s.no)}</span><span class="ptr">${esc(s.tr)}</span></li>`).join("");
      const src = p.kilde ? `<div class="src"><a href="${esc(safeUrl(p.kilde.url))}" target="_blank" rel="noopener">Haber: ${esc(p.kilde.navn)} ↗</a></div>` : "";
      return `<article class="prat-card"><div class="prat-head"><span class="prat-ikon" aria-hidden="true">${esc(p.ikon || "💬")}</span><div>
        <h3>${esc(p.tema_tr)}</h3><p class="no-title">${esc(p.tema_no)}</p></div></div><p>${esc(p.forklaring)}</p>
        <ul class="phrases">${ph}</ul>${src}</article>`;
    }).join("");
    app.innerHTML = archiveBanner(is, isLatest) + `<div class="sechead sec-prat"><div class="issue-date">${esc(trDate(is.dato))}</div>
      <h1>💬 Bugün Norveçlilerle bunu konuşabilirsin</h1><p class="muted">Kahve molasında, markette ya da aile sofrasında açabileceğin konular ve hazır cümleler.</p></div>
      ${cards || `<p class="muted">Bu sayıda sohbet konusu yok.</p>`}`;
  }

  function renderOgren() {
    const n = listem.all().length;
    app.innerHTML = `<div class="sechead"><h1>🎓 Öğren</h1><p class="muted">Haberlerden Norveççe öğrenmek için araçlar.</p></div>
      <div class="hub">
        <a href="#/quiz"><span class="ti">🧠</span><b>Haftalık quiz</b><span>Bu haftanın haberleri ve kelimeleri</span></a>
        <a href="#/kelimeler"><span class="ti">📚</span><b>Kelime arşivi</b><span>Bütün kelimeler, orijinal cümleleriyle</span></a>
        <a href="#/listem"><span class="ti">⭐</span><b>Kelime listem</b><span>${n ? n + " kelime · kartlarla çalış" : "+ ile eklediğin kelimeler"}</span></a>
        <a href="#/arsiv"><span class="ti">🗂️</span><b>Önceki sayılar</b><span>Arşiv</span></a>
        <a href="#/hakkinda"><span class="ti">ℹ️</span><b>Hakkında</b><span>Site nasıl çalışır, telif</span></a>
      </div>`;
  }
  const back = `<a class="backlink" href="#/ogren">← Öğren</a>`;

  async function renderArchive() {
    const idx = await getIndex();
    app.innerHTML = back + `<div class="sechead"><h1>🗂️ Önceki sayılar</h1></div>
      <div class="arch">${idx.issues.map(i => `<a href="#/sayi/${esc(i.dato)}"><b>${esc(trDate(i.dato))}</b> · Sayı ${esc(i.nummer)}<br><span class="muted">${esc(i.leder_tr || "")}</span></a>`).join("")}</div>`;
  }

  function wordCard(w) {
    return `<div class="wcard"><div class="wtop">${wordFace(w)}${addBtn(w)}</div>
      ${sentence(w)}
      <div class="meta">${w.dato ? esc(trShort(w.dato)) + " · " : ""}${w.dato ? `<a href="#/sayi/${esc(w.dato)}">${esc(w.tittel_tr || "haber")}</a> · ` : ""}<a href="${esc(safeUrl(w.url))}" target="_blank" rel="noopener">orijinal ↗</a></div></div>`;
  }

  function groupedWords(list, mode) {
    // fiiller her zaman en altta ayrı bölüm
    const verbs = list.filter(w => w.klasse === "verb"), rest = list.filter(w => w.klasse !== "verb");
    const az = (a, b) => collator.compare(sortKey(a), sortKey(b));
    function groups(arr) {
      const m = new Map();
      if (mode === "haber") {
        arr.slice().sort((a, b) => (b.dato || "").localeCompare(a.dato || "") || az(a, b)).forEach(w => {
          const k = w.artikkel || w.tittel_tr; if (!m.has(k)) m.set(k, { title: w.tittel_tr, sub: w.dato ? trShort(w.dato) : "", items: [] }); m.get(k).items.push(w);
        });
      } else if (mode === "gun") {
        arr.slice().sort((a, b) => (b.dato || "").localeCompare(a.dato || "") || az(a, b)).forEach(w => {
          const k = w.dato || "?"; if (!m.has(k)) m.set(k, { title: w.dato ? trDate(w.dato) : "", items: [] }); m.get(k).items.push(w);
        });
      } else {
        arr.slice().sort(az).forEach(w => {
          const L = sortKey(w).charAt(0).toUpperCase(); if (!m.has(L)) m.set(L, { title: L, items: [] }); m.get(L).items.push(w);
        });
      }
      return [...m.values()];
    }
    const draw = gs => gs.map(g => `<h3 class="ghead">${esc(g.title)}${g.sub ? ` <span class="muted">· ${esc(g.sub)}</span>` : ""}</h3><div class="wlist">${g.items.map(wordCard).join("")}</div>`).join("");
    let html = rest.length ? `<h2 class="wsec">Kelimeler ve ifadeler <span class="muted">(${rest.length})</span></h2>` + draw(groups(rest)) : "";
    if (verbs.length) html += `<h2 class="wsec">Fiiller <span class="muted">(${verbs.length})</span></h2>` + draw(groups(verbs));
    return html;
  }

  async function renderWords() {
    const words = await getJSON("data/words.json");
    app.innerHTML = back + `<div class="sechead"><h1>📚 Kelime arşivi</h1><p class="muted">Haberlerde geçen bütün kelimeler. Kelimeye dokununca Türkçesi açılır; <b>+</b> ile listene eklersin.</p></div>
      <input class="search" type="search" placeholder="Ara: Norveççe ya da Türkçe…" aria-label="Kelime ara">
      <div class="seg" role="group" aria-label="Sıralama">
        <button data-mode="az">A–Z</button><button data-mode="haber">Habere göre</button><button data-mode="gun">Güne göre</button>
      </div>
      <p class="count"></p><div class="wout"></div>`;
    const input = app.querySelector(".search"), out = app.querySelector(".wout"), count = app.querySelector(".count");
    let mode = localStorage.getItem("dg-sort") || "az";
    function draw() {
      app.querySelectorAll(".seg button").forEach(b => b.classList.toggle("on", b.dataset.mode === mode));
      const q = input.value.trim().toLocaleLowerCase("tr");
      const f = q ? words.filter(w => (label(w) + " " + w.tr + " " + w.setning).toLocaleLowerCase("tr").includes(q)) : words;
      count.textContent = q ? `${f.length} sonuç` : `${f.length} kelime`;
      out.innerHTML = f.length ? groupedWords(f, mode) : `<p class="muted">Bulunamadı. Türkçe anlamıyla ya da cümledeki bir kelimeyle de arayabilirsin.</p>`;
    }
    app.querySelectorAll(".seg button").forEach(b => b.onclick = () => { mode = b.dataset.mode; localStorage.setItem("dg-sort", mode); draw(); });
    input.addEventListener("input", draw); draw();
  }

  function renderListem() {
    const a = listem.all();
    if (!a.length) {
      app.innerHTML = back + `<div class="sechead"><h1>⭐ Kelime listem</h1><p class="muted">Henüz kelime eklemedin. Haberlerdeki ya da kelime arşivindeki kelimelerin yanındaki <b>+</b> düğmesine dokun, kelime buraya gelsin.</p></div>
        <a class="btn" href="#/kelimeler">Kelime arşivine git</a>`;
      return;
    }
    app.innerHTML = back + `<div class="sechead"><h1>⭐ Kelime listem</h1><p class="muted">${a.length} kelime. Liste sadece bu cihazda, bu tarayıcıda saklanır.</p></div>
      <div class="cta" style="margin-top:0"><button class="btn" id="cards">🃏 Kartlarla çalış</button></div>
      ${groupedWords(a, "az")}`;
    app.querySelector("#cards").onclick = () => flashcards(a);
  }

  function flashcards(words) {
    const deck = shuffle(words); let i = 0, shown = false;
    function draw() {
      const w = deck[i];
      app.innerHTML = `<a class="backlink" href="#/listem">← Listem</a><div class="sechead"><h1>🃏 Kartlarla çalış</h1><p class="muted">Kelimeyi gör, anlamını hatırlamaya çalış, sonra karta dokun.</p></div>
        <div class="flash ${shown ? "flip" : ""}" tabindex="0" role="button" aria-label="Kartı çevir">
          <div class="fno">${esc(label(w))}</div>
          ${shown ? `<div class="ftr">${esc(w.tr)}</div><blockquote>«${highlight(w.setning, w.form)}»${w.setning_tr ? `<span class="str" style="display:block">${esc(w.setning_tr)}</span>` : ""}</blockquote>` : `<div class="fhint">Anlamını görmek için dokun</div>`}
        </div>
        <p class="muted center">${i + 1} / ${deck.length}</p>
        <div class="cta center"><button class="btn alt" id="prev" ${i ? "" : "disabled"}>← Önceki</button> <button class="btn" id="next">${i + 1 < deck.length ? "Sonraki →" : "Bitir"}</button></div>`;
      const card = app.querySelector(".flash");
      const flip = () => { shown = !shown; draw(); };
      card.onclick = flip; card.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } };
      app.querySelector("#prev").onclick = () => { if (i) { i--; shown = false; draw(); } };
      app.querySelector("#next").onclick = () => { if (i + 1 < deck.length) { i++; shown = false; draw(); } else renderListem(); };
    }
    draw();
  }

  // ---------- weekly quiz ----------
  async function buildQuiz() {
    const idx = await getIndex();
    const wk = isoWeek(idx.latest);
    const dates = idx.issues.map(i => i.dato).filter(d => { const w = isoWeek(d); return w.year === wk.year && w.week === wk.week; });
    const issues = await Promise.all(dates.map(getIssue));
    const allWords = await getJSON("data/words.json");
    const qs = [], weekWords = [];
    for (const is of issues) for (const a of is.artikler || []) {
      if (a.quiz) qs.push({ q: a.quiz.q, svar: a.quiz.svar, riktig: a.quiz.riktig, kind: "haber", ref: esc(a.tittel_tr) });
      for (const w of a.ord || []) weekWords.push(w);
    }
    const pool = [...new Set(allWords.map(w => w.tr))];
    for (const w of shuffle(weekWords).slice(0, 8)) {
      const wrong = shuffle(pool.filter(t => t !== w.tr)).slice(0, 2);
      if (wrong.length < 2) continue;
      const opts = shuffle([w.tr, ...wrong]);
      qs.push({ q: `«${label(w)}» ne demek?`, svar: opts, riktig: opts.indexOf(w.tr), kind: "kelime", ref: "«" + highlight(w.setning, w.form) + "»" });
    }
    const seen = new Set();
    const uniq = shuffle(qs).filter(x => !seen.has(x.q) && seen.add(x.q)).slice(0, 15);
    return { wk, questions: uniq, days: dates.length };
  }

  async function renderQuiz() {
    const { wk, questions, days } = await buildQuiz();
    const key = `dg-quiz-${wk.year}-${wk.week}`;
    const best = Number(localStorage.getItem(key) || 0);
    let i = 0, score = 0;
    function intro() {
      app.innerHTML = back + `<div class="sechead"><div class="issue-date">${wk.year} · ${wk.week}. hafta</div><h1>🧠 Haftalık quiz</h1>
        <p class="muted">Bu haftanın haberlerinden ve kelimelerinden ${questions.length} soru (${days} sayıdan). Her sabah yeni haberlerle soru havuzu büyür.</p></div>
        <div class="quiz-box"><p>${best ? `Bu haftaki en iyi skorun: <b>${best}/${questions.length}</b>` : "Bu haftaki ilk denemen!"}</p>
        <button class="btn" id="start">Başla</button></div>`;
      app.querySelector("#start").onclick = () => { i = 0; score = 0; ask(); };
    }
    function ask() {
      const q = questions[i];
      app.innerHTML = `<div class="quiz-box">
        <div class="muted">Soru ${i + 1} / ${questions.length} · ${q.kind === "kelime" ? "Kelime" : "Haber"}</div>
        <div class="progress"><i style="width:${(i / questions.length) * 100}%"></i></div>
        <div class="q">${esc(q.q)}</div>
        <div class="opts">${q.svar.map((s, k) => `<button class="opt" data-k="${k}">${esc(s)}</button>`).join("")}</div>
        <div class="feedback"></div></div>`;
      app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
        const k = Number(b.dataset.k), ok = k === q.riktig;
        if (ok) score++;
        app.querySelectorAll(".opt").forEach(x => { x.disabled = true; if (Number(x.dataset.k) === q.riktig) x.classList.add("right"); });
        if (!ok) b.classList.add("wrong");
        const fb = app.querySelector(".feedback");
        fb.innerHTML = `${ok ? "✅ Doğru!" : "❌ Yanlış."} <span class="muted">${q.kind === "kelime" ? "Cümle: " : "Haber: "}${q.ref}</span><br>
          <button class="btn" id="next">${i + 1 < questions.length ? "Sonraki →" : "Sonucu gör"}</button>`;
        fb.querySelector("#next").onclick = () => { i++; i < questions.length ? ask() : done(); };
      });
    }
    function done() {
      if (score > best) localStorage.setItem(key, String(score));
      const pct = score / questions.length;
      const msg = pct >= .8 ? "Kjempebra! Harika!" : pct >= .5 ? "Godt jobbet! İyi gidiyorsun." : "Øvelse gjør mester – pratik mükemmelleştirir!";
      app.innerHTML = `<div class="quiz-box"><div class="muted">Sonuç</div><div class="score">${score} / ${questions.length}</div><p>${msg}</p>
        <button class="btn" id="again">Tekrar dene</button> <a class="btn alt" href="#/listem">Kelime listem</a></div>`;
      app.querySelector("#again").onclick = () => { i = 0; score = 0; ask(); };
    }
    if (!questions.length) { app.innerHTML = back + `<p>Bu hafta için henüz soru yok.</p>`; return; }
    intro();
  }

  function renderAbout() {
    app.innerHTML = back + `<div class="prose"><div class="sechead"><h1>ℹ️ Hakkında</h1></div>
      <p><b>Dagens Gündem</b>, Norveç'te yaşayan Türkçe konuşanlar için yarı Türkçe yarı Norveççe günlük bir haber özetidir. Amaç: Norveç, Øst-Agder (Arendal, Grimstad, Lillesand ve çevresi) ve dünya gündemini takip etmek, Norveçlilerle bu konularda sohbet edebilmek ve bu arada Norveççeyi geliştirmek.</p>
      <h2>Nasıl kullanılır?</h2>
      <ul><li><b>Bugün</b>: günün manşetleri. Bir habere dokununca o bölüm açılır.</li><li><b>Norveç, Øst-Agder, Dünya</b>: haberlerin tamamı: Türkçe özet, arka plan (Bakgrunn), basit Norveççe metin, önemli kelimeler ve orijinal haberin linki.</li><li><b>Sohbet</b>: Norveçlilerle bugün konuşabileceğin konular ve hazır cümleler.</li><li><b>Öğren</b>: haftalık quiz, kelime arşivi, kendi kelime listen ve eski sayılar.</li></ul>
      <h2>Kelimeler</h2>
      <p>İsimlerin artikeli parantez içinde (ör. <i>sluttpakke (en)</i>), fiiller «å» ile yazılır ve arşivde ayrı bölümde durur. Kelimeye dokununca Türkçesi açılır. Kelimenin haberde geçtiği cümlede kelime kalın yazılır.</p>
      <h2>Ne zaman yenilenir?</h2>
      <p>Her sabah yeni bir sayı çıkar. Önemli bir gelişme olursa ilgili haber güncellenir ve «Güncellendi» etiketi alır.</p>
      <h2>Kelime listem</h2>
      <p>Eklediğin kelimeler sadece kendi telefonunda/tarayıcında saklanır; kimseyle paylaşılmaz. Tarayıcı verilerini silersen liste de silinir.</p>
      <h2>Telif ve görseller</h2>
      <p>Haber metinleri kopyalanmaz. Özetler kendi sözlerimizle yazılır ve her zaman orijinal habere link verilir. Kelime arşivindeki örnek cümleler tek cümlelik kısa alıntılardır. Abonelik gerektiren haberler sadece kısa bilgi ve link olarak verilir. Haber sitelerinin fotoğrafları kullanılmaz; görseller sitenin kendi konu illüstrasyonları ya da serbest lisanslı Wikimedia Commons fotoğraflarıdır.</p>
      <h2>İpucu</h2>
      <p>Telefonda tarayıcı menüsünden «Ana ekrana ekle»yi seçersen site bir uygulama gibi açılır.</p></div>`;
  }

  // ---------- router ----------
  const OGREN = ["ogren", "quiz", "kelimeler", "listem", "arsiv", "hakkinda"];
  async function route() {
    const h = location.hash.replace(/^#\/?/, "");
    const [r, arg] = h.split("/");
    if (!r) { curDate = null; sessionStorage.removeItem("dg-date"); }
    if (r === "sayi" && arg) { curDate = arg; sessionStorage.setItem("dg-date", arg); }
    const active = r === "sayi" || !r ? "" : (OGREN.includes(r) ? "ogren" : r);
    document.querySelectorAll(".menu a").forEach(a => a.classList.toggle("on", a.dataset.route === active));
    app.innerHTML = `<p class="loading">Yükleniyor…</p>`;
    let scrolled = false;
    try {
      if (!r || r === "sayi") await renderToday();
      else if (SECTIONS.some(s => s.route === r)) scrolled = await renderSection(r, arg);
      else if (r === "sohbet") await renderSohbet();
      else if (r === "ogren") renderOgren();
      else if (r === "quiz") await renderQuiz();
      else if (r === "kelimeler") await renderWords();
      else if (r === "listem") renderListem();
      else if (r === "arsiv") await renderArchive();
      else if (r === "hakkinda") renderAbout();
      else await renderToday();
      if (!scrolled) window.scrollTo(0, 0);
    } catch (e) {
      app.innerHTML = `<p>Bir sorun oldu, sayfayı yenilemeyi dene. <span class="muted">(${esc(e.message)})</span></p>`;
    }
  }
  window.addEventListener("hashchange", route);
  updateBadge();
  // Site yeni açıldığında (tarayıcı son sekmeyi hatırlasa bile) Bugün ile başla.
  // Sadece tek bir haberin ya da eski bir sayının linki olduğu gibi açılır (paylaşılan linkler).
  const first = location.hash.replace(/^#\/?/, "");
  if (first && !/^(norge|agder|verden)\/.+/.test(first) && !/^sayi\//.test(first)) {
    history.replaceState(null, "", location.pathname + location.search);
  }
  route();
})();
