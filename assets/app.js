/* Dagens Gündem – tek sayfalık statik uygulama (GitHub Pages) */
(function () {
  "use strict";

  const SECTIONS = [
    { key: "norge", tr: "Norveç", no: "Norge" },
    { key: "agder", tr: "Arendal / Agder", no: "Agder" },
    { key: "verden", tr: "Dünya", no: "Verden" }
  ];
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

  // Norwegian text-to-speech (browser built-in)
  let noVoice = null;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    const vs = speechSynthesis.getVoices();
    noVoice = vs.find(v => /^(nb|no|nn)(-|_|$)/i.test(v.lang)) || null;
  }
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(text) {
    if (!("speechSynthesis" in window)) { alert("Bu tarayıcı sesli okumayı desteklemiyor."); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "nb-NO"; if (noVoice) u.voice = noVoice; u.rate = 0.9;
    speechSynthesis.speak(u);
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-speak]");
    if (b) { e.preventDefault(); speak(b.getAttribute("data-speak")); }
  });

  // ---------- renderers ----------
  function articleCard(a) {
    const words = (a.ord || []).map(w =>
      `<li><b>${esc(w.no)}</b><span>= ${esc(w.tr)}</span><button class="speak small" data-speak="${esc(w.no.replace(/\(.*?\)/g, ""))}" aria-label="Sesli oku">🔊</button></li>`).join("");
    const plus = a.kilde && a.kilde.abonnement ? `<span class="pill plus">Abone haberi</span>` : "";
    const nyn = a.nynorsk ? `<span class="pill nyn">nynorsk</span>` : "";
    const upd = a.oppdatert ? `<span class="updated-badge">Güncellendi ${esc(a.oppdatert)}</span>` : "";
    return `<article class="card" id="${esc(a.id)}">
      <h3>${esc(a.tittel_tr)}${upd}</h3>
      <p class="no-title">🇳🇴 ${esc(a.tittel_no)}</p>
      <div class="block tr"><span class="lbl">Türkçe özet</span><p>${esc(a.tr)}</p></div>
      ${a.bakgrunn ? `<details class="bg"><summary>Bakgrunn – arka plan ve neden önemli</summary><p>${esc(a.bakgrunn)}</p></details>` : ""}
      ${a.no ? `<div class="block no"><button class="speak" data-speak="${esc(a.no)}">🔊 Les høyt</button><span class="lbl">Lett norsk</span><p>${esc(a.no)}</p></div>` : ""}
      ${words ? `<ul class="words">${words}</ul>` : ""}
      <div class="src">Kaynak: <a href="${esc(safeUrl(a.kilde && a.kilde.url))}" target="_blank" rel="noopener">${esc(a.kilde ? a.kilde.navn : "")} ↗</a>${plus}${nyn}</div>
    </article>`;
  }

  function pratCard(p) {
    const ph = (p.setninger || []).map(s =>
      `<li><span class="pno">${esc(s.no)}</span><button class="speak small" data-speak="${esc(s.no)}" aria-label="Sesli oku">🔊</button><span class="ptr">${esc(s.tr)}</span></li>`).join("");
    const src = p.kilde ? `<div class="src">Kaynak: <a href="${esc(safeUrl(p.kilde.url))}" target="_blank" rel="noopener">${esc(p.kilde.navn)} ↗</a></div>` : "";
    return `<article class="card"><h3>${esc(p.tema_tr)}</h3><p class="no-title">🇳🇴 ${esc(p.tema_no)}</p><p>${esc(p.forklaring)}</p><ul class="phrases">${ph}</ul>${src}</article>`;
  }

  async function renderIssue(date) {
    const idx = await getIndex();
    date = date || idx.latest;
    const is = await getIssue(date);
    const isLatest = date === idx.latest;
    let html = `<div class="issue-head">
      <div class="issue-date">${esc(trDate(is.dato))} · Sayı ${esc(is.nummer)}${isLatest ? "" : " · arşiv"}</div>
      <h1>${isLatest ? "Bugünün gündemi" : "Gündem – " + esc(trDate(is.dato))}</h1>
      <p class="lead">${esc(is.leder_tr || "")}</p>
      ${is.leder_no ? `<p class="lead-no">🇳🇴 ${esc(is.leder_no)} <span class="muted">(${esc(noDate(is.dato))})</span></p>` : ""}
    </div>
    <nav class="secnav">${SECTIONS.map(s => `<a href="#sec-${s.key}">${s.tr}</a>`).join("")}<a href="#sec-prat">💬 Sohbet</a></nav>`;
    for (const s of SECTIONS) {
      const list = (is.artikler || []).filter(a => a.seksjon === s.key);
      if (!list.length) continue;
      html += `<section class="section" id="sec-${s.key}"><h2>${s.tr} <span class="sub">${s.no}</span></h2>${list.map(articleCard).join("")}</section>`;
    }
    if (is.prat && is.prat.length) {
      html += `<section class="section prat" id="sec-prat"><h2>💬 Bugün Norveçliler ne konuşuyor? <span class="sub">Hva snakker folk om?</span></h2>${is.prat.map(pratCard).join("")}</section>`;
    }
    html += `<p><a class="btn" href="#/quiz">Haftanın quizini çöz →</a> <a class="btn alt" href="#/kelimeler">Kelime arşivi</a></p>`;
    app.innerHTML = html;
  }

  async function renderArchive() {
    const idx = await getIndex();
    app.innerHTML = `<div class="issue-head"><h1>Arşiv</h1><p class="lead">Önceki bütün sayılar.</p></div>
      <div class="arch">${idx.issues.map(i => `<a href="#/sayi/${esc(i.dato)}"><b>${esc(trDate(i.dato))}</b> · Sayı ${esc(i.nummer)}<br><span class="muted">${esc(i.leder_tr || "")}</span></a>`).join("")}</div>`;
  }

  async function renderWords() {
    const words = await getJSON("data/words.json");
    app.innerHTML = `<div class="issue-head"><h1>Kelime arşivi</h1><p class="lead">Haberlerde geçen bütün kelimeler, geçtikleri orijinal cümleyle birlikte.</p></div>
      <input class="search" type="search" placeholder="Ara: Norveççe veya Türkçe…" aria-label="Kelime ara">
      <p class="count"></p><div class="wlist"></div>`;
    const input = app.querySelector(".search"), list = app.querySelector(".wlist"), count = app.querySelector(".count");
    function draw() {
      const q = input.value.trim().toLocaleLowerCase("tr");
      const f = q ? words.filter(w => (w.no + " " + w.tr).toLocaleLowerCase("tr").includes(q)) : words;
      count.textContent = `${f.length} kelime`;
      list.innerHTML = f.slice(0, 300).map(w => `<div class="wcard">
        <span class="w">${esc(w.no)}</span><button class="speak small" data-speak="${esc(w.no.replace(/\(.*?\)/g, ""))}" aria-label="Sesli oku">🔊</button>
        <div class="t">${esc(w.tr)}</div>
        <blockquote>«${esc(w.setning)}»</blockquote>
        <div class="meta">${esc(trDate(w.dato))} · <a href="#/sayi/${esc(w.dato)}">${esc(w.tittel_tr)}</a> · <a href="${esc(safeUrl(w.url))}" target="_blank" rel="noopener">orijinal ↗</a></div>
      </div>`).join("");
    }
    input.addEventListener("input", draw); draw();
  }

  // ---------- weekly quiz ----------
  async function buildQuiz() {
    const idx = await getIndex();
    const wk = isoWeek(idx.latest);
    const dates = idx.issues.map(i => i.dato).filter(d => { const w = isoWeek(d); return w.year === wk.year && w.week === wk.week; });
    const issues = await Promise.all(dates.map(getIssue));
    const allWords = await getJSON("data/words.json");
    const qs = [];
    const weekWords = [];
    for (const is of issues) for (const a of is.artikler || []) {
      if (a.quiz) qs.push({ q: a.quiz.q, svar: a.quiz.svar, riktig: a.quiz.riktig, kind: "haber", ref: a.tittel_tr });
      for (const w of a.ord || []) weekWords.push(w);
    }
    // vocabulary questions: Norwegian word -> Turkish meaning
    const pool = [...new Set(allWords.map(w => w.tr))];
    for (const w of shuffle(weekWords).slice(0, 8)) {
      const wrong = shuffle(pool.filter(t => t !== w.tr)).slice(0, 2);
      if (wrong.length < 2) continue;
      const opts = shuffle([w.tr, ...wrong]);
      qs.push({ q: `«${w.no}» ne demek?`, svar: opts, riktig: opts.indexOf(w.tr), kind: "kelime", ref: w.setning });
    }
    // dedupe by question text, keep max 15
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
      app.innerHTML = `<div class="issue-head"><div class="issue-date">${wk.year} · ${wk.week}. hafta</div><h1>Haftalık mini quiz</h1>
        <p class="lead">Bu haftanın haberlerinden ve kelimelerinden ${questions.length} soru (${days} sayıdan). Her sabah yeni haberlerle soru havuzu büyür.</p></div>
        <div class="quiz-box"><p>${best ? `En iyi skorun bu hafta: <b>${best}/${questions.length}</b>` : "Bu haftaki ilk denemen!"}</p>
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
        <button class="btn" id="again">Tekrar dene</button> <a class="btn alt" href="#/kelimeler">Kelimeleri çalış</a></div>`;
      app.querySelector("#again").onclick = () => { i = 0; score = 0; ask(); };
    }
    if (!questions.length) { app.innerHTML = `<p>Bu hafta için henüz soru yok.</p>`; return; }
    intro();
  }

  function renderAbout() {
    app.innerHTML = `<div class="prose"><div class="issue-head"><h1>Hakkında</h1></div>
      <p><b>Dagens Gündem</b>, Norveç'te yaşayan Türkçe konuşanlar için yarı Türkçe yarı Norveççe günlük bir haber özetidir. Amaç: Norveç, Arendal/Agder ve dünya gündemini takip etmek, Norveçlilerle bu konularda sohbet edebilmek ve bu arada Norveççeyi geliştirmek.</p>
      <h2>Her haberde</h2>
      <ul><li>Türkçe kısa özet</li><li>Bakgrunn: olayın arka planı ve neden önemli olduğu</li><li>Basit Norveççe özet (A2–B1) – 🔊 düğmesiyle sesli dinleyebilirsin</li><li>3–5 önemli kelime ve Türkçe karşılığı</li><li>Orijinal Norveççe haberin linki</li></ul>
      <h2>Ne zaman yenilenir?</h2>
      <p>Her sabah yeni bir sayı çıkar. Önemli bir gelişme olursa ilgili haber gün içinde güncellenir ve «Güncellendi» etiketi alır.</p>
      <h2>Telif</h2>
      <p>Haber metinleri kopyalanmaz. Özetler kendi sözlerimizle yazılır ve her zaman orijinal habere link verilir. Kelime arşivindeki örnek cümleler, kelimenin geçtiği tek bir cümlelik kısa alıntılardır. Abonelik gerektiren haberler sadece link olarak verilir.</p>
      <h2>İpucu</h2>
      <p>Telefonda tarayıcı menüsünden «Ana ekrana ekle»yi seçersen site bir uygulama gibi açılır.</p></div>`;
  }

  // ---------- router ----------
  async function route() {
    const h = location.hash.replace(/^#\/?/, "");
    if (h.startsWith("sec-")) return; // in-page anchor
    const [r, arg] = h.split("/");
    document.querySelectorAll(".tabs a").forEach(a => a.classList.toggle("on", a.dataset.route === (r === "sayi" ? "arsiv" : r)));
    app.innerHTML = `<p class="loading">Yükleniyor…</p>`;
    try {
      if (!r) await renderIssue();
      else if (r === "sayi") await renderIssue(arg);
      else if (r === "quiz") await renderQuiz();
      else if (r === "kelimeler") await renderWords();
      else if (r === "arsiv") await renderArchive();
      else if (r === "hakkinda") renderAbout();
      else await renderIssue();
      window.scrollTo(0, 0);
    } catch (e) {
      app.innerHTML = `<p>Bir sorun oldu, sayfayı yenilemeyi dene. <span class="muted">(${esc(e.message)})</span></p>`;
    }
  }
  window.addEventListener("hashchange", route);
  route();
})();
