/* Dagens Gündem – tek sayfalık statik uygulama (GitHub Pages) */
(function () {
  "use strict";

  const SECTIONS = [
    { key: "norge",  route: "norge",  tr: "Norveç",    no: "Norge",  ikon: "🏔️", sub: "Ülke gündemi" },
    { key: "agder",  route: "agder",  tr: "Agder", no: "Arendal · Grimstad · Lillesand · Kristiansand", ikon: "⚓", sub: "Arendal, Grimstad, Lillesand, Kristiansand ve çevresi" },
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
  // Keşfet süzgeçleri. Konu, haberin temasından çıkar; haberde ek olarak "konular": ["hak"] gibi alan olabilir.
  // Anahtarlar scripts/build.py içindeki KONULAR ve YERLER ile aynı olmalı.
  const KONU = [
    { key: "hak",       ikon: "🪪", tr: "NAV, UDI, haklar", tema: [] },
    { key: "is",        ikon: "💼", tr: "İş ve para",       tema: ["okonomi", "landbruk", "energi"] },
    { key: "suc",       ikon: "🚨", tr: "Suç ve hukuk",     tema: ["krim", "rett"] },
    { key: "siyaset",   ikon: "🏛️", tr: "Siyaset",          tema: ["politikk", "valg"] },
    { key: "toplum",    ikon: "🤝", tr: "Toplum",           tema: ["samfunn", "mat", "nyheter"] },
    { key: "saglik",    ikon: "🏥", tr: "Sağlık",           tema: ["helse"] },
    { key: "egitim",    ikon: "🎓", tr: "Eğitim",           tema: ["utdanning"] },
    { key: "sanat",     ikon: "🎭", tr: "Kültür ve sanat",  tema: ["kultur", "jul"] },
    { key: "spor",      ikon: "⚽", tr: "Spor",             tema: ["sport"] },
    { key: "ulasim",    ikon: "🚆", tr: "Ulaşım ve hava",   tema: ["trafikk", "vaer", "natur"] },
    { key: "teknoloji", ikon: "💻", tr: "Teknoloji",        tema: ["teknologi"] },
    { key: "savas",     ikon: "🛡️", tr: "Savaş",            tema: ["krig"] }
  ];
  const YER = [["arendal", "Arendal"], ["grimstad", "Grimstad"], ["lillesand", "Lillesand"], ["kristiansand", "Kristiansand"], ["tvedestrand", "Tvedestrand"], ["risor", "Risør"], ["froland", "Froland"], ["birkenes", "Birkenes"], ["amli", "Åmli"], ["gjerstad", "Gjerstad"], ["vegarshei", "Vegårshei"]];
  const AYLAR = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const GUNLER = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
  const MANEDER = ["januar","februar","mars","april","mai","juni","juli","august","september","oktober","november","desember"];
  const DAGER = ["søndag","mandag","tirsdag","onsdag","torsdag","fredag","lørdag"];

  const app = document.getElementById("app");
  const cache = {};
  const SAYFA = 18; // akışta bir seferde gösterilen haber sayısı
  let suzgec = "";       // son bakılan akış: "", "norge", "agder" ya da "verden"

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
  const getFeed = () => getJSON("data/feed.json");

  // ---------- time (always Norwegian time) ----------
  const osloFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  function oslo(t) {
    const p = {}; osloFmt.formatToParts(t).forEach(x => { p[x.type] = x.value; });
    return { gun: `${p.year}-${p.month}-${p.day}`, saat: `${p.hour}.${p.minute}` };
  }
  // "Bugün 14.53", "Dün 17.33", "19 Aralık 15.03"
  function when(iso) {
    const t = oslo(new Date(iso)), now = oslo(new Date()).gun;
    const y = parseDate(now); y.setDate(y.getDate() - 1);
    const dun = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, "0")}-${String(y.getDate()).padStart(2, "0")}`;
    return `${t.gun === now ? "Bugün" : t.gun === dun ? "Dün" : trShort(t.gun)} ${t.saat}`;
  }
  const timeTag = iso => `<time datetime="${esc(iso)}">${esc(when(iso))}</time>`;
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
  // + düğmesini listenin şimdiki hâline göre göster
  function isaretle(x) {
    const w = wordStore[x.dataset.add]; if (!w) return;
    const on = listem.has(w);
    x.classList.toggle("on", on); x.textContent = on ? "✓" : "+"; x.setAttribute("aria-pressed", on); x.title = on ? "Listemden çıkar" : "Listeme ekle";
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
    document.querySelectorAll("[data-add]").forEach(isaretle);
    toast(added ? `«${label(w)}» listene eklendi` : `«${label(w)}» listenden çıkarıldı`);
    if (!added && location.hash.startsWith("#/listem")) renderListem();
  });

  // ---------- shared pieces ----------
  function cizim(tema) {
    const t = TEMA[tema] || TEMA.nyheter;
    return `<span class="art" style="--c1:${t.c1};--c2:${t.c2}" aria-hidden="true"><span class="art-ikon">${t.ikon}</span></span>`;
  }
  // Fotoğraf yüklenemezse kırık resim yerine konu çizimi gösterilir (error olayı yukarı çıkmaz, bu yüzden capture).
  document.addEventListener("error", e => {
    const f = e.target.closest && e.target.closest(".photo");
    if (f) f.outerHTML = cizim(f.dataset.tema);
  }, true);
  // Bütün görseller aynı oranda. link=false: kartın kendisi link olduğu için künye düz yazı olur.
  function visual(a, link) {
    if (a.bilde && a.bilde.url) {
      const lis = esc(a.bilde.lisens || "Wikimedia Commons");
      return `<span class="photo" data-tema="${esc(a.tema)}"><img src="${esc(safeUrl(a.bilde.url))}" alt="${esc(a.bilde.alt || "")}" loading="lazy" decoding="async">
        <span class="cap">Foto: ${esc(a.bilde.kreditt || "")} · ${link ? `<a href="${esc(safeUrl(a.bilde.side))}" target="_blank" rel="noopener">${lis}</a>` : lis}</span></span>`;
    }
    return cizim(a.tema);
  }
  function wordObj(w, a, dato) {
    return { no: w.no, klasse: w.klasse, kjonn: w.kjonn, form: w.form, tr: w.tr, setning: w.setning, setning_tr: w.setning_tr, artikkel: a.id, tittel_tr: a.tittel_tr, url: a.kilde && a.kilde.url, dato };
  }
  const secOf = a => SECTIONS.find(s => s.key === a.seksjon) || SECTIONS[0];
  const plusPill = `<span class="pill plus">Abone haberi</span>`;

  // ---------- paylaşma ----------
  // h/<id>.html sayfalarını scripts/build.py üretir: WhatsApp başlığı ve görseli oradan okur, okur ise habere yönlenir.
  const payUrl = id => new URL(`h/${id}.html`, location.origin + location.pathname.replace(/[^/]*$/, "")).href;
  const waUrl = a => "https://wa.me/?text=" + encodeURIComponent(`${a.tittel_tr}\n${payUrl(a.id)}`);
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-paylas]");
    if (!b) return;
    const url = payUrl(b.dataset.paylas), title = b.dataset.baslik;
    if (navigator.share) {
      try { await navigator.share({ title, text: title, url }); return; }
      catch (err) { if (err.name === "AbortError") return; } // okur vazgeçti
    }
    try { await navigator.clipboard.writeText(url); toast("Link kopyalandı"); }
    catch (err) { prompt("Haberin linki:", url); }
  });

  function articleView(a, dato) {
    const sec = secOf(a);
    const words = (a.ord || []).map(w => `<li>${wordFace(w)}${addBtn(wordObj(w, a, dato))}</li>`).join("");
    const nyn = a.nynorsk ? `<span class="pill nyn">nynorsk</span>` : "";
    return `<article class="card story sec-${sec.key}">
      ${visual(a, true)}
      <div class="card-body">
        <div class="fmeta"><span class="bolge">${esc(sec.tr)}</span>${timeTag(a.publisert)}<span>${esc(a.kilde.navn)}</span>${a.oppdatert ? `<span class="updated-badge">Güncellendi ${esc(a.oppdatert)}</span>` : ""}</div>
        <h1>${esc(a.tittel_tr)}</h1>
        <p class="no-title" lang="nb">${esc(a.tittel_no)}</p>
        <p class="tr-text">${esc(a.tr)}</p>
        ${a.bakgrunn ? `<details class="bg"><summary>Bakgrunn – arka plan ve neden önemli</summary><p>${esc(a.bakgrunn)}</p></details>` : ""}
        ${a.no ? `<div class="no-box"><span class="lbl">Lett norsk · A2–B1</span><p lang="nb">${esc(a.no)}</p></div>` : ""}
        ${words ? `<div class="words-h">Önemli kelimeler <span class="muted">· kelimeye dokun: anlamı · + listene ekle</span></div><ul class="words">${words}</ul>` : ""}
        <div class="src"><a href="${esc(safeUrl(a.kilde.url))}" target="_blank" rel="noopener">Orijinal haber: ${esc(a.kilde.navn)} ↗</a>${a.kilde.abonnement ? plusPill : ""}${nyn}</div>
        <div class="paylas"><span>Bu haberi arkadaşına gönder</span><a class="btn wa" href="${esc(waUrl(a))}" target="_blank" rel="noopener">WhatsApp</a><button class="btn alt" data-paylas="${esc(a.id)}" data-baslik="${esc(a.tittel_tr)}">Paylaş</button></div>
      </div>
    </article>`;
  }

  // Akıştaki kart: görsel + başlık. Dokununca haberin sayfası açılır.
  function feedCard(a) {
    const sec = secOf(a);
    return `<a class="fcard sec-${sec.key}" href="#/haber/${esc(a.id)}">${visual(a, false)}
      <span class="fbody"><span class="fmeta"><span class="bolge">${esc(sec.tr)}</span>${timeTag(a.publisert)}${a.abonnement ? plusPill : ""}${a.oppdatert ? `<span class="updated-badge">Güncellendi ${esc(a.oppdatert)}</span>` : ""}</span>
      <b>${esc(a.tittel_tr)}</b><i lang="nb">${esc(a.tittel_no)}</i></span></a>`;
  }

  // ---------- pages ----------
  const ARA = 6; // akışta kaç haberde bir ince satır gelir
  const gunSayisi = d => Math.round(parseDate(d).getTime() / 864e5);
  // Akıştaki ince satırlar: sırayla Småprat, quiz, kelime arşivi, Listem (yalnızca kelime kaydedene).
  // Dönen işlev k. satırı verir; her turda konu, soru ve kelime değişir.
  async function satirlar() {
    const idx = await getIndex(), is = await getIssue(idx.latest);
    const arts = is.artikler || [], prat = is.prat || [], gun = gunSayisi(is.dato);
    const sorular = arts.filter(a => a.quiz).map(a => a.quiz.q);
    const kelimeler = arts.flatMap(a => a.ord || []).filter(w => w.klasse === "subst" || w.klasse === "verb");
    const n = listem.all().length;
    const turler = [];
    if (prat.length) turler.push(t => { const p = prat[t % prat.length]; return ["sohbet", p.ikon || "💬", "Småprat", p.tema_tr, "sohbet"]; });
    if (sorular.length) turler.push(t => ["quiz", "🎯", "Haftalık quiz", sorular[(gun + t) % sorular.length], "quiz"]);
    if (kelimeler.length) turler.push(t => {
      const w = kelimeler[(gun + t * 7) % kelimeler.length], yalin = w.no.replace(/\s*\(.*\)$/, "");
      const soru = `«${w.klasse === "verb" ? "å" : w.kjonn} ${yalin}» ne demek?`;
      return ["kelime", "📚", "Kelime arşivi", soru, "kelimeler/" + encodeURIComponent(yalin)];
    });
    if (n) turler.push(() => ["listem", "⭐", "Kelime listem", `Listende ${n} kelime var, kartlarla tekrar et`, "listem"]);
    return k => {
      if (!turler.length) return "";
      const [tur, ikon, ad, metin, yol] = turler[k % turler.length](Math.floor(k / turler.length));
      return `<a class="satir s-${tur}" href="#/${esc(yol)}"><span class="s-ikon" aria-hidden="true">${esc(ikon)}</span><span class="s-metin"><small>${ad}</small><b>${esc(metin)}</b></span><span class="s-ok" aria-hidden="true">›</span></a>`;
    };
  }

  async function renderFeed(key, shown) {
    const feed = await getFeed();
    const list = key ? feed.haberler.filter(a => a.seksjon === key) : feed.haberler;
    let n = Math.max(SAYFA, shown || 0);
    suzgec = key;
    const chips = [{ route: "", tr: "Hepsi" }, ...SECTIONS].map(s =>
      `<a class="chip${s.route === key ? " on" : ""}${s.key ? " sec-" + s.key : ""}" href="#/${s.route}"${s.route === key ? ' aria-current="true"' : ""}>${s.tr}</a>`).join("") + `<a class="chip ara" href="#/kesfet" aria-label="Keşfet: haber ara"><span aria-hidden="true">🔍</span><span class="ara-ad">Keşfet</span></a>`;
    const satir = key ? null : await satirlar();
    const kartlar = (from, to) => list.slice(from, to).map((a, i) => {
      const sira = from + i + 1;
      return feedCard(a) + (satir && sira % ARA === 0 && sira < list.length ? satir(sira / ARA - 1) : "");
    }).join("");
    app.innerHTML = `<h1 class="sr">${key ? SECTIONS.find(s => s.key === key).tr + " haberleri" : "Haberler"}</h1>
      <p class="guncel">Son güncelleme: <b>${esc(when(feed.oppdatert))}</b></p>
      <nav class="chips" aria-label="Bölgeye göre süz">${chips}</nav>
      ${list.length ? `<div class="feed">${kartlar(0, n)}</div>` : `<p class="muted">Bu bölgede henüz haber yok.</p>`}
      <div class="cta center"><button class="btn alt" id="more">Daha eski haberler</button></div>`;
    const grid = app.querySelector(".feed"), more = app.querySelector("#more");
    app.dataset.shown = n;
    more.hidden = n >= list.length;
    more.onclick = () => {
      grid.insertAdjacentHTML("beforeend", kartlar(n, n + SAYFA));
      n += SAYFA; app.dataset.shown = n; more.hidden = n >= list.length;
    };
  }

  const kesfetten = () => parca((history.state || {}).nereden)[0] === "kesfet";
  const geriBar = a => `<div class="geribar"><a class="geri" data-geri href="#/">← ${kesfetten() ? "Keşfet'e" : "Haberlere"} dön</a>${a ? `<button class="payb" data-paylas="${esc(a.id)}" data-baslik="${esc(a.tittel_tr)}">Paylaş</button>` : ""}</div>`;
  async function renderArticle(id) {
    const dato = String(id).slice(0, 10); // haber id'si her zaman günün tarihiyle başlar
    const a = /^\d{4}-\d\d-\d\d$/.test(dato) ? ((await getIssue(dato)).artikler || []).find(x => x.id === id) : null;
    app.innerHTML = geriBar(a) + (a ? articleView(a, dato) : `<p>Bu haber bulunamadı.</p>`);
    app.querySelector("[data-geri]").setAttribute("href", "#/" + suzgec);
  }

  async function renderDay(d) {
    const feed = await getFeed(), is = await getIssue(d);
    const list = feed.haberler.filter(a => a.dato === d);
    app.innerHTML = `<a class="backlink" href="#/kesfet">← Keşfet</a><div class="sechead"><h1>${esc(trDate(d))}</h1><p class="muted">${esc(is.leder_tr || "")}</p></div>
      <div class="feed">${list.map(feedCard).join("")}</div>
      ${is.prat && is.prat.length ? `<div class="cta"><a class="btn alt" href="#/sohbet/${esc(d)}">💬 O günün Småprat konuları</a></div>` : ""}`;
  }

  async function renderSohbet(d) {
    const idx = await getIndex();
    const eski = d && d !== idx.latest && idx.issues.some(i => i.dato === d);
    const is = await getIssue(eski ? d : idx.latest);
    const cards = (is.prat || []).map(p => {
      const ph = (p.setninger || []).map(s => `<li><span class="pno">${esc(s.no)}</span><span class="ptr">${esc(s.tr)}</span></li>`).join("");
      const src = p.kilde ? `<div class="src"><a href="${esc(safeUrl(p.kilde.url))}" target="_blank" rel="noopener">Haber: ${esc(p.kilde.navn)} ↗</a></div>` : "";
      return `<article class="prat-card"><div class="prat-head"><span class="prat-ikon" aria-hidden="true">${esc(p.ikon || "💬")}</span><div>
        <h3>${esc(p.tema_tr)}</h3><p class="no-title">${esc(p.tema_no)}</p></div></div><p>${esc(p.forklaring)}</p>
        <ul class="phrases">${ph}</ul>${src}</article>`;
    }).join("");
    app.innerHTML = (eski ? `<div class="banner">📅 ${esc(trDate(is.dato))} gününün konularına bakıyorsun. <a href="#/sohbet">Bugüne dön</a></div>` : "") + `<div class="sechead sec-prat"><div class="issue-date">${esc(trDate(is.dato))}</div>
      <h1>💬 Bugün Norveçlilerle bunu konuşabilirsin</h1><p class="muted">Kahve molasında, markette ya da aile sofrasında açabileceğin konular ve hazır cümleler.</p></div>
      ${cards || `<p class="muted">Bugün için Småprat konusu yok.</p>`}`;
  }

  async function renderOgren() {
    const n = listem.all().length;
    const idx = await getIndex(), is = await getIssue(idx.latest);
    const words = (is.artikler || []).flatMap(a => a.ord || []);
    const pick = words.length ? words[parseDate(is.dato).getDate() % words.length] : null; // günün kelimesi
    app.innerHTML = `<div class="sechead"><h1>🎓 Öğren</h1><p class="muted">Haberlerden Norveççe öğrenmek için araçlar.</p></div>
      ${pick ? `<div class="tile t-word"><span class="ti">📌</span><b>Günün kelimesi</b>${wordFace(pick)}${sentence(pick)}</div>` : ""}
      <div class="hub">
        <a href="#/quiz"><span class="ti">🎯</span><b>Haftalık quiz</b><span>Bu haftanın haberleri ve kelimeleri</span></a>
        <a href="#/kelimeler"><span class="ti">📚</span><b>Kelime arşivi</b><span>Bütün kelimeler, orijinal cümleleriyle</span></a>
        <a href="#/listem"><span class="ti">⭐</span><b>Kelime listem</b><span>${n ? n + " kelime · kartlarla çalış" : "+ ile eklediğin kelimeler"}</span></a>
      </div>`;
  }
  const back = `<a class="backlink" href="#/ogren">← Öğren</a>`;

  // ---------- Keşfet: arama ve süzgeçler ----------
  const kes = { q: "", tarih: "", gun: "", yer: "", konu: "" }; // habere girip dönünce aynı arama kalsın
  const HARF = { "ı": "i", "ø": "o", "æ": "ae" };
  const kucuk = s => " " + String(s || "").replace(/İ/g, "i").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ") + " ";
  const sade = s => kucuk(s).normalize("NFD").replace(/\p{M}/gu, "").replace(/[ıøæ]/g, c => HARF[c]);
  // Kelime başından arar («arendal» → «Arendal'da»). Özel harfsiz yazılan kelime özel harfli olanı da bulur, tersi olmaz.
  function eslesir(metin, q) {
    return kucuk(q).trim().split(" ").filter(Boolean).every(k => {
      const s = sade(k).trim();
      return s === k ? metin.sade.includes(" " + k) : metin.tam.includes(" " + k) || metin.buyuk.includes(" " + k);
    });
  }
  const konuVar = (a, key) => (a.konular || []).includes(key) || KONU.find(k => k.key === key).tema.includes(a.tema);
  function yerVar(a, yer) {
    if (SECTIONS.some(s => s.key === yer)) return a.seksjon === yer || (yer === "agder" && (a.yer || []).length > 0);
    return (a.yer || []).includes(yer);
  }

  async function renderKesfet(shown) {
    const feed = await getFeed();
    const aylar = [...new Set(feed.haberler.map(a => a.dato.slice(0, 7)))];
    const bugun = oslo(new Date()).gun, gunOf = a => oslo(new Date(a.publisert)).gun;
    const metinler = {}; let hazir = false, n = Math.max(SAYFA, shown || 0);
    const sec = (id, ad, ilk, liste) => `<label class="ksec"><span>${ad}</span><select data-k="${id}"><option value="">${ilk}</option>${liste.map(([k, v]) => `<option value="${k}"${kes[id] === k ? " selected" : ""}>${v}</option>`).join("")}</select></label>`;
    const varOlan = YER.filter(([k]) => feed.haberler.some(a => (a.yer || []).includes(k)));
    app.innerHTML = `<div class="sechead"><h1>🔍 Keşfet</h1><p class="muted">Bütün haberlerde ara. Türkçe ya da Norveççe yazabilirsin.</p></div>
      <div id="kust"></div>
      <input class="search" type="search" placeholder="Kelime, yer ya da kişi adı…" aria-label="Haberlerde ara" enterkeyhint="search">
      <div class="ksecler">${sec("tarih", "Tarih", "Bütün günler", [["bugun", "Bugün"], ["7", "Son 7 gün"], ["30", "Son 30 gün"], ["gun", "Gün seç…"]])}
        ${sec("yer", "Yer", "Her yer", [["norge", "Norveç geneli"], ["agder", "Agder (hepsi)"], ...varOlan, ["verden", "Dünya"]])}
        ${sec("konu", "Konu", "Bütün konular", KONU.map(k => [k.key, k.ikon + " " + k.tr]))}</div>
      <input class="kgun" type="date" aria-label="Gün seç" max="${bugun}" min="${feed.haberler.map(gunOf).sort()[0] || ""}" hidden>
      <div class="ksonuc"><p class="count" role="status"></p><button class="temizle" hidden>Süzgeçleri temizle</button></div>
      <div class="feed"></div><div class="cta center"><button class="btn alt" id="more">Daha fazla göster</button></div>`;
    const el = s => app.querySelector(s);
    const input = el(".search"), gun = el(".kgun"), grid = el(".feed"), more = el("#more"), sayi = el(".count"), sil = el(".temizle");
    input.value = kes.q; gun.value = kes.gun;
    function uyar(a) {
      const g = gunOf(a), fark = gunSayisi(bugun) - gunSayisi(g);
      if (kes.tarih === "bugun" && g !== bugun) return false;
      if (kes.tarih === "gun" && kes.gun && g !== kes.gun) return false;
      if (Number(kes.tarih) && fark >= Number(kes.tarih)) return false;
      if (kes.yer && !yerVar(a, kes.yer)) return false;
      if (kes.konu && !konuVar(a, kes.konu)) return false;
      return !kes.q.trim() || eslesir(metinler[a.id] || (metinler[a.id] = metin(a, "")), kes.q);
    }
    function metin(a, ek) {
      const ham = [a.tittel_tr, a.tittel_no, ek, ...(a.yer || []).map(y => (YER.find(x => x[0] === y) || [0, "Agder"])[1])].join(" ");
      return { tam: kucuk(ham), buyuk: kucuk(ham.toLocaleLowerCase("tr")), sade: sade(ham) };
    }
    function ciz() {
      const list = feed.haberler.filter(uyar), suzuk = kes.q.trim() || kes.tarih || kes.yer || kes.konu;
      gun.hidden = kes.tarih !== "gun";
      sayi.textContent = list.length ? `${list.length} haber` : kes.q.trim() && !hazir ? "Aranıyor…" : "Buna uyan haber yok. Daha kısa bir kelime dene ya da süzgeci kaldır.";
      sil.hidden = !suzuk;
      grid.innerHTML = list.slice(0, n).map(feedCard).join("");
      app.dataset.shown = n; more.hidden = n >= list.length;
    }
    const degis = () => { n = SAYFA; ciz(); };
    async function yukle() { // özetlerin metni yalnızca arama yapılınca, ay ay iner
      if (hazir) return;
      const parcalar = await Promise.all(aylar.map(m => getJSON(`data/arama/${m}.json`).catch(() => ({}))));
      const hepsi = Object.assign({}, ...parcalar);
      feed.haberler.forEach(a => { metinler[a.id] = metin(a, hepsi[a.id] || ""); });
      hazir = true;
    }
    input.addEventListener("focus", yukle, { once: true });
    input.addEventListener("input", async () => { kes.q = input.value; degis(); if (!hazir) { await yukle(); ciz(); } });
    app.querySelectorAll("select").forEach(s => s.onchange = () => { kes[s.dataset.k] = s.value; if (s.value === "gun" && !kes.gun) { kes.gun = bugun; gun.value = bugun; } degis(); });
    gun.onchange = () => { kes.gun = gun.value; degis(); };
    sil.onclick = () => { Object.keys(kes).forEach(k => { kes[k] = ""; }); input.value = gun.value = ""; app.querySelectorAll("select").forEach(s => { s.value = ""; }); degis(); };
    more.onclick = () => { n += SAYFA; ciz(); };
    if (kes.q.trim()) await yukle();
    ciz();
  }

  function wordCard(w, mode) { // grup başlığında yazan (haber adı, gün) kartta tekrarlanmaz
    return `<div class="wcard"><div class="wtop">${wordFace(w)}${addBtn(w)}</div>
      ${sentence(w)}
      <div class="meta">${w.dato && mode !== "haber" && mode !== "gun" ? esc(trShort(w.dato)) + " · " : ""}${w.dato && mode !== "haber" ? `<a href="#/haber/${esc(w.artikkel)}">${esc(w.tittel_tr || "haber")}</a> · ` : ""}<a href="${esc(safeUrl(w.url))}" target="_blank" rel="noopener">orijinal ↗</a></div></div>`;
  }

  function groupedWords(list, mode) {
    // fiiller her zaman en altta ayrı bölüm
    const verbs = list.filter(w => w.klasse === "verb"), rest = list.filter(w => w.klasse !== "verb");
    const az = (a, b) => collator.compare(sortKey(a), sortKey(b));
    function groups(arr) {
      const m = new Map();
      if (mode === "haber") {
        arr.slice().sort((a, b) => (b.dato || "").localeCompare(a.dato || "") || az(a, b)).forEach(w => {
          const k = w.artikkel || w.tittel_tr; if (!m.has(k)) m.set(k, { title: w.tittel_tr, sub: w.dato ? trShort(w.dato) : "", id: w.artikkel, sek: w.seksjon, items: [] }); m.get(k).items.push(w);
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
    const draw = gs => gs.map(g => (g.id
      ? `<h3 class="ghead g-haber sec-${esc(g.sek || "norge")}"><a href="#/haber/${esc(g.id)}"><small>📰 Haber${g.sub ? " · " + esc(g.sub) : ""}</small>${esc(g.title)}</a></h3>`
      : `<h3 class="ghead">${esc(g.title)}</h3>`) + `<div class="wlist">${g.items.map(w => wordCard(w, mode)).join("")}</div>`).join("");
    let html = rest.length ? `<h2 class="wsec">Kelimeler ve ifadeler <span class="muted">(${rest.length})</span></h2>` + draw(groups(rest)) : "";
    if (verbs.length) html += `<h2 class="wsec">Fiiller <span class="muted">(${verbs.length})</span></h2>` + draw(groups(verbs));
    return html;
  }

  async function renderWords(ara) {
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
    if (ara) { try { input.value = decodeURIComponent(ara); } catch (e) { /* bozuk link: boş arama */ } }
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
      app.innerHTML = back + `<div class="sechead"><div class="issue-date">${wk.year} · ${wk.week}. hafta</div><h1>🎯 Haftalık quiz</h1>
        <p class="muted">Bu haftanın haberlerinden ve kelimelerinden ${questions.length} soru (${days} günden). Yeni haberler geldikçe soru havuzu büyür.</p></div>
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
      <p><b>Dagens Gündem</b>, Norveç'te yaşayan Türkçe konuşanlar için yarı Türkçe yarı Norveççe bir haber sitesidir. Amaç: Norveç, Agder (Arendal, Grimstad, Lillesand, Kristiansand ve çevresi) ve dünya gündemini takip etmek, Norveçlilerle bu konularda sohbet edebilmek ve bu arada Norveççeyi geliştirmek.</p>
      <h2>Nasıl kullanılır?</h2>
      <ul><li><b>Haberler</b>: bütün haberler tek akışta, en yenisi en üstte. Saat, orijinal haberin yayınlandığı saattir. Üstteki düğmelerle Norveç, Agder ya da Dünya haberlerini süzebilirsin.</li><li><b>Habere dokununca</b>: Türkçe özet, arka plan (Bakgrunn), basit Norveççe metin, önemli kelimeler ve orijinal haberin linki açılır. Geri dönünce kaldığın yerden devam edersin.</li><li><b>Småprat</b> (Norveççede «havadan sudan sohbet»): Norveçlilerle bugün konuşabileceğin konular ve hazır cümleler.</li><li><b>Öğren</b>: haftalık quiz, günün kelimesi, kelime arşivi ve kendi kelime listen.</li><li><b>Keşfet</b>: Haberler sayfasının üstündeki 🔍 düğmesi. Eski yeni bütün haberlerde kelime, tarih, yer ve konuya göre arama yaparsın.</li><li><b>Paylaş</b>: haberin üstündeki ya da altındaki düğmeyle haberi arkadaşlarına gönderirsin.</li></ul>
      <h2>Kelimeler</h2>
      <p>İsimlerin artikeli parantez içinde (ör. <i>sluttpakke (en)</i>), fiiller «å» ile yazılır ve arşivde ayrı bölümde durur. Kelimeye dokununca Türkçesi açılır. Kelimenin haberde geçtiği cümlede kelime kalın yazılır.</p>
      <h2>Ne zaman yenilenir?</h2>
      <p>Haberler gün içinde eklenir; son güncelleme saati Haberler sayfasının başında yazar. Småprat konuları her sabah yenilenir. Önemli bir gelişme olursa ilgili haber güncellenir ve «Güncellendi» etiketi alır.</p>
      <h2>Kelime listem</h2>
      <p>Eklediğin kelimeler sadece kendi telefonunda/tarayıcında saklanır; kimseyle paylaşılmaz. Tarayıcı verilerini silersen liste de silinir.</p>
      <h2>Telif ve görseller</h2>
      <p>Haber metinleri kopyalanmaz. Özetler kendi sözlerimizle yazılır ve her zaman orijinal habere link verilir. Kelime arşivindeki örnek cümleler tek cümlelik kısa alıntılardır. Abonelik gerektiren haberler sadece kısa bilgi ve link olarak verilir. Haber sitelerinin fotoğrafları kullanılmaz; görseller sitenin kendi konu illüstrasyonları ya da serbest lisanslı Wikimedia Commons fotoğraflarıdır.</p>
      <h2>Kaynaklar</h2>
      <p>NRK (Agder dahil), VG, Agderposten, Grimstad Adressetidende, Lillesands-Posten, Fædrelandsvennen ve diğer açık haber siteleri; ayrıca UDI, NAV, IMDi ve belediyeler gibi resmi kurumlar. Kural ve haklarla ilgili haberler genel bilgidir; kendi durumun için resmi sayfaya bak. Her haberin altında orijinaline link vardır.</p>
      <h2>İpucu</h2>
      <p>Telefonda tarayıcı menüsünden «Ana ekrana ekle»yi seçersen site bir uygulama gibi açılır.</p></div>`;
  }

  // ---------- başa dön ----------
  const basa = document.createElement("button");
  basa.className = "basa"; basa.type = "button"; basa.innerHTML = "↑"; basa.title = "Başa dön"; basa.setAttribute("aria-label", "Başa dön");
  basa.onclick = () => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  document.body.appendChild(basa);
  addEventListener("scroll", () => basa.classList.toggle("show", scrollY > 700), { passive: true });

  // ---------- kaldığın yere dönüş ----------
  // 1) Tarayıcının geri tuşu: linke basılırken sayfadaki yer geçmiş kaydına yazılır, geri gelince okunur.
  // 2) Menü sekmeleri: başka sekmeden gelince o sekmede en son bakılan sayfa, kaldığı yerden açılır.
  //    Aynı sekmeye tekrar basınca: alt sayfadaysa sekmenin ana sayfasına (kaldığı yere), ana sayfadaysa en başa.
  history.scrollRestoration = "manual";
  const OGREN = ["ogren", "quiz", "kelimeler", "listem", "hakkinda"];
  const norm = h => (!h || h === "#" ? "#/" : h);
  const parca = h => norm(h).replace(/^#\/?/, "").split("/");
  const sekmeOf = h => { const r = parca(h)[0]; return r === "sohbet" ? "sohbet" : OGREN.includes(r) ? "ogren" : ""; };
  const anaSayfaMi = h => { const [r, arg] = parca(h); return !arg && (!r || r === "sohbet" || r === "ogren" || SECTIONS.some(x => x.route === r)); };
  const sekmeler = {};   // sekme -> { son: hash, ana: hash }
  const depo = {};       // hash -> { y, n, kart, ust, dom }
  let acik = null;       // ekranda çizimi bitmiş sayfanın hash'i
  let donulecek = null;  // sekmeyle dönülen hash: depodaki yerinden açılır
  let nereden = null;    // linke basılan sayfa

  function sakla() {
    if (!acik) return;
    const t = sekmeler[sekmeOf(acik)] || (sekmeler[sekmeOf(acik)] = {});
    t.son = acik;
    if (anaSayfaMi(acik)) t.ana = acik;
    const k = { y: scrollY, n: Number(app.dataset.shown) || 0 };
    // Akışta araya yeni haber girse de aynı kart aynı yerde dursun
    const kart = [...app.querySelectorAll("a.fcard")].find(x => x.getBoundingClientRect().bottom > 120);
    if (kart) { k.kart = kart.getAttribute("href"); k.ust = kart.getBoundingClientRect().top; }
    // Yarım kalan quiz, açılmış kelimeler, arama gibi şeyler olduğu gibi saklanır
    if (app.querySelector(".story, .quiz-box, .search, .flash")) { k.dom = document.createDocumentFragment(); k.dom.append(...app.childNodes); }
    depo[acik] = k;
    const tut = Object.values(sekmeler).flatMap(x => [x.son, x.ana]);
    Object.keys(depo).forEach(h => { if (!tut.includes(h)) delete depo[h]; });
    acik = null;
  }
  function don(hash) { donulecek = norm(hash); location.hash = donulecek; }
  function sekmeyeBas(t) {
    const simdi = norm(location.hash), kok = "#/" + t, k = sekmeler[t] || {};
    if (sekmeOf(simdi) !== t) return don(k.son || kok);
    if (!anaSayfaMi(simdi)) return don(k.ana || kok);
    basa.onclick();
  }
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#/"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const simdi = norm(location.hash), st = history.state || {};
    if (a.hasAttribute("data-geri")) {
      e.preventDefault();
      if (st.nereden && (kesfetten() || (anaSayfaMi(st.nereden) && sekmeOf(st.nereden) === ""))) history.back();
      else don((sekmeler[""] || {}).ana || "#/");
      return;
    }
    const menude = a.closest(".menu");
    if (!menude && a.getAttribute("href") === simdi) { e.preventDefault(); basa.onclick(); return; }
    if (!menude || sekmeOf(simdi) !== a.dataset.route || !anaSayfaMi(simdi))
      history.replaceState({ ...st, y: scrollY, n: Number(app.dataset.shown) || 0, href: a.getAttribute("href") }, "");
    if (menude) { e.preventDefault(); sekmeyeBas(a.dataset.route); return; }
    nereden = simdi;
  });

  // ---------- açık kalan sayfada yeni haber var mı ----------
  let sonKontrol = Date.now();
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden || Date.now() - sonKontrol < 5 * 60e3) return;
    sonKontrol = Date.now();
    try {
      const eski = await getFeed();
      const r = await fetch("data/feed.json", { cache: "no-cache" });
      const yeni = r.ok ? await r.json() : eski;
      if (yeni.oppdatert === eski.oppdatert) return;
      Object.keys(cache).forEach(k => delete cache[k]);
      if (!app.querySelector(".chips")) return; // başka sayfadaysa bir sonraki açılışta yenisi gelir
      if (scrollY < 200) { route(); return; }
      if (document.querySelector(".yeni")) return;
      const b = document.createElement("button");
      b.className = "yeni"; b.textContent = "↑ Yeni haberler var";
      b.onclick = () => { b.remove(); route(); };
      document.body.appendChild(b);
    } catch (e) { /* çevrimdışı: eski liste kalsın */ }
  });

  // ---------- router ----------
  let calisiyor = false, tekrar = false;
  async function route() {
    if (calisiyor) { tekrar = true; return; } // önceki sayfanın çizimi bitsin, sonra en son adres açılsın
    calisiyor = true;
    const hash = norm(location.hash), [r, arg] = parca(hash);
    sakla();
    const yer = donulecek === hash ? depo[hash] : null;
    donulecek = null;
    if (nereden && !history.state) history.replaceState({ nereden }, "");
    nereden = null;
    const st = history.state || {};
    const n = yer ? yer.n : st.n;
    const bolge = SECTIONS.some(s => s.route === r);
    document.querySelectorAll(".menu a").forEach(a => {
      const on = a.dataset.route === sekmeOf(hash);
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.querySelector(".foot").hidden = r === "hakkinda";
    document.querySelectorAll(".yeni").forEach(b => b.remove());
    delete app.dataset.shown;
    try {
      if (yer && yer.dom && !(r === "listem" && !yer.dom.querySelector(".flash"))) {
        app.replaceChildren(yer.dom);
        app.querySelectorAll("[data-add]").forEach(isaretle);
      }
      else if (r === "haber" || (bolge && arg)) await renderArticle(arg); // #/norge/<id>: eski paylaşılan linkler
      else if (bolge) await renderFeed(r, n);
      else if (r === "sayi" && arg) await renderDay(arg);
      else if (r === "sohbet") await renderSohbet(arg);
      else if (r === "ogren") await renderOgren();
      else if (r === "quiz") await renderQuiz();
      else if (r === "kelimeler") await renderWords(arg);
      else if (r === "listem") renderListem();
      else if (r === "kesfet" || r === "arsiv") await renderKesfet(n); // #/arsiv: eski link
      else if (r === "hakkinda") renderAbout();
      else await renderFeed("", n);
      acik = hash;
      const y = yer ? yer.y : st.y;
      window.scrollTo({ top: y || 0, behavior: "instant" });
      const bul = href => href && [...app.querySelectorAll("a.fcard")].find(x => x.getAttribute("href") === href);
      if (yer && yer.y > 0) {
        const el = bul(yer.kart);
        if (el) window.scrollBy({ top: el.getBoundingClientRect().top - yer.ust, behavior: "instant" });
      }
      if (st.y != null) {
        history.replaceState(st.nereden ? { nereden: st.nereden } : null, "");
        const el = !yer && bul(st.href);
        if (el) el.focus({ preventScroll: true });
      }
    } catch (e) {
      app.innerHTML = `<p>Bir sorun oldu, sayfayı yenilemeyi dene. <span class="muted">(${esc(e.message)})</span></p>`;
    }
    calisiyor = false;
    if (tekrar) { tekrar = false; route(); }
  }
  window.addEventListener("hashchange", route);
  updateBadge();
  // Site yeni açıldığında (tarayıcı son sekmeyi hatırlasa bile) haber akışının başından başla.
  // Sadece tek bir haberin ya da eski bir günün linki olduğu gibi açılır (paylaşılan linkler).
  const first = location.hash.replace(/^#\/?/, "");
  if (!/^(haber|norge|agder|verden)\/.+/.test(first) && !/^sayi\//.test(first)) {
    history.replaceState(null, "", location.pathname + location.search);
  }
  route();
})();
