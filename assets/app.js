/* Dagens Gündem – tek sayfalık statik uygulama (GitHub Pages) */
(function () {
  "use strict";

  const SECTIONS = [
    { key: "norge", tr: "Norveç", no: "Norge", flag: "🏔️" },
    { key: "agder", tr: "Øst-Agder", no: "Arendal · Grimstad · Lillesand", flag: "⚓" },
    { key: "verden", tr: "Dünya", no: "Verden", flag: "🌍" }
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
    trafikk:   { ikon: "🚗", tr: "Trafik",     no: "Trafikk",    c1: "#5a3a1a", c2: "#c08a4e" },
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

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function safeUrl(u) { return /^https:\/\//.test(u || "") ? u : "#"; }
  function parseDate(d) { const [y, m, dd] = d.split("-").map(Number); return new Date(y, m - 1, dd); }
  function trDate(d) { const x = parseDate(d); return `${x.getDate()} ${AYLAR[x.getMonth()]} ${x.getFullYear()}, ${GUNLER[x.getDay()]}`; }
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

  // ---------- personal word list (localStorage, only on this device) ----------
  const LKEY = "dg-listem";
  const listem = {
    all() { try { return JSON.parse(localStorage.getItem(LKEY) || "[]"); } catch (e) { return []; } },
    save(a) { localStorage.setItem(LKEY, JSON.stringify(a)); updateBadge(); },
    key(w) { return (w.no + "|" + (w.artikkel || "")).toLowerCase(); },
    has(w) { const k = this.key(w); return this.all().some(x => this.key(x) === k); },
    toggle(w) {
      const a = this.all(), k = this.key(w), i = a.findIndex(x => this.key(x) === k);
      if (i >= 0) a.splice(i, 1); else a.unshift(Object.assign({ eklendi: new Date().toISOString().slice(0, 10) }, w));
      this.save(a); return i < 0;
    }
  };
  function updateBadge() {
    const b = document.querySelector('[data-route="listem"] .n');
    if (b) { const n = listem.all().length; b.textContent = n ? n : ""; b.hidden = !n; }
  }
  const wordStore = {}; // id -> word object, for + buttons
  let wid = 0;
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
    toast(added ? `«${w.no}» listene eklendi` : `«${w.no}» listenden çıkarıldı`);
    if (!added && location.hash.startsWith("#/listem")) renderListem();
  });

  // ---------- renderers ----------
  function visual(a, big) {
    const t = TEMA[a.tema] || TEMA.nyheter;
    if (a.bilde && a.bilde.url) {
      return `<figure class="photo${big ? " big" : ""}"><img src="${esc(safeUrl(a.bilde.url))}" alt="${esc(a.bilde.alt || a.tittel_tr)}" loading="lazy">
        <figcaption>Foto: ${esc(a.bilde.kreditt || "")} · <a href="${esc(safeUrl(a.bilde.side))}" target="_blank" rel="noopener">${esc(a.bilde.lisens || "Wikimedia Commons")}</a></figcaption></figure>`;
    }
    return `<div class="art${big ? " big" : ""}" style="--c1:${t.c1};--c2:${t.c2}" aria-hidden="true">
      <span class="art-ikon">${t.ikon}</span><span class="art-lbl">${esc(t.tr)} · ${esc(t.no)}</span></div>`;
  }

  function articleCard(a, sec, big) {
    const words = (a.ord || []).map(w => {
      const ww = { no: w.no, tr: w.tr, setning: w.setning, artikkel: a.id, tittel_tr: a.tittel_tr, url: a.kilde && a.kilde.url, dato: a.id.slice(0, 10) };
      return `<li><div><b>${esc(w.no)}</b><span>${esc(w.tr)}</span></div>${addBtn(ww)}</li>`;
    }).join("");
    const plus = a.kilde && a.kilde.abonnement ? `<span class="pill plus">Abone haberi</span>` : "";
    const nyn = a.nynorsk ? `<span class="pill nyn">nynorsk</span>` : "";
    const upd = a.oppdatert ? `<span class="updated-badge">Güncellendi ${esc(a.oppdatert)}</span>` : "";
    return `<article class="card ${big ? "hero" : ""}" id="${esc(a.id)}">
      ${visual(a, big)}
      <div class="card-body">
        <div class="kicker sec-${esc(a.seksjon)}">${sec ? esc(sec.tr) : ""}${upd}</div>
        <h3>${esc(a.tittel_tr)}</h3>
        <p class="no-title">${esc(a.tittel_no)}</p>
        <p class="tr-text">${esc(a.tr)}</p>
        ${a.bakgrunn ? `<details class="bg"><summary>Bakgrunn – arka plan ve neden önemli</summary><p>${esc(a.bakgrunn)}</p></details>` : ""}
        ${a.no ? `<div class="no-box"><span class="lbl">Lett norsk · A2–B1</span><p>${esc(a.no)}</p></div>` : ""}
        ${words ? `<div class="words-h">Önemli kelimeler <span class="muted">· + ile listene ekle</span></div><ul class="words">${words}</ul>` : ""}
        <div class="src"><a href="${esc(safeUrl(a.kilde && a.kilde.url))}" target="_blank" rel="noopener">Orijinal haber: ${esc(a.kilde ? a.kilde.navn : "")} ↗</a>${plus}${nyn}</div>
      </div>
    </article>`;
  }

  function pratCard(p) {
    const ph = (p.setninger || []).map(s => `<li><span class="pno">${esc(s.no)}</span><span class="ptr">${esc(s.tr)}</span></li>`).join("");
    const src = p.kilde ? `<div class="src"><a href="${esc(safeUrl(p.kilde.url))}" target="_blank" rel="noopener">Haber: ${esc(p.kilde.navn)} ↗</a></div>` : "";
    return `<article class="prat-card"><div class="prat-ikon" aria-hidden="true">${esc(p.ikon || "💬")}</div><div>
      <h3>${esc(p.tema_tr)}</h3><p class="no-title">${esc(p.tema_no)}</p><p>${esc(p.forklaring)}</p>
      <ul class="phrases">${ph}</ul>${src}</div></article>`;
  }

  async function renderIssue(date) {
    const idx = await getIndex();
    date = date || idx.latest;
    const is = await getIssue(date);
    const isLatest = date === idx.latest;
    const arts = is.artikler || [];
    const secOf = k => SECTIONS.find(s => s.key === k);
    let html = `<div class="masthead">
      <div class="issue-date">${esc(trDate(is.dato))} · Sayı ${esc(is.nummer)}${isLatest ? "" : " · arşiv"}</div>
      <h1>${isLatest ? "Bugünün gündemi" : "Gündem"}</h1>
      <p class="lead">${esc(is.leder_tr || "")}</p>
      ${is.leder_no ? `<p class="lead-no">${esc(is.leder_no)} <span>– ${esc(noDate(is.dato))}</span></p>` : ""}
    </div>
    <nav class="secnav">${SECTIONS.map(s => `<a href="#sec-${s.key}" class="sec-${s.key}">${s.flag} ${s.tr}</a>`).join("")}<a href="#sec-prat" class="sec-prat">💬 Sohbet</a></nav>`;
    for (const s of SECTIONS) {
      const list = arts.filter(a => a.seksjon === s.key);
      if (!list.length) continue;
      html += `<section class="section sec-${s.key}" id="sec-${s.key}"><h2><span>${s.flag} ${s.tr}</span><small>${s.no}</small></h2>
        <div class="grid">${list.map((a, i) => articleCard(a, s, i === 0)).join("")}</div></section>`;
    }
    if (is.prat && is.prat.length) {
      html += `<section class="section sec-prat" id="sec-prat"><h2><span>💬 Bugün Norveçlilerle bunu konuşabilirsin</span></h2>
        <p class="sec-intro">Kahve molasında, markette ya da aile sofrasında açabileceğin konular ve hazır cümleler.</p>${is.prat.map(pratCard).join("")}</section>`;
    }
    html += `<div class="cta"><a class="btn" href="#/quiz">Haftanın quizini çöz →</a> <a class="btn alt" href="#/listem">Kelime listem</a></div>`;
    app.innerHTML = html;
  }

  async function renderArchive() {
    const idx = await getIndex();
    app.innerHTML = `<div class="masthead"><h1>Arşiv</h1><p class="lead">Önceki bütün sayılar.</p></div>
      <div class="arch">${idx.issues.map(i => `<a href="#/sayi/${esc(i.dato)}"><b>${esc(trDate(i.dato))}</b> · Sayı ${esc(i.nummer)}<br><span class="muted">${esc(i.leder_tr || "")}</span></a>`).join("")}</div>`;
  }

  function wordCard(w, removable) {
    return `<div class="wcard"><div class="wtop"><div><span class="w">${esc(w.no)}</span><div class="t">${esc(w.tr)}</div></div>${addBtn(w)}</div>
      <blockquote>«${esc(w.setning)}»</blockquote>
      <div class="meta">${w.dato ? esc(trDate(w.dato)) + " · " : ""}${w.dato ? `<a href="#/sayi/${esc(w.dato)}">${esc(w.tittel_tr || "haber")}</a> · ` : ""}<a href="${esc(safeUrl(w.url))}" target="_blank" rel="noopener">orijinal ↗</a></div></div>`;
  }

  async function renderWords() {
    const words = await getJSON("data/words.json");
    app.innerHTML = `<div class="masthead"><h1>Kelime arşivi</h1><p class="lead">Haberlerde geçen bütün kelimeler, geçtikleri orijinal cümleyle birlikte. Beğendiğin kelimeyi <b>+</b> ile kendi listene ekle.</p></div>
      <input class="search" type="search" placeholder="Ara: Norveççe veya Türkçe…" aria-label="Kelime ara">
      <p class="count"></p><div class="wlist"></div>`;
    const input = app.querySelector(".search"), list = app.querySelector(".wlist"), count = app.querySelector(".count");
    function draw() {
      const q = input.value.trim().toLocaleLowerCase("tr");
      const f = q ? words.filter(w => (w.no + " " + w.tr).toLocaleLowerCase("tr").includes(q)) : words;
      count.textContent = `${f.length} kelime`;
      list.innerHTML = f.slice(0, 300).map(w => wordCard(w)).join("");
    }
    input.addEventListener("input", draw); draw();
  }

  function renderListem() {
    const a = listem.all();
    if (!a.length) {
      app.innerHTML = `<div class="masthead"><h1>Kelime listem</h1><p class="lead">Henüz kelime eklemedin. Haberlerdeki ya da kelime arşivindeki kelimelerin yanındaki <b>+</b> düğmesine dokun, kelime buraya gelsin.</p></div>
        <a class="btn" href="#/kelimeler">Kelime arşivine git</a>`;
      return;
    }
    app.innerHTML = `<div class="masthead"><h1>Kelime listem</h1><p class="lead">${a.length} kelime. Liste sadece bu cihazda, bu tarayıcıda saklanır.</p></div>
      <div class="cta" style="margin-top:0"><button class="btn" id="cards">🃏 Kartlarla çalış</button></div>
      <div class="wlist">${a.map(w => wordCard(w)).join("")}</div>`;
    app.querySelector("#cards").onclick = () => flashcards(a);
  }

  function flashcards(words) {
    const deck = shuffle(words); let i = 0, shown = false;
    function draw() {
      const w = deck[i];
      app.innerHTML = `<div class="masthead"><h1>Kartlarla çalış</h1><p class="lead">Kelimeyi gör, anlamını hatırlamaya çalış, sonra karta dokun.</p></div>
        <div class="flash ${shown ? "flip" : ""}" tabindex="0" role="button" aria-label="Kartı çevir">
          <div class="fno">${esc(w.no)}</div>
          ${shown ? `<div class="ftr">${esc(w.tr)}</div><blockquote>«${esc(w.setning)}»</blockquote>` : `<div class="fhint">Anlamını görmek için dokun</div>`}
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
      if (a.quiz) qs.push({ q: a.quiz.q, svar: a.quiz.svar, riktig: a.quiz.riktig, kind: "haber", ref: a.tittel_tr });
      for (const w of a.ord || []) weekWords.push(w);
    }
    const pool = [...new Set(allWords.map(w => w.tr))];
    for (const w of shuffle(weekWords).slice(0, 8)) {
      const wrong = shuffle(pool.filter(t => t !== w.tr)).slice(0, 2);
      if (wrong.length < 2) continue;
      const opts = shuffle([w.tr, ...wrong]);
      qs.push({ q: `«${w.no}» ne demek?`, svar: opts, riktig: opts.indexOf(w.tr), kind: "kelime", ref: w.setning });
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
      app.innerHTML = `<div class="masthead"><div class="issue-date">${wk.year} · ${wk.week}. hafta</div><h1>Haftalık mini quiz</h1>
        <p class="lead">Bu haftanın haberlerinden ve kelimelerinden ${questions.length} soru (${days} sayıdan). Her sabah yeni haberlerle soru havuzu büyür.</p></div>
        <div class="quiz-box"><div class="quiz-ikon" aria-hidden="true">🧠</div><p>${best ? `Bu haftaki en iyi skorun: <b>${best}/${questions.length}</b>` : "Bu haftaki ilk denemen!"}</p>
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
        fb.innerHTML = `${ok ? "✅ Doğru!" : "❌ Yanlış."} <span class="muted">${q.kind === "kelime" ? "Cümle: «" + esc(q.ref) + "»" : "Haber: " + esc(q.ref)}</span><br>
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
    if (!questions.length) { app.innerHTML = `<p>Bu hafta için henüz soru yok.</p>`; return; }
    intro();
  }

  function renderAbout() {
    app.innerHTML = `<div class="prose"><div class="masthead"><h1>Hakkında</h1></div>
      <p><b>Dagens Gündem</b>, Norveç'te yaşayan Türkçe konuşanlar için yarı Türkçe yarı Norveççe günlük bir haber özetidir. Amaç: Norveç, Øst-Agder (Arendal, Grimstad, Lillesand ve çevresi) ve dünya gündemini takip etmek, Norveçlilerle bu konularda sohbet edebilmek ve bu arada Norveççeyi geliştirmek.</p>
      <h2>Her haberde</h2>
      <ul><li>Türkçe kısa özet</li><li>Bakgrunn: olayın arka planı ve neden önemli olduğu</li><li>Basit Norveççe özet (A2–B1)</li><li>3–5 önemli kelime ve Türkçe karşılığı (+ ile kendi listene ekleyebilirsin)</li><li>Orijinal Norveççe haberin linki</li></ul>
      <h2>Ne zaman yenilenir?</h2>
      <p>Her sabah yeni bir sayı çıkar. Önemli bir gelişme olursa ilgili haber güncellenir ve «Güncellendi» etiketi alır.</p>
      <h2>Kelime listem</h2>
      <p>Eklediğin kelimeler sadece kendi telefonunda/tarayıcında saklanır; kimseyle paylaşılmaz. Tarayıcı verilerini silersen liste de silinir.</p>
      <h2>Telif ve görseller</h2>
      <p>Haber metinleri kopyalanmaz. Özetler kendi sözlerimizle yazılır ve her zaman orijinal habere link verilir. Kelime arşivindeki örnek cümleler tek cümlelik kısa alıntılardır. Abonelik gerektiren haberler sadece link olarak verilir.</p>
      <p>Haber sitelerinin fotoğrafları telifli olduğu için kullanılmaz. Görseller ya serbest lisanslı Wikimedia Commons fotoğraflarıdır (fotoğrafçı ve lisans altında yazılır) ya da sitenin kendi konu illüstrasyonlarıdır.</p>
      <h2>İpucu</h2>
      <p>Telefonda tarayıcı menüsünden «Ana ekrana ekle»yi seçersen site bir uygulama gibi açılır.</p></div>`;
  }

  // ---------- router ----------
  async function route() {
    const h = location.hash.replace(/^#\/?/, "");
    if (h.startsWith("sec-")) return; // in-page anchor
    const [r, arg] = h.split("/");
    document.querySelectorAll(".tabs a").forEach(a => a.classList.toggle("on", a.dataset.route === (r === "sayi" ? "arsiv" : (r || ""))));
    app.innerHTML = `<p class="loading">Yükleniyor…</p>`;
    try {
      if (!r) await renderIssue();
      else if (r === "sayi") await renderIssue(arg);
      else if (r === "quiz") await renderQuiz();
      else if (r === "kelimeler") await renderWords();
      else if (r === "listem") renderListem();
      else if (r === "arsiv") await renderArchive();
      else if (r === "hakkinda") renderAbout();
      else await renderIssue();
      window.scrollTo(0, 0);
    } catch (e) {
      app.innerHTML = `<p>Bir sorun oldu, sayfayı yenilemeyi dene. <span class="muted">(${esc(e.message)})</span></p>`;
    }
  }
  window.addEventListener("hashchange", route);
  updateBadge();
  route();
})();
