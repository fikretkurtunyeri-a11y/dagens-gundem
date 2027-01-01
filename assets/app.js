/* Dagens Gündem – tek sayfalık statik uygulama (GitHub Pages) */
(function () {
  "use strict";

  // ---------- iPhone ana ekran uygulaması: alt menü yerinden oynamasın ----------
  // iOS bazen (klavye, uykudan dönüş) position:fixed ve sticky öğeleri ekranın ortasına kaydırıyor.
  // Bu yüzden uygulamada belgenin kendisi kaymaz: içerik «.kabuk» kutusunda kayar, menü onun altında durur.
  // Sayfayı kaydıran her kod window yerine kaydiran, scrollY yerine sayfaY() kullanmalı.
  const ua = navigator.userAgent;
  const uygulamada = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); // iPad kendini Mac diye tanıtır
  const kabuk = ios && uygulamada ? kabukKur() : null;
  const kaydiran = kabuk || window;
  const sayfaY = () => (kabuk ? kabuk.scrollTop : window.scrollY);
  function kabukKur() {
    const k = document.createElement("div"), ust = document.querySelector(".top"), menu = document.querySelector(".menu");
    k.className = "kabuk";
    ust.before(k);
    k.append(ust, document.getElementById("app"), document.querySelector(".foot"));
    document.documentElement.classList.add("kabuklu");
    const genis = matchMedia("(min-width:760px)"); // geniş ekranda menü üstte, başlığın altında
    const yerlestir = () => (genis.matches ? ust : k).after(menu);
    yerlestir(); genis.addEventListener("change", yerlestir);
    // Klavye açılırken iOS belgeyi yine de itebilir: yazı kutusundan çıkınca geri al
    const duzelt = () => { if (!/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName) && (window.scrollY || window.scrollX)) window.scrollTo(0, 0); };
    ["scroll", "resize", "pageshow", "focus"].forEach(o => addEventListener(o, duzelt));
    document.addEventListener("focusout", () => [50, 400].forEach(t => setTimeout(duzelt, t)));
    document.addEventListener("visibilitychange", duzelt);
    return k;
  }

  const SECTIONS = [
    { key: "norge",  route: "norge",  tr: "Norveç",    no: "Norge",  ikon: "🏔️", sub: "Ülke gündemi" },
    { key: "agder",  route: "agder",  tr: "Agder", no: "Arendal · Grimstad · Lillesand · Kristiansand · Tvedestrand · Risør", ikon: "⚓", sub: "Arendal, Grimstad, Lillesand, Kristiansand, Tvedestrand, Risør ve çevresi" },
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
  // Keşfet araması konu adlarını da bulur: haberin tema adı (TEMA) + buradaki kelimeler.
  // Haberde ek olarak "konular": ["hak"] gibi alan olabilir; anahtarlar scripts/build.py içindeki KONULAR ile aynı olmalı.
  const KONU = [
    { key: "hak",       ara: "hak haklar göçmen mülteci", tema: [] },
    { key: "is",        ara: "iş para ekonomi",           tema: ["okonomi"] },
    { key: "suc",       ara: "suç hukuk",                 tema: ["krim", "rett"] },
    { key: "siyaset",   ara: "siyaset politika",          tema: ["politikk", "valg"] },
    { key: "toplum",    ara: "toplum",                    tema: ["samfunn", "mat"] },
    { key: "saglik",    ara: "sağlık",                    tema: ["helse"] },
    { key: "egitim",    ara: "eğitim",                    tema: ["utdanning"] },
    { key: "sanat",     ara: "kültür sanat",              tema: ["kultur"] },
    { key: "spor",      ara: "spor",                      tema: ["sport"] },
    { key: "ulasim",    ara: "ulaşım trafik",             tema: ["trafikk"] },
    { key: "teknoloji", ara: "teknoloji",                 tema: ["teknologi"] },
    { key: "savas",     ara: "savaş",                     tema: ["krig"] },
    { key: "eglence",   ara: "eğlence eğlenceli komik",   tema: [] }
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
  // Akış: build'in listesi + günü gelen almanak bölümleri. Bölüm gece yarısı en üste gelir, sabah güncellemesinden sonra
  // gün boyu 2. sırada kalır, ertesi gün kendi gününün sabah haberleri arasına geçer.
  async function getFeed() {
    const feed = await getJSON("data/feed.json"), bolumler = await almListe().catch(() => []);
    if (!bolumler.length) return feed;
    const haberler = feed.haberler.slice();
    bolumler.forEach(b => {
      const ogun = haberler.filter(a => a.dato === b.gun), sabah = ogun.length ? ogun.reduce((x, y) => y.eklendi < x.eklendi ? y : x).eklendi : "";
      let i = b.gun === bugunku() ? (ogun.length ? 1 : 0) : sabah ? haberler.findIndex(a => a.eklendi === sabah) + 1 : haberler.findIndex(a => a.dato < b.gun);
      if (i < 0) i = haberler.length;
      const komsu = haberler[i ? i - 1 : 0];
      haberler.splice(i, 0, { ...b, id: almId(b), almanak: true, dato: b.gun, publisert: b.gun + "T00:00:00+01:00", eklendi: komsu ? komsu.eklendi : feed.oppdatert });
    });
    return { ...feed, haberler };
  }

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
  // bosluk: kelimenin yerine boşluk konur (kartlarda Türkçeden Norveççeye sorarken)
  function highlight(sentence, form, bosluk) {
    const s = String(sentence || "");
    if (!form) return esc(s);
    const i = s.toLowerCase().indexOf(String(form).toLowerCase());
    if (i < 0) return esc(s);
    return esc(s.slice(0, i)) + (bosluk ? `<b class="bosluk" aria-label="boşluk"></b>` : "<b>" + esc(s.slice(i, i + form.length)) + "</b>") + esc(s.slice(i + form.length));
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
    },
    tekrarYaz(w, t) { // t yoksa kelime hiç sorulmamış hâline döner
      const a = this.all(), k = this.key(w), x = a.find(y => this.key(y) === k);
      if (!x) return;
      if (t) x.tekrar = t; else delete x.tekrar;
      this.save(a);
    }
  };

  // ---------- akıllı tekrar ----------
  // Listedeki kelimenin «tekrar» alanı: { gun: yeniden sorulacağı gün, ara: gün sayısı, son: son cevabın zamanı (ms), bitti: bir daha sorma }.
  // Alan yoksa kelime henüz hiç sorulmamıştır ve bugün sorulur.
  const bugunku = () => oslo(new Date()).gun;
  const gunEkle = (gun, n) => new Date(Date.parse(gun + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  const vakti = w => !w.tekrar || (!w.tekrar.bitti && w.tekrar.gun <= bugunku()); // bugün sorulacak mı
  const bugunSorulacak = () => listem.all().filter(vakti);
  const gunFarki = gun => Math.round((Date.parse(gun) - Date.parse(bugunku())) / 864e5);
  const kacGun = n => n <= 0 ? "bugün" : n === 1 ? "yarın" : `${n} gün sonra`;
  // Kolay: 3, 7, 15, 33… gün; en çok yarım yıl. Vakti gelmeden çalışılan kelimede ara uzamaz.
  const kolayAra = w => { const ara = (w.tekrar || {}).ara || 0; return ara < 3 ? 3 : vakti(w) ? Math.min(180, Math.round(ara * 2.2)) : ara; };
  const CEVAP = {
    tekrar: () => ({ ara: 0 }),
    zor: () => ({ ara: 1 }),
    kolay: w => ({ ara: kolayAra(w) }),
    bitti: w => ({ ara: (w.tekrar || {}).ara || 0, bitti: true })
  };
  function yeniTekrar(w, cevap) {
    const t = CEVAP[cevap](w);
    return { gun: gunEkle(bugunku(), t.ara), son: Date.now(), ...t };
  }
  // «Listemi taşı» satırındaki kısa biçim
  const tekrarYazi = t => t ? `${t.gun},${t.ara},${t.son}${t.bitti ? ",x" : ""}` : "";
  function tekrarOku(y) {
    const m = /^(20\d\d-\d\d-\d\d),(\d{1,3}),(\d{13})(,x)?$/.exec(y || "");
    return m ? { gun: m[1], ara: Number(m[2]), son: Number(m[3]), ...(m[4] ? { bitti: true } : {}) } : null;
  }
  function updateBadge() { // Öğren sekmesindeki sayı: bugün sorulacak kelimeler
    const n = bugunSorulacak().length;
    document.querySelectorAll(".js-listem-n").forEach(b => { b.textContent = n || ""; b.hidden = !n; });
  }
  const wordStore = {}; let wid = 0;
  function addBtn(w) {
    const id = "w" + (++wid); wordStore[id] = w;
    const on = listem.has(w);
    return `<button class="add${on ? " on" : ""}" data-add="${id}" aria-pressed="${on}" title="${on ? "Listemden çıkar" : "Listeme ekle"}">${on ? "✓" : "+"}</button>`;
  }
  // Aynı işin yazılı düğmesi (günün kelimesi bulununca)
  const addYazi = on => on ? "✓ Listende" : "+ Listeme ekle";
  function addBtnYazili(w) {
    const id = "w" + (++wid); wordStore[id] = w;
    const on = listem.has(w);
    return `<button class="btn alt add-y${on ? " on" : ""}" data-add="${id}" aria-pressed="${on}">${addYazi(on)}</button>`;
  }
  // + düğmesini listenin şimdiki hâline göre göster
  function isaretle(x) {
    const w = wordStore[x.dataset.add]; if (!w) return;
    const on = listem.has(w);
    if (x.classList.contains("add-y")) { x.classList.toggle("on", on); x.textContent = addYazi(on); x.setAttribute("aria-pressed", on); return; }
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
  // Haberin görseli: gerçek fotoğraf (bilde), yoksa galerideki çizim (galeri: data/galeri.json içindeki id).
  function gorselUrl(a) {
    if (a.bilde && a.bilde.url) return safeUrl(a.bilde.url);
    return /^[a-z0-9-]+$/.test(a.galeri || "") ? `assets/galeri/${a.galeri}.jpg` : "";
  }
  // Künyesiz görsel: küçük kartlar ve galerideki çizimler (açıklaması Hakkında sayfasında).
  function kucukGorsel(a) {
    if (a.duyuru) return `<span class="photo"><img src="assets/paylas/duyuru.jpg" alt="Dagens Gündem logosu" loading="lazy" decoding="async"></span>`;
    const url = gorselUrl(a);
    return url ? `<span class="photo" data-tema="${esc(a.tema)}"><img src="${esc(url)}" alt="" loading="lazy" decoding="async"></span>` : cizim(a.tema);
  }
  // Bütün görseller aynı oranda. link=false: kartın kendisi link olduğu için künye düz yazı olur.
  function visual(a, link) {
    if (a.bilde && a.bilde.url) {
      const lis = esc(a.bilde.lisens || "Wikimedia Commons");
      return `<span class="photo" data-tema="${esc(a.tema)}"><img src="${esc(safeUrl(a.bilde.url))}" alt="${esc(a.bilde.alt || "")}" loading="lazy" decoding="async">
        <span class="cap">Foto: ${esc(a.bilde.kreditt || "")} · ${link ? `<a href="${esc(safeUrl(a.bilde.side))}" target="_blank" rel="noopener">${lis}</a>` : lis}</span></span>`;
    }
    return kucukGorsel(a);
  }
  function wordObj(w, a, dato) {
    return { no: w.no, klasse: w.klasse, kjonn: w.kjonn, form: w.form, tr: w.tr, setning: w.setning, setning_tr: w.setning_tr, artikkel: a.id, tittel_tr: a.tittel_tr, url: a.kilde && a.kilde.url, dato };
  }
  // «Rakamlarla Norveç» ayrı bir haber türüdür: haberde "rakam" (grafikler) ya da "arac" (arama kutusu) alanı vardır.
  // Yayınlanan her biri Öğren'deki #/rakamlar klasöründe kalır; haberi çıkmayan konu orada görünmez.
  const RAKAM_TURU = { key: "rakam", tr: "🔢 Rakamlarla Norveç", no: "Norge i tall" };
  const rakamMi = a => !!(a.rakam || a.arac);
  const DUYURU = { key: "duyuru", tr: "📣 Bizden haber", no: "Fra oss" }; // sitenin kendi duyurusu (haberde "duyuru": true)
  const secOf = a => a.duyuru ? DUYURU : a.almanak ? { key: "almanak", tr: `📖 ${almYil(a)} Almanağı`, no: "Årskavalkade" } : rakamMi(a) ? RAKAM_TURU : SECTIONS.find(s => s.key === a.seksjon) || SECTIONS[0];
  // a: data/feed.json'daki haber; orada "dosya" alanı okuma süresidir (dakika).
  const dosyaKart = (a, ust = "📂 Günün dosyası") => `<a class="kose-kart sec-dosya" href="#/haber/${esc(a.id)}"><small>${esc(ust)}</small><b>${esc(a.tittel_tr)}</b><i lang="nb">${esc(a.tittel_no)}</i><span>${a.dosya} dakikalık okuma</span></a>`;
  const dosyaPill = `<span class="pill p-dosya">Günün dosyası</span>`;
  const plusPill = `<span class="pill plus">Abone haberi</span>`;

  // ---------- sayaç, tepki ve anket (Firebase Firestore, yalnızca toplam sayılar) ----------
  // Kurallar: firebase/firestore.rules. Her yazma tek bir sayacı 1 artırır; okura ait hiçbir bilgi gönderilmez.
  const FS = "https://firestore.googleapis.com/v1/projects/dagens-gundem-fk/databases/(default)/documents";
  const eskiAdres = /\.github\.io$/.test(location.hostname); // eski adres açık kalır, sayılar iki adreste ortaktır
  // Sayılmayanlar: kendini belli eden botlar, otomatik tarayıcılar ve ?deneme ile açılan sekme (index.html).
  let deneme = false; try { deneme = !!sessionStorage.getItem("dg-deneme"); } catch (e) { /* gizli sekme */ }
  const bot = navigator.webdriver || /bot|crawl|spider|slurp|headless|lighthouse|phantomjs|bingpreview|inspectiontool|googleother|facebookexternalhit/i
    .test(navigator.userAgent.replace(/cubot/ig, "")); // Cubot gerçek bir telefon markası
  const canli = !bot && !deneme && (eskiAdres || location.origin === new URL(DG_SITE).origin); // denemeler gerçek sayıları bozmasın
  async function sayilar(yol) { // { sayaç: sayı }; ulaşılamazsa null
    try {
      const r = await fetch(`${FS}/${yol}`, { cache: "no-store" });
      if (r.status === 404) return {};
      if (!r.ok) return null;
      const o = {}, f = (await r.json()).fields || {};
      Object.keys(f).forEach(k => { if (f[k].integerValue != null) o[k] = Number(f[k].integerValue); });
      return o;
    } catch (e) { return null; }
  }
  async function artir(yol, son, geri) {
    if (!canli) return true;
    const art = (k, n) => ({ fieldPath: "`" + k + "`", increment: { integerValue: String(n) } });
    const fields = { son: { stringValue: son } };
    if (geri) fields.geri = { stringValue: geri };
    try {
      const r = await fetch(FS + ":commit", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ writes: [{
        update: { name: `${FS.slice(FS.indexOf("projects/"))}/${yol}`, fields }, updateMask: { fieldPaths: Object.keys(fields) },
        updateTransforms: geri ? [art(son, 1), art(geri, -1)] : [art(son, 1)] }] }) });
      return r.ok;
    } catch (e) { return false; }
  }
  const toplam = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
  const gunOnce = n => oslo(new Date(Date.now() - n * 864e5)).gun;
  const bellek = {
    al(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } },
    yaz(k, id, v) { const o = this.al(k); o[id] = v; try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) { /* gizli sekme */ } }
  };
  // «Beni izleme» ayarı açık olan okur sayılmaz.
  const izleme = navigator.globalPrivacyControl || navigator.doNotTrack === "1";
  // Kendini gizleyen botlar sayfayı açar ama dokunmaz: ilk gerçek dokunuş, tuş ya da fare hareketine kadar sayılmaz.
  // Kaydırma (scroll) olayı kullanılmaz; onu sayfanın kendisi de tetikler.
  let insan = false;
  const bekleyen = [], ISARET = ["pointerdown", "pointermove", "touchstart", "wheel", "keydown", "click"];
  const insanOlunca = is => { if (insan) is(); else bekleyen.push(is); };
  function insanGeldi(e) {
    if (!e.isTrusted) return;
    insan = true;
    ISARET.forEach(t => removeEventListener(t, insanGeldi, true));
    bekleyen.splice(0).forEach(is => is());
  }
  ISARET.forEach(t => addEventListener(t, insanGeldi, { capture: true, passive: true }));
  let sonZiyaret = 0;
  function ziyaret() {
    if (izleme || document.hidden || Date.now() - sonZiyaret < 30 * 60e3) return;
    sonZiyaret = Date.now();
    let yer = ""; try { yer = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* bilinmiyor */ }
    artir("ziyaret/" + gunOnce(0), (yer === "Europe/Oslo" ? "NO" : yer === "Europe/Istanbul" ? "TR" : "XX") + (matchMedia("(pointer: coarse)").matches ? "-tel" : "-pc"));
  }
  const nav0 = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  if (nav0 && nav0.type === "reload") sonZiyaret = Date.now(); // yenileme yeni ziyaret değildir
  try { if (sessionStorage.getItem("dg-sayma")) { sessionStorage.removeItem("dg-sayma"); sonZiyaret = Date.now(); } } catch (e) { /* gizli sekme */ }
  setTimeout(() => insanOlunca(ziyaret), 4000);
  document.addEventListener("visibilitychange", () => setTimeout(() => { if (insan) ziyaret(); }, 1000));
  const okundu = new Set();
  function okunduSay(id) { // haberde en az 4 saniye kalan, ziyaret başına bir kez
    if (izleme || okundu.has(id)) return;
    setTimeout(() => insanOlunca(() => {
      if (okundu.has(id) || document.hidden || !location.hash.includes(id)) return;
      okundu.add(id); artir("okuma/" + gunOnce(0), id);
    }), 4000);
  }

  const TEPKI_ACIK = false; // Fikret şimdilik istemedi (2026-12-23); geri açmak için true yap
  const TEPKI = [["b", "👍", "Beğendim"], ["k", "❤️", "Sevdim"], ["s", "😮", "Şaşırdım"], ["u", "😢", "Üzüldüm"]];
  const tepkiYeri = id => !TEPKI_ACIK ? "" : `<div class="tepki" data-tepki="${esc(id)}" role="group" aria-label="Tepkin">${TEPKI.map(([k, i, ad]) => `<button data-t="${k}" aria-label="${ad}" aria-pressed="false"><span aria-hidden="true">${i}</span><b></b></button>`).join("")}</div>`;
  async function tepkiKur(id) {
    const kutu = app.querySelector(".tepki"); if (!kutu) return;
    let s = {}, mesgul = false;
    const ciz = () => kutu.querySelectorAll("button").forEach(b => {
      const on = bellek.al("dg-tepki")[id] === b.dataset.t;
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.querySelector("b").textContent = s[b.dataset.t] > 0 ? s[b.dataset.t] : "";
    });
    kutu.onclick = async e => {
      const b = e.target.closest("button"); if (!b || mesgul) return;
      const yeni = b.dataset.t, eski = bellek.al("dg-tepki")[id];
      if (yeni === eski) return;
      mesgul = true;
      if (await artir("tepki/" + id, yeni, eski)) {
        s[yeni] = (s[yeni] || 0) + 1; if (eski) s[eski] = Math.max(0, (s[eski] || 0) - 1);
        bellek.yaz("dg-tepki", id, yeni); ciz();
      } else toast("Gönderilemedi, sonra tekrar dene");
      mesgul = false;
    };
    ciz(); s = (await sayilar("tepki/" + id)) || {}; ciz();
  }

  const ENAZ = 10; // bundan az oyda yüzde gösterilmez
  const oyOf = id => bellek.al("dg-anket")[id];
  function anketSonuc(an, s, oy) {
    const n = an.secenekler.map((x, i) => s["s" + i] || 0), top = toplam(n);
    if (top < ENAZ) return `<p class="an-az">${oy != null ? `Oyun: <b>${esc(an.secenekler[oy].tr)}</b>. ` : ""}İlk oy verenlerdensin! Yüzdeler ${ENAZ} oydan sonra burada görünür.</p>`;
    return `<div class="an-son">${an.secenekler.map((x, i) => { const y = Math.round(n[i] / top * 100);
      return `<div class="an-sat${oy === i ? " benim" : ""}"><i style="width:${y}%"></i><span>${esc(x.tr)}${oy === i ? " ✓" : ""}</span><b>%${y}</b></div>`; }).join("")}</div><p class="an-top">${top} oy</p>`;
  }
  const anketKart = (gun, an, haberde) => `<section class="anket" data-anket="${esc(gun)}"><small>📊 Günün sorusu</small><h2>${esc(an.soru)}</h2><p class="no-title" lang="nb">${esc(an.soru_no)}</p>
      <div class="an-ic">${an.secenekler.map((x, i) => `<button class="opt" data-oy="${i}">${esc(x.tr)} <i lang="nb">${esc(x.no)}</i></button>`).join("")}</div>
      ${an.haber && !haberde ? `<a class="an-link" href="#/haber/${esc(an.haber)}">Haberi oku</a>` : ""}<p class="an-dun" hidden></p></section>`;
  async function anketKur() {
    const kart = app.querySelector(".anket"); if (!kart) return;
    const idx = await getIndex(), gun = kart.dataset.anket, an = idx.issues.find(i => i.dato === gun).anket;
    const ic = kart.querySelector(".an-ic");
    const kapali = gunSayisi(gunOnce(0)) - gunSayisi(gun) > 12;
    const goster = async () => { const s = await sayilar("anket/" + gun); if (s) ic.innerHTML = kapali && toplam(s) < ENAZ ? `<p class="an-az">Bu anket kapandı.</p>` : anketSonuc(an, s, oyOf(gun)); };
    ic.onclick = async e => {
      const b = e.target.closest("[data-oy]"); if (!b || oyOf(gun) != null) return;
      ic.querySelectorAll("button").forEach(x => { x.disabled = true; });
      const oy = Number(b.dataset.oy);
      if (await artir("anket/" + gun, "s" + oy)) { bellek.yaz("dg-anket", gun, oy); await goster(); }
      else { toast("Oyun gönderilemedi, sonra tekrar dene"); ic.querySelectorAll("button").forEach(x => { x.disabled = false; }); }
    };
    if (kapali || oyOf(gun) != null) goster();
    const once = !app.querySelector(".story") && idx.issues.find(i => i.dato < gun && i.anket);
    if (once) {
      const s = await sayilar("anket/" + once.dato), n = once.anket.secenekler.map((x, i) => (s || {})["s" + i] || 0), top = toplam(n);
      if (top >= ENAZ) {
        const m = Math.max(...n), d = kart.querySelector(".an-dun");
        d.innerHTML = `Önceki soru: «${esc(once.anket.soru)}» <b>%${Math.round(m / top * 100)} «${esc(once.anket.secenekler[n.indexOf(m)].tr)}» dedi.</b>`; d.hidden = false;
      }
    }
  }

  // Son n günde en çok okunan haberler: [[haber, okunma], …]
  async function enCok(n) {
    const feed = await getFeed(), gunler = await Promise.all(Array.from({ length: n }, (_, i) => sayilar("okuma/" + gunOnce(i))));
    const say = {}; gunler.forEach(g => Object.entries(g || {}).forEach(([id, k]) => { say[id] = (say[id] || 0) + k; }));
    return feed.haberler.filter(a => say[a.id]).map(a => [a, say[a.id]]).sort((x, y) => y[1] - x[1]);
  }
  const yeterli = l => l.length >= 5 && l.reduce((a, x) => a + x[1], 0) >= 30; // az veriyle sıralama yanıltır

  // ---------- Bize yaz ----------
  const POSTA = ["fikretkurtunyeri", "gmail.com"].join("@"); // toplayıcı robotlar için parçalı
  const yazUrl = `mailto:${POSTA}?subject=${encodeURIComponent("Dagens Gündem")}`;
  document.querySelectorAll("[data-yaz]").forEach(a => { a.href = yazUrl; });

  // ---------- paylaşma ----------
  // h/<id>.html sayfalarını scripts/build.py üretir: WhatsApp başlığı ve görseli oradan okur, okur ise habere yönlenir.
  const payUrl = id => new URL(`h/${id}.html`, DG_SITE).href; // hangi adresten açılırsa açılsın yeni adres paylaşılır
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

  async function metinPaylas(metin, url) { // oyun ve isim araması sonucu
    if (navigator.share) {
      try { await navigator.share({ text: metin, url }); return; }
      catch (err) { if (err.name === "AbortError") return; } // okur vazgeçti
    }
    try { await navigator.clipboard.writeText(metin + "\n" + url); toast("Sonuç kopyalandı"); }
    catch (err) { toast("Kopyalanamadı, WhatsApp düğmesini dene"); }
  }

  // ---------- derin içerik: günün dosyası, «Bu beni nasıl etkiler?», ilgili haberler ----------
  const kaynakSatiri = l => `<p class="d-kaynak">Kaynak: ${l.map(k => `<a href="${esc(safeUrl(k.url))}" target="_blank" rel="noopener">${esc(k.navn)} ↗</a>`).join(", ")}</p>`;
  const paragraf = s => String(s).split("\n").filter(x => x.trim()).map(x => `<p>${esc(x)}</p>`).join("");
  const dosyaView = d => `<section class="dosya" aria-label="Günün dosyası">${d.bolumler.map(b => `<h2>${esc(b.baslik)}</h2>${paragraf(b.metin)}`).join("")}${kaynakSatiri(d.kaynaklar)}</section>`;
  const etkiView = e => `<section class="etki"><h2>Bu beni nasıl etkiler?</h2>${e.sorular.map(x => `<h3>${esc(x.s)}</h3>${paragraf(x.c)}`).join("")}${kaynakSatiri(e.kaynaklar)}<p class="d-not">Genel bilgidir. Kendi durumun için resmi sayfaya bak.</p></section>`;
  // Haberin sonunda toplam üç kart: önce «Bununla ilgili» (elle seçilenler ve sonradan bu habere bağlanan
  // gelişmeler), kalan yere «Sıradaki haberler» (aynı yer ya da konudan, yoksa en yeniler).
  function devamView(a, haberler) {
    const digerleri = yayinSirasi(haberler.filter(x => x.id !== a.id));
    const bagli = digerleri.filter(x => (x.ilgili || []).includes(a.id) || (a.ilgili || []).includes(x.id)).slice(0, 3);
    const ortak = (x, y) => (x || []).filter(k => k !== "agder" && (y || []).includes(k)).length;
    const puan = x => 2 * ortak(a.yer, x.yer) + 2 * ortak(a.konular, x.konular) + (x.tema === a.tema ? 2 : 0) + (x.seksjon === a.seksjon ? 1 : 0);
    const siradaki = digerleri.filter(x => !bagli.includes(x)).sort((x, y) => puan(y) - puan(x)).slice(0, 3 - bagli.length);
    const kart = x => `<a class="dkart sec-${secOf(x).key}" href="#/haber/${esc(x.id)}">${kucukGorsel(x)}
      <span><span class="fmeta"><span class="bolge">${esc(secOf(x).tr)}</span>${timeTag(x.publisert)}</span><b>${esc(x.tittel_tr)}</b></span></a>`;
    return [["Bununla ilgili", bagli], ["Sıradaki haberler", siradaki]].map(([ad, l]) => l.length ? `<section class="devam"><h2>${ad}</h2>${l.map(kart).join("")}</section>` : "").join("");
  }

  function kelimeKutusu(a, dato) {
    const words = (a.ord || []).map(w => `<li>${wordFace(w)}${addBtn(wordObj(w, a, dato))}</li>`).join("");
    return words ? `<div class="words-h">Önemli kelimeler <span class="muted">· kelimeye dokun: anlamı · + listene ekle</span></div><ul class="words">${words}</ul>` : "";
  }
  const paylasKutusu = (a, ne) => `<div class="paylas"><span>Bu ${ne} arkadaşına gönder</span><a class="btn wa" href="${esc(waUrl(a))}" target="_blank" rel="noopener">WhatsApp</a><button class="btn alt" data-paylas="${esc(a.id)}" data-baslik="${esc(a.tittel_tr)}">Paylaş</button></div>`;

  // Sitenin kendi duyurusu: bölümler ve istenirse çalışan düğme ("dugme": "ekle" | "yaz")
  const duyuruDugme = {
    ekle: () => uygulamada ? "" : telefon ? `<p><button class="btn" data-ekle>Telefonuma ekle</button></p>` : `<p class="muted">Siteyi telefonunuzda açtığınızda burada «Telefonuma ekle» düğmesi çıkar.</p>`,
    yaz: () => `<p><a class="btn" href="${esc(yazUrl)}">Bize yaz</a></p>`
  };
  const duyuruView = l => `<section class="dosya">${l.map(b => `<h2>${esc(b.baslik)}</h2>${paragraf(b.metin)}${b.dugme ? duyuruDugme[b.dugme]() : ""}`).join("")}</section>`;

  // İş ilanları: haberin "ilanlar" alanı. Son günü geçen ilan soluk görünür.
  const ilanView = l => `<section class="ilanlar" aria-label="İş ilanları">${l.map(x => {
    const bitti = x.son && x.son < gunOnce(0);
    return `<a class="ilan${bitti ? " bitti" : ""}" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener"><b>${esc(x.is_tr)}</b><i lang="nb">${esc(x.is_no)}</i><span>${esc(x.isveren)} · ${esc(x.yer)}</span>${x.not ? `<span>${esc(x.not)}</span>` : ""}<small>${bitti ? "Süresi doldu" : x.son ? `Son başvuru: ${esc(trShort(x.son))}` : "Başvuru: en kısa sürede"} ↗</small></a>`;
  }).join("")}</section>`;

  // Haftanın köşe yazısı: gerçek bir yazarın görüşü, bizim özetimiz. Veri günün dosyasındaki "kose" alanında.
  const koseKart = (k, ust = "✍️ Haftanın köşe yazısı") => `<a class="kose-kart sec-kose" href="#/haber/${esc(k.id)}"><small>${esc(ust)}</small><b>${esc(k.tittel_tr)}</b><i lang="nb">${esc(k.tittel_no)}</i><span>${esc(k.yazar)} · ${esc(k.gazete)}</span></a>`;
  function koseView(k, dato) {
    return `<article class="card story kose sec-kose"><div class="card-body">
        <div class="fmeta"><span class="bolge">✍️ Köşe yazısı</span>${timeTag(k.publisert)}<span lang="nb">${esc(k.tur)}</span></div>
        <h1>${esc(k.tittel_tr)}</h1>
        <p class="no-title" lang="nb">${esc(k.tittel_no)}</p>
        <p class="kose-yazar"><b>${esc(k.yazar)}</b><span>${esc(k.yazar_kim)} · ${esc(k.kilde.navn)}</span></p>
        <p class="kose-not">Görüşler yazara aittir, sitenin görüşü değildir. Aşağıdaki metinler yazının kendisi değil, bizim özetimizdir.</p>
        ${k.tr.split(/\n+/).map(p => `<p class="tr-text">${esc(p)}</p>`).join("")}
        <blockquote class="kose-alinti"><p lang="nb">«${esc(k.alinti.no)}»</p><p>${esc(k.alinti.tr)}</p><cite>Yazıdan alıntı: ${esc(k.yazar)}, ${esc(k.kilde.navn)}</cite></blockquote>
        <div class="no-box"><span class="lbl">Lett norsk · A2–B1</span><p lang="nb">${esc(k.no)}</p></div>
        <details class="bg"><summary>Bakgrunn – arka plan ve neden önemli</summary><p>${esc(k.bakgrunn)}</p></details>
        ${kelimeKutusu(k, dato)}
        <div class="src"><a href="${esc(safeUrl(k.kilde.url))}" target="_blank" rel="noopener">Yazının aslını oku: ${esc(k.kilde.navn)} ↗</a></div>
        ${paylasKutusu(k, "yazıyı")}
      </div></article>`;
  }

  function articleView(a, dato, rk) { // rk: "rakam" alanı olan haberin rakamları (data/rakamlar)
    const sec = secOf(a);
    const nyn = a.nynorsk ? `<span class="pill nyn">nynorsk</span>` : "";
    return `<article class="card story sec-${sec.key}">
      ${visual(a, true)}
      <div class="card-body">
        <div class="fmeta"><span class="bolge">${esc(sec.tr)}</span>${timeTag(a.publisert)}<span>${esc(a.kilde.navn)}</span>${a.oppdatert ? `<span class="updated-badge">Güncellendi ${esc(a.oppdatert)}</span>` : ""}${a.dosya ? dosyaPill : ""}</div>
        <h1>${esc(a.tittel_tr)}</h1>
        <p class="no-title" lang="nb">${esc(a.tittel_no)}</p>
        ${rk ? rkAna(rk) : ""}
        ${a.tr.split(/\n+/).map(p => `<p class="tr-text">${esc(p)}</p>`).join("")}
        ${a.duyuru ? duyuruView(a.bolumler) : ""}
        ${aracView(a)}
        ${a.ilanlar ? ilanView(a.ilanlar) : ""}
        ${rk ? rk.bloklar.map(rkBlok).join("") : ""}
        ${rakamMi(a) ? `<a class="rk-kalici" href="#/rakamlar">📌 Bu haber kaybolmaz: Öğren'de, <b>Rakamlarla Norveç</b> bölümünde hep durur.</a>` : ""}
        ${a.dosya ? dosyaView(a.dosya) : ""}
        ${a.etki ? etkiView(a.etki) : ""}
        ${a.bakgrunn ? `<details class="bg"><summary>Bakgrunn – arka plan ve neden önemli</summary>${paragraf(a.bakgrunn)}</details>` : ""}
        ${a.no ? `<div class="no-box"><span class="lbl">Lett norsk · A2–B1</span><div lang="nb">${paragraf(a.dosya ? a.dosya.no : a.no)}</div></div>` : ""}
        ${kelimeKutusu(a, dato)}
        ${a.duyuru ? `<p class="src">Dagens Gündem’in kendi duyurusu.</p>` : `<div class="src"><a href="${esc(safeUrl(a.kilde.url))}" target="_blank" rel="noopener">${rk ? "Kaynak" : "Orijinal haber"}: ${esc(a.kilde.navn)} ↗</a>${a.kilde.abonnement ? plusPill : ""}${nyn}</div>`}
        ${rk ? kaynakSatiri(rk.kaynaklar) : ""}
        ${tepkiYeri(a.id)}
        ${paylasKutusu(a, "haberi")}
      </div>
    </article>`;
  }

  // Akıştaki kart: görsel + başlık. Dokununca haberin sayfası açılır.
  function feedCard(a) {
    const sec = secOf(a);
    return `<a class="fcard sec-${sec.key}" href="#/haber/${esc(a.id)}">${visual(a, false)}
      <span class="fbody"><span class="fmeta"><span class="bolge">${esc(sec.tr)}</span>${timeTag(a.publisert)}${a.abonnement ? plusPill : ""}${a.oppdatert ? `<span class="updated-badge">Güncellendi ${esc(a.oppdatert)}</span>` : ""}${a.dosya ? dosyaPill : a.etki ? `<span class="pill p-etki">Beni nasıl etkiler?</span>` : ""}</span>
      ${rkBuyuk(a)}<b>${esc(a.tittel_tr)}</b><i lang="nb">${esc(a.tittel_no)}</i></span></a>`;
  }

  // ---------- pages ----------
  const ARA = 6; // akışta kaç haberde bir ince satır gelir
  const gunSayisi = d => Math.round(parseDate(d).getTime() / 864e5);
  const inceSatir = (tur, ikon, ad, metin, yol) => `<a class="satir s-${tur}" href="#/${esc(yol)}"><span class="s-ikon" aria-hidden="true">${esc(ikon)}</span><span class="s-metin"><small>${esc(ad)}</small><b>${esc(metin)}</b></span><span class="s-ok" aria-hidden="true">›</span></a>`;
  const haberSatiri = (id, baslik, ad) => inceSatir("quiz", "📰", ad, baslik, "haber/" + id);
  // Akıştaki ince satırlar: sırayla Småprat, quiz, kelime arşivi, Listem (yalnızca kelime kaydedene).
  // Dönen işlev k. satırı verir; her turda konu, soru ve kelime değişir.
  async function satirlar() {
    const idx = await getIndex(), is = await getIssue(idx.latest);
    const arts = is.artikler || [], prat = is.prat || [], gun = gunSayisi(is.dato);
    const sorular = arts.filter(a => a.quiz).map(a => a.quiz.q);
    const kelimeler = arts.flatMap(a => a.ord || []).filter(w => w.klasse === "subst" || w.klasse === "verb");
    const n = bugunSorulacak().length;
    const turler = [];
    if (prat.length) turler.push(t => { const p = prat[t % prat.length]; return ["sohbet", p.ikon || "💬", "Småprat", p.tema_tr, "sohbet"]; });
    if (sorular.length) turler.push(t => ["quiz", "🎯", "Haftalık quiz", sorular[(gun + t) % sorular.length], "quiz"]);
    if (kelimeler.length) turler.push(t => {
      const w = kelimeler[(gun + t * 7) % kelimeler.length], yalin = w.no.replace(/\s*\(.*\)$/, "");
      const soru = `«${w.klasse === "verb" ? "å" : w.kjonn} ${yalin}» ne demek?`;
      return ["kelime", "📚", "Kelime arşivi", soru, "kelimeler/" + encodeURIComponent(yalin)];
    });
    if (n) turler.push(() => ["listem", "⭐", "Kelime listem", `Bugün ${n} kelimen var, kartlarla tekrar et`, "listem"]);
    return k => {
      if (!turler.length) return "";
      return inceSatir(...turler[k % turler.length](Math.floor(k / turler.length)));
    };
  }

  // Akış güncelleme gruplarına göre sıralı gelir; arama ve gün sayfası düz yayın saatine göre.
  const yayinSirasi = l => l.slice().sort((a, b) => new Date(b.publisert) - new Date(a.publisert));

  async function renderFeed(key, shown) {
    const feed = await getFeed();
    const list = key ? feed.haberler.filter(a => a.seksjon === key && !a.duyuru) : feed.haberler;
    let n = Math.max(SAYFA, shown || 0);
    suzgec = key;
    const chips = [{ route: "", tr: "Hepsi" }, ...SECTIONS].map(s =>
      `<a class="chip${s.route === key ? " on" : ""}${s.key ? " sec-" + s.key : ""}" href="#/${s.route}"${s.route === key ? ' aria-current="true"' : ""}>${s.tr}</a>`).join("") + `<a class="chip ara" href="#/kesfet" aria-label="Keşfet: haber ara"><span aria-hidden="true">🔍</span><span class="ara-ad">Keşfet</span></a>`;
    const satir = key ? null : await satirlar(), oyun = key ? "" : await oyunSatiri();
    const gunun = key ? null : (await getIndex()).issues[0];
    const anket = gunun && gunun.anket ? anketKart(gunun.dato, gunun.anket) : "";
    const dosya = key ? null : feed.haberler.find(a => a.dosya && a.dato === gunun.dato);
    const kose = gunun && gunun.kose ? koseKart(gunun.kose) : ""; // ilk ince satırın yerine geçer
    const tarih = key ? "" : await tbKart(); // 12. haberden sonra, oradaki ince satırın yerine
    const kartlar = (from, to) => list.slice(from, to).map((a, i) => {
      const sira = from + i + 1;
      const onceki = list[sira - 2]; // yeni güncelleme grubunun başı: ince ayraç
      return (onceki && onceki.eklendi !== a.eklendi ? `<p class="ayrac">Önceki güncelleme: <b>${esc(when(a.eklendi))}</b></p>` : "") + feedCard(a) + (sira === Math.min(3, list.length) ? anket + oyun : "") + (!key && sira === Math.min(4, list.length) ? ekleKarti() : "") + (dosya && sira === Math.min(9, list.length) ? dosyaKart(dosya) : "") + (kose && sira === Math.min(ARA, list.length) ? kose : tarih && sira === 2 * ARA ? tarih : satir && sira % ARA === 0 && sira < list.length ? satir(sira / ARA - (kose ? 2 : 1) - (tarih && sira > 2 * ARA ? 1 : 0)) : "");
    }).join("");
    app.innerHTML = `<h1 class="sr">${key ? SECTIONS.find(s => s.key === key).tr + " haberleri" : "Haberler"}</h1>
      <p class="guncel">Son güncelleme: <b>${esc(when(feed.oppdatert))}</b></p>
      <nav class="chips" aria-label="Bölgeye göre süz">${chips}</nav>
      ${list.length ? `<div class="feed">${kartlar(0, n)}</div>` : `<p class="muted">Bu bölgede henüz haber yok.</p>`}
      <div class="cta center"><button class="btn alt" id="more">Daha eski haberler</button></div>`;
    const grid = app.querySelector(".feed"), more = app.querySelector("#more");
    app.dataset.shown = n;
    more.hidden = n >= list.length;
    if (anket) anketKur();
    if (!key && parseDate(gunOnce(0)).getDay() === 0) enCok(7).then(l => { // pazar günü: haftanın en çok okunanı
      const yer = yeterli(l) && grid && grid.isConnected && grid.querySelector(".satir:not(.s-oyun)");
      if (yer) yer.outerHTML = `<a class="satir s-quiz" href="#/haber/${esc(l[0][0].id)}"><span class="s-ikon" aria-hidden="true">🔥</span><span class="s-metin"><small>Bu hafta en çok okunan</small><b>${esc(l[0][0].tittel_tr)}</b></span><span class="s-ok" aria-hidden="true">›</span></a>`;
    });
    more.onclick = () => {
      grid.insertAdjacentHTML("beforeend", kartlar(n, n + SAYFA));
      n += SAYFA; app.dataset.shown = n; more.hidden = n >= list.length;
    };
  }

  const kesfetten = () => parca((history.state || {}).nereden)[0] === "kesfet";
  const quizden = () => parca((history.state || {}).nereden)[0] === "quiz";
  const sorudan = () => parca((history.state || {}).nereden)[0] === "gunun-sorulari";
  const oyundan = () => parca((history.state || {}).nereden)[0] === "gunun-kelimesi";
  const ogrenden = () => sekmeOf((history.state || {}).nereden) === "ogren";
  const geriBar = a => `<div class="geribar"><a class="geri" data-geri href="#/">← ${kesfetten() ? "Keşfet'e" : parca((history.state || {}).nereden)[0] === "koseler" ? "Köşe yazılarına" : parca((history.state || {}).nereden)[0] === "rakamlar" ? "Rakamlara" : parca((history.state || {}).nereden)[0] === "dosyalar" ? "Dosyalara" : parca((history.state || {}).nereden)[0] === "almanak" ? "Almanağa" : quizden() ? "Quize" : sorudan() ? "Sorulara" : oyundan() ? "Günün kelimesine" : ogrenden() ? "Öğren'e" : "Haberlere"} dön</a>${a ? `<button class="payb" data-paylas="${esc(a.id)}" data-baslik="${esc(a.tittel_tr)}">Paylaş</button>` : ""}</div>`;
  async function renderArticle(id) {
    if (/-almanak$/.test(id)) return renderAlmanakBolum(String(id).slice(0, 10));
    const dato = String(id).slice(0, 10); // haber id'si her zaman günün tarihiyle başlar
    const is = /^\d{4}-\d\d-\d\d$/.test(dato) ? await getIssue(dato) : {};
    const kose = is.kose && is.kose.id === id ? is.kose : null; // köşe yazısı da haber gibi açılır, paylaşılır, sayılır
    const a = kose || (is.artikler || []).find(x => x.id === id);
    const rk = a && a.rakam ? await getJSON(`data/rakamlar/${a.rakam}.json`) : null;
    app.innerHTML = geriBar(a) + (kose ? koseView(kose, dato) : a ? articleView(a, dato, rk) : `<p>Bu haber bulunamadı.</p>`);
    app.querySelector("[data-geri]").setAttribute("href", "#/" + suzgec);
    if (!a) return;
    const gunler = (await getIndex()).issues, g = gunler.find(i => i.anket && i.anket.haber === id);
    const eskiler = kose ? gunler.filter(i => i.kose && i.dato < dato).slice(0, 7) : [];
    if (eskiler.length) app.insertAdjacentHTML("beforeend", `<section class="kose-eski"><h2>Önceki köşe yazıları</h2><ul>${eskiler.map(i => `<li><a href="#/haber/${esc(i.kose.id)}">${esc(i.kose.tittel_tr)}</a> <span class="muted">${esc(i.kose.yazar)}, ${esc(trShort(i.dato))}</span></li>`).join("")}</ul></section>`);
    if (g) app.insertAdjacentHTML("beforeend", anketKart(g.dato, g.anket, true));
    app.insertAdjacentHTML("beforeend", devamView(a, (await getFeed()).haberler));
    anketKur(); tepkiKur(id); okunduSay(id);
    app.querySelectorAll("[data-cizgi]").forEach(s => rkCizgiKur(s, rk.bloklar[s.dataset.cizgi]));
    await aracKur(a);
  }

  async function renderDay(d) {
    const feed = await getFeed(), is = await getIssue(d);
    const list = yayinSirasi(feed.haberler.filter(a => a.dato === d));
    app.innerHTML = `<a class="backlink" href="#/kesfet">← Keşfet</a><div class="sechead"><h1>${esc(trDate(d))}</h1><p class="muted">${esc(is.leder_tr || "")}</p></div>
      <div class="feed">${list.map(feedCard).join("")}${is.kose ? koseKart({ ...is.kose, gazete: is.kose.kilde.navn }, "✍️ O günün köşe yazısı") : ""}</div>
      ${is.prat && is.prat.length ? `<div class="cta"><a class="btn alt" href="#/sohbet/${esc(d)}">💬 O günün Småprat konuları</a></div>` : ""}`;
  }

  // ---------- Småprat: günün konuları, her zaman işe yarayanlar, önceki günler ----------
  const pratAd = p => `<span class="prat-ikon" aria-hidden="true">${esc(p.ikon || "💬")}</span>`;
  const pratIc = p => `<p>${esc(p.forklaring)}</p>
        <ul class="phrases">${(p.setninger || []).map(s => `<li><span class="pno" lang="nb">${esc(s.no)}</span><span class="ptr">${esc(s.tr)}</span></li>`).join("")}</ul>${p.kilde ? `<div class="src"><a href="${esc(safeUrl(p.kilde.url))}" target="_blank" rel="noopener">Haber: ${esc(p.kilde.navn)} ↗</a></div>` : ""}`;
  // Yalnızca başlık görünür, dokununca hazır cümleler açılır
  const pratSatir = p => `<details class="prat-sat"><summary>${pratAd(p)}<span class="pb"><b>${esc(p.tema_tr)}</b><i lang="nb">${esc(p.tema_no)}</i></span></summary><div class="prat-ic">${pratIc(p)}</div></details>`;
  const PRAT_GUN = 7; // önceki günlerden bir seferde gösterilen
  // Günlerin konuları aylık dosyalarda (build üretir); yalnızca gereken ay iner
  async function pratGunleri(gunler) {
    const aylar = [...new Set(gunler.map(g => g.slice(0, 7)))];
    const hepsi = Object.assign({}, ...await Promise.all(aylar.map(ay => getJSON(`data/prat/${ay}.json`))));
    return gunler.filter(g => hepsi[g]).map(g => `<section class="prat-gun"><h3>${esc(trDate(g))}</h3>${hepsi[g].map(pratSatir).join("")}</section>`).join("");
  }

  // Üç ayrı görünüm, üstteki düğmelerle seçilir; #/sohbet/<gün> tek bir eski günü açar
  const PRAT_SAYFA = [["", "Bugün"], ["onceki", "Önceki günler"], ["her-zaman", "Her zaman"]];
  async function renderSohbet(arg) {
    const idx = await getIndex();
    const eski = arg && arg !== idx.latest && idx.issues.some(i => i.dato === arg);
    const sayfa = PRAT_SAYFA.some(([yol]) => yol === arg) ? arg : "";
    const git = `<nav class="prat-git sec-prat" data-gun="${esc(idx.latest)}" aria-label="Småprat bölümleri">${PRAT_SAYFA.map(([yol, ad]) => {
      const on = !eski && yol === sayfa;
      return `<a class="chip${on ? " on" : ""}" href="#/sohbet${yol && "/" + yol}"${on ? ' aria-current="true"' : ""}>${ad}</a>`; }).join("")}</nav>`;
    const bas = (ust, baslik, alt) => `${git}<div class="sechead sec-prat">${ust ? `<div class="issue-date">${esc(ust)}</div>` : ""}<h1>${baslik}</h1><p class="muted">${alt}</p></div>`;

    if (sayfa === "her-zaman") {
      const konular = await getJSON("data/prat-her-zaman.json");
      app.innerHTML = bas("", "💡 Her zaman işe yarar", "Hiç eskimeyen konular. Birine dokun, hazır cümleler açılsın.") + konular.map(pratSatir).join("");
      return;
    }
    if (sayfa === "onceki") {
      const gunler = idx.issues.map(i => i.dato).filter(g => g < idx.latest);
      app.innerHTML = bas("", "📅 Önceki günler", "Eski günlerin konuları. Birine dokun, hazır cümleler açılsın.") + `<div class="prat-gunler">${await pratGunleri(gunler.slice(0, PRAT_GUN)) || `<p class="muted">Henüz eski konu yok.</p>`}</div>
        <div class="cta center"><button class="btn alt" id="more"${gunler.length > PRAT_GUN ? "" : " hidden"}>Daha fazla göster</button></div>`;
      const more = app.querySelector("#more"), liste = app.querySelector(".prat-gunler");
      let n = PRAT_GUN;
      more.onclick = async () => {
        more.disabled = true;
        try {
          liste.insertAdjacentHTML("beforeend", await pratGunleri(gunler.slice(n, n + PRAT_GUN)));
          n += PRAT_GUN; more.hidden = n >= gunler.length;
        } catch (e) { toast("Yüklenemedi, biraz sonra yeniden dene"); }
        more.disabled = false;
      };
      return;
    }
    const is = await getIssue(eski ? arg : idx.latest);
    const cards = (is.prat || []).map(p => `<article class="prat-card"><div class="prat-head">${pratAd(p)}<div>
        <h2>${esc(p.tema_tr)}</h2><p class="no-title" lang="nb">${esc(p.tema_no)}</p></div></div>${pratIc(p)}</article>`).join("");
    app.innerHTML = bas(trDate(is.dato), `💬 ${eski ? "O gün Norveçlilerle bunlar konuşuldu" : "Bugün Norveçlilerle bunu konuşabilirsin"}`, "Kahve molasında, markette ya da aile sofrasında açabileceğin konular ve hazır cümleler.")
      + (cards || `<p class="muted">Bugün için Småprat konusu yok.</p>`);
  }

  // ---------- Tarihte bugün ----------
  // Olaylar data/tarihte/YYYY-MM.json içinde güne bağlıdır ve önceden yazılır; yeni gün gece yarısı kendiliğinden açılır.
  const TB_YER = { norge: "Norveç", dunya: "Dünya" }, TB_GUN = 7; // bir seferde gösterilen eski gün
  const tbGunleri = async () => ((await getIndex()).tarihte || []).filter(g => g <= bugunku()); // yeniden eskiye, yarınınki görünmez
  const tbYil = o => (/^MÖ/.test(o.yil) ? -1 : 1) * Number((String(o.yil).match(/\d+/) || [0])[0]); // «900'ler» → 900
  const tbOlaylar = async gun => ((await getJSON(`data/tarihte/${gun.slice(0, 7)}.json`))[gun] || []).slice().sort((a, b) => tbYil(a) - tbYil(b)); // eskiden yeniye
  const tbYer = o => `<span class="tb-yer tb-${esc(o.yer)}">${esc(TB_YER[o.yer])}</span>`;
  const tbIc = o => `<p>${esc(o.tr)}</p>
        <div class="no-box"><span class="lbl">Lett norsk · A2–B1</span><p lang="nb">${esc(o.no)}</p></div>
        <div class="src"><a href="${esc(safeUrl(o.kilde.url))}" target="_blank" rel="noopener">Kaynak: ${esc(o.kilde.navn)} ↗</a></div>`;
  const tbSatir = o => `<details class="prat-sat"><summary><span class="tb-yil">${esc(o.yil)}</span><span class="pb">${tbYer(o)}<b>${esc(o.tittel_tr)}</b><i lang="nb">${esc(o.tittel_no)}</i></span></summary><div class="prat-ic">${tbIc(o)}</div></details>`;
  // Akışta ve Öğren'de aynı kart; o gün yazılmamışsa hiç çıkmaz
  async function tbKart() {
    try {
      const gun = bugunku(), l = (await tbGunleri())[0] === gun ? await tbOlaylar(gun) : [];
      return l.length ? `<a class="kose-kart sec-tarih" href="#/tarihte-bugun"><small>📜 Tarihte bugün · ${esc(trShort(gun))}</small><b>${esc(l[0].yil)}: ${esc(l[0].tittel_tr)}</b><i lang="nb">${esc(l[0].tittel_no)}</i><span>${l.length} olay: Norveç'ten ve dünyadan</span></a>` : "";
    } catch (e) { return ""; }
  }
  async function renderTarihte() {
    const gunler = await tbGunleri(), gun = gunler[0];
    if (!gun) { app.innerHTML = back + `<h1>📜 Tarihte bugün</h1><p class="muted">Henüz bir şey yok. Biraz sonra yeniden bak.</p>`; return; }
    const eski = gunler.slice(1), olaylar = await tbOlaylar(gun);
    const eskiHtml = async l => (await Promise.all(l.map(async g => `<section class="prat-gun"><h3>${esc(trDate(g))}</h3>${(await tbOlaylar(g)).map(tbSatir).join("")}</section>`))).join("");
    app.innerHTML = `<div class="tb" data-tb="${esc(bugunku())}">${back}<div class="sechead"><div class="issue-date">${esc(trShort(gun))}</div><h1>📜 ${gun === bugunku() ? "Tarihte bugün" : "Tarihte o gün"}</h1><p class="muted">Bu tarihte Norveç'te ve dünyada neler oldu?</p></div>
      <div class="tb-liste">${olaylar.map(o => `<article class="tb-olay"><div class="tb-bas"><span class="tb-yil">${esc(o.yil)}</span>${tbYer(o)}<span class="tb-ikon" aria-hidden="true">${esc(o.ikon)}</span></div>
        <h2>${esc(o.tittel_tr)}</h2><p class="no-title" lang="nb">${esc(o.tittel_no)}</p>${tbIc(o)}</article>`).join("")}</div>
      ${eski.length ? `<h2 class="tb-eski">Önceki günler</h2><p class="muted">Bir olaya dokun, ayrıntısı açılsın.</p><div class="tb-gunler">${await eskiHtml(eski.slice(0, TB_GUN))}</div>
      <div class="cta center"><button class="btn alt" id="more"${eski.length > TB_GUN ? "" : " hidden"}>Daha fazla göster</button></div>` : ""}</div>`;
    const more = app.querySelector("#more");
    let n = TB_GUN;
    if (more) more.onclick = async () => {
      more.disabled = true;
      try {
        app.querySelector(".tb-gunler").insertAdjacentHTML("beforeend", await eskiHtml(eski.slice(n, n + TB_GUN)));
        n += TB_GUN; more.hidden = n >= eski.length;
      } catch (e) { toast("Yüklenemedi, biraz sonra yeniden dene"); }
      more.disabled = false;
    };
  }

  // ---------- Yıl almanağı ----------
  // Bölümler data/almanak/<gün>.json; önceden yazılır, günü gelince gece yarısı kendiliğinden görünür. Olaylar tarih sırasında kartlardır, dokununca ayrıntı açılır. Son bölümde kısa liste, yılın kelimesi, veda ve test de var. Zaman çizelgesi yok (Fikret kaldırttı).
  const ALM_GUN = 3; // son bölümden sonra büyük kart Öğren'de kaç gün daha durur
  const almListe = async () => ((await getIndex()).almanak || []).filter(b => b.gun <= bugunku()); // eskiden yeniye
  const almId = b => b.gun + "-almanak"; // haber gibi: #/haber/<gün>-almanak, h/<gün>-almanak.html
  const almYil = b => esc(b.gun.slice(0, 4));
  const almOdak = o => Number.isFinite(o.odak) || Number.isFinite(o.odakx) ? ` style="--odak:${o.odak ?? 50}%;--odakx:${o.odakx ?? 50}%"` : ""; // dikey fotoğrafta görünecek yer (yukarıdan ve soldan yüzde)
  const almFoto = (o, link) => `<div class="alm-foto"${almOdak(o)}>${visual(o, link)}</div>`;
  const almKart = (b, buyuk) => `<a class="alm-kart${buyuk ? " buyuk" : ""}" href="#/haber/${esc(almId(b))}">${almFoto(b)}<span class="alm-yazi"><small>${esc(b.ikon)} ${almYil(b)} Almanağı · ${b.sira}. bölüm</small><b>${esc(b.tittel_tr)}</b><i lang="nb">${esc(b.tittel_no)}</i></span></a>`;
  async function almOgren() { // Öğren sayfasında yalnızca en yeni bölüm, yılbaşından birkaç gün sonrasına kadar
    try {
      const b = (await almListe()).pop();
      return b && Math.round((parseDate(bugunku()) - parseDate(b.gun)) / 864e5) <= ALM_GUN ? almKart(b, true) : "";
    } catch (e) { return ""; }
  }
  const almNo = t => `<div class="no-box"><span class="lbl">Lett norsk · A2–B1</span><p lang="nb">${esc(t)}</p></div>`;
  const almOlay = o => `<li class="alm-olay"><details><summary>${almFoto(o)}<span class="alm-bas"><span class="alm-tarih">${esc(o.tarih)}</span><b>${esc(o.tittel_tr)}</b><i lang="nb">${esc(o.tittel_no)}</i></span></summary><div class="alm-ic">
        ${paragraf(o.tr)}
        ${almNo(o.no)}
        <div class="src"><a href="${esc(safeUrl(o.kilde.url))}" target="_blank" rel="noopener">Kaynak: ${esc(o.kilde.navn)} ↗</a>${o.haber ? `<a href="#/haber/${esc(o.haber)}">Sitemizdeki haber ›</a>` : ""}<a href="${esc(safeUrl(o.bilde.side))}" target="_blank" rel="noopener">Fotoğraf: ${esc(o.bilde.lisens)} ↗</a></div></div></details></li>`;
  // Telefonda olaylar sağdan sola kaydırılan kartlardır, ayrıntıları açık gelir; geniş ekranda alt alta ve dokununca açılır.
  function almKaydir(ol) {
    if (!matchMedia("(max-width:759px)").matches) return;
    const l = [...ol.children], sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
    l.forEach(x => {
      x.querySelector("details").open = true;
      x.querySelector("summary").onclick = e => e.preventDefault(); // kartın yazısı kapanmasın
      x.querySelector("summary").tabIndex = -1;
    });
    ol.classList.add("kaydir"); ol.tabIndex = 0; ol.setAttribute("aria-label", "Olaylar, yana kaydır");
    ol.insertAdjacentHTML("beforebegin", `<div class="alm-sira"><p role="status"></p><button aria-label="Önceki olay">‹</button><button aria-label="Sonraki olay">›</button></div>`);
    const ust = ol.previousElementSibling, [geri, ileri] = ust.querySelectorAll("button");
    let i = -1, kare = 0, durdu = 0, son = 0;
    // Uzun bir kartın altından yana geçen okur, yeni kartı başından görsün
    const basaAl = () => {
      const y = ust.getBoundingClientRect().top - 64;
      if (son !== i && y < 0) kaydiran.scrollTo({ top: sayfaY() + y, behavior: sakin ? "instant" : "smooth" });
      son = i;
    };
    const ciz = () => {
      kare = 0;
      const orta = ol.scrollLeft + ol.clientWidth / 2, k = l.reduce((a, x, n) => Math.abs(x.offsetLeft + x.offsetWidth / 2 - orta) < Math.abs(l[a].offsetLeft + l[a].offsetWidth / 2 - orta) ? n : a, 0);
      if (k === i) return;
      i = k; ust.querySelector("p").innerHTML = `<b>${i + 1}</b> / ${l.length}`;
      geri.disabled = !i; ileri.disabled = i === l.length - 1;
    };
    const git = n => ol.scrollTo({ left: l[n].offsetLeft - (ol.clientWidth - l[n].offsetWidth) / 2, behavior: sakin ? "instant" : "smooth" });
    geri.onclick = () => git(Math.max(0, i - 1)); ileri.onclick = () => git(Math.min(l.length - 1, i + 1));
    ol.addEventListener("scroll", () => { kare = kare || requestAnimationFrame(ciz); clearTimeout(durdu); durdu = setTimeout(basaAl, 140); }, { passive: true });
    ciz();
  }
  const almKelime = k => `<section class="alm-bolum" id="alm-kelime"><h2>💬 Yılın kelimesi</h2><article class="alm-olay alm-soz-kart">${almFoto(k, true)}<div class="alm-ic"><p class="alm-soz" lang="nb">${esc(k.kelime)}</p>${paragraf(k.tr)}${almNo(k.no)}
        <h3>Listedeki öteki kelimeler</h3><ul class="alm-kelimeler">${k.liste.map(x => `<li><b lang="nb">${esc(x.no)}</b> ${esc(x.tr)}</li>`).join("")}</ul>
        <div class="src"><a href="${esc(safeUrl(k.kilde.url))}" target="_blank" rel="noopener">Kaynak: ${esc(k.kilde.navn)} ↗</a></div></div></article></section>`;
  const almVeda = l => `<section class="alm-bolum" id="alm-veda"><h2>🕯️ Veda ettiklerimiz</h2><ul class="alm-veda">${l.map(v => `<li>${almFoto(v, true)}<div><b>${esc(v.ad)}</b><small>${esc(v.tarih)} · ${esc(v.yas)} yaşında</small><p>${esc(v.kim)}</p></div></li>`).join("")}</ul></section>`;
  function almTestKur(kutu, sorular, pay) {
    let i = 0, dogru = 0;
    const gor = () => { if (kutu.getBoundingClientRect().top < 70) kutu.parentElement.scrollIntoView(); }; // yeni soru ve sonuç üst şeridin altında kalmasın
    const ciz = () => {
      if (i >= sorular.length) {
        const o = dogru / sorular.length;
        kutu.innerHTML = `<div class="score" tabindex="-1">${dogru} / ${sorular.length}</div><p class="center">${o === 1 ? "Hepsi doğru. Bu yılı senden iyi hatırlayan yok!" : o >= .6 ? "Çok iyi, yılı yakından izlemişsin." : "Olsun, artık hepsini biliyorsun."}</p><div class="cta center"><button class="btn" data-tekrar>Yeniden çöz</button><button class="btn alt" data-paylas="${esc(pay.id)}" data-baslik="${esc(pay.tittel_tr)}">Arkadaşına gönder</button></div>`;
        kutu.querySelector("[data-tekrar]").onclick = () => { i = dogru = 0; ciz(); };
        kutu.querySelector(".score").focus({ preventScroll: true });
        gor();
        return;
      }
      const s = sorular[i];
      kutu.innerHTML = `<p class="muted">Soru ${i + 1} / ${sorular.length}</p><h3 class="q" tabindex="-1">${esc(s.q)}</h3><div class="opts">${s.svar.map((x, k) => `<button class="opt" data-k="${k}">${esc(x)}</button>`).join("")}</div><div class="alm-cevap" aria-live="polite"></div>`;
      if (i) { kutu.querySelector(".q").focus({ preventScroll: true }); gor(); }
      const dugmeler = [...kutu.querySelectorAll(".opt")];
      dugmeler.forEach((d, k) => d.onclick = () => {
        dugmeler.forEach(x => x.disabled = true);
        dugmeler[s.riktig].classList.add("right");
        if (k === s.riktig) dogru++; else d.classList.add("wrong");
        kutu.querySelector(".alm-cevap").innerHTML = `<p><b>${k === s.riktig ? "Doğru!" : "Bu kez olmadı."}</b> ${esc(s.aciklama)}</p><button class="btn">${i + 1 < sorular.length ? "Sonraki soru" : "Sonucu gör"}</button>`;
        kutu.querySelector(".alm-cevap .btn").onclick = () => { i++; ciz(); };
      });
    };
    ciz();
  }
  async function renderAlmanakBolum(gun) {
    const liste = await almListe(), b = liste.find(x => x.gun === gun);
    if (!b) { app.innerHTML = back + `<p>Bu bölüm henüz yayında değil. <a href="#/almanak">Almanağın bölümleri</a></p>`; return; }
    const d = await getJSON(`data/almanak/${gun}.json`), pay = { id: almId(b), tittel_tr: `${gun.slice(0, 4)} Almanağı: ${d.tittel_tr}` }, diger = liste.filter(x => x !== b);
    const son = !!d.kisa, olaylar = d.olaylar.slice().sort((a, b) => a.ne_zaman.localeCompare(b.ne_zaman)); // son: dünya olayları, kısa liste, kelime, veda, test
    const kartlar = `<ol class="alm-liste">${olaylar.map(almOlay).join("")}</ol>`;
    const git = [["alm-dunya", "🌍 Dünya", son], ["alm-kelime", "💬 Yılın kelimesi", d.kelime], ["alm-veda", "🕯️ Veda", d.veda], ["alm-test", "🧠 Test", d.test]].filter(x => x[2]);
    app.innerHTML = `${geriBar(pay)}<div class="alm sec-almanak">
      <header class="alm-kapak">${almFoto(d, true)}<div class="alm-ic"><small>${esc(d.ikon)} ${almYil(d)} Almanağı · ${d.sira}. bölüm</small><h1>${esc(d.tittel_tr)}</h1><p class="no-title" lang="nb">${esc(d.tittel_no)}</p>${paragraf(d.giris)}</div></header>
      ${git.length ? `<nav class="alm-git" aria-label="Bu sayfada">${git.map(x => `<button class="chip" data-git="${x[0]}">${x[1]}</button>`).join("")}</nav>` : ""}
      ${son ? `<section class="alm-bolum" id="alm-dunya"><h2>🌍 Dünyada ${almYil(d)}</h2>${kartlar}
        <details class="alm-kisa"><summary>Yılın öteki olayları, kısa kısa</summary><ul>${d.kisa.map(k => `<li><b>${esc(k.tarih)}</b> ${esc(k.kisa)}</li>`).join("")}</ul></details></section>` : kartlar}
      ${d.not ? `<p class="d-not">${esc(d.not)}</p>` : ""}
      ${d.kelime ? almKelime(d.kelime) : ""}${d.veda ? almVeda(d.veda) : ""}
      ${d.test ? `<section class="alm-bolum" id="alm-test"><h2>🧠 ${almYil(d)}’yı ne kadar hatırlıyorsun?</h2><div class="quiz-box"></div></section>` : ""}
      ${d.kaynaklar ? kaynakSatiri(d.kaynaklar) : ""}
      ${paylasKutusu(pay, "bölümü")}
      ${diger.length ? `<section class="alm-bolum"><h2>Öteki bölümler</h2><div class="alm-kartlar">${diger.map(x => almKart(x)).join("")}</div></section>` : ""}</div>`;
    app.querySelector("[data-geri]").setAttribute("href", "#/" + suzgec);
    app.insertAdjacentHTML("beforeend", devamView({ ...b, id: pay.id }, (await getFeed()).haberler.filter(a => !a.almanak)));
    okunduSay(pay.id);
    app.querySelectorAll("[data-git]").forEach(x => x.onclick = () => document.getElementById(x.dataset.git).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
    almKaydir(app.querySelector(".alm-liste"));
    if (d.test) almTestKur(app.querySelector("#alm-test .quiz-box"), d.test, pay);
  }
  async function renderAlmanak() {
    const l = (await almListe()).reverse();
    app.innerHTML = `<div class="alm">${back}<div class="sechead"><h1>📖 ${l.length ? almYil(l[0]) + " " : ""}Almanağı</h1><p class="muted">Geride kalan yıl: fotoğraflarla, Türkçe ve basit Norveççe.</p></div>
      ${l.length ? `<div class="alm-kartlar">${l.map((b, i) => almKart(b, !i)).join("")}</div>` : `<p>İlk bölüm çok yakında.</p>`}</div>`;
  }

  // ---------- Rakamlarla Norveç: grafikli haberler ve klasörü ----------
  // Büyük sayı, grafikler ve tablolar data/rakamlar/<konu>.json içinde; haberin kendisi günün dosyasında ("rakam": "<konu>").
  const sayi = n => { const [t, k] = String(Math.round(n * 10) / 10).split("."); return t.replace(/\B(?=(\d{3})+$)/g, ".") + (k ? "," + k : ""); }; // 12370 → 12.370, 3.5 → 3,5
  // a: data/feed.json'daki haber; orada "rakam" alanı { sayi, birim } olur
  const rkBuyuk = a => a.rakam ? `<strong class="rk-buyuk">${esc(sayi(a.rakam.sayi))} <em>${esc(a.rakam.birim)}</em></strong>` : "";
  const rkAna = d => `<div class="rk-ana"><strong>${sayi(d.sayi)} <em>${esc(d.birim)}</em></strong><span>${esc(d.sayi_tr)}</span><i lang="nb">${esc(d.sayi_no)}</i></div>`;
  const rkListe = async () => (await getFeed()).haberler.filter(rakamMi); // yeniden eskiye
  const rkKart = (a, ust = RAKAM_TURU.tr) => `<a class="kose-kart sec-rakam" href="#/haber/${esc(a.id)}"><small>${esc(ust)}</small>${rkBuyuk(a)}<b>${esc(a.tittel_tr)}</b><i lang="nb">${esc(a.tittel_no)}</i><span>${[a.rakam && "Grafikler ve tablolar", a.arac && "Kendin ara"].filter(Boolean).join(" · ")} ›</span></a>`;
  const rkBas = b => `<h2>${esc(b.baslik)}</h2>${b.alt ? `<p class="rk-alt">${esc(b.alt)}</p>` : ""}`;
  const rkNot = b => b.not ? `<p class="rk-not">${esc(b.not)}</p>` : "";
  const hucre = x => esc(typeof x === "number" ? sayi(x) : x);
  const rkTablo = (bas, satirlar) => `<div class="rk-tablo" tabindex="0" role="region" aria-label="Tablo"><table><thead><tr>${bas.map(x => `<th scope="col">${esc(x)}</th>`).join("")}</tr></thead><tbody>${satirlar.map(s => `<tr>${s.map((x, i) => i ? `<td>${hucre(x)}</td>` : `<th scope="row">${hucre(x)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  function rkCubuk(veri) { // yatay çubuklar; her değerin rakamı yazılı
    const enb = Math.max(...veri.map(v => v.deger));
    return `<ul class="rk-cubuk">${veri.map(v => `<li${v.vurgu ? ' class="on"' : ""}><span class="rk-ad">${esc(v.ad)}${v.ek ? `<small>${esc(v.ek)}</small>` : ""}</span><span class="rk-yol"><i style="width:${(v.deger / enb * 100).toFixed(1)}%"></i><b>${sayi(v.deger)}</b></span></li>`).join("")}</ul>`;
  }
  const RK_W = 340, RK_H = 210, RK_SOL = 46, RK_SAG = 46, RK_UST = 14, RK_ALT = 26;
  function rkCizgi(b, no) { // en çok iki çizgi; dokunulan yılın rakamları altta yazar
    const hepsi = b.seriler.flatMap(s => s.deger), enk = Math.min(...hepsi), enb = Math.max(...hepsi);
    const ham = (enb - enk) / 3 || 1, us = 10 ** Math.floor(Math.log10(ham)), adim = [1, 2, 5, 10].find(k => k * us >= ham) * us;
    const alt = Math.floor(enk / adim) * adim, ust = Math.ceil(enb / adim) * adim, n = b.x.length;
    const x = i => RK_SOL + i / (n - 1) * (RK_W - RK_SOL - RK_SAG), y = v => RK_UST + (ust - v) / (ust - alt) * (RK_H - RK_UST - RK_ALT);
    const cizgiler = Array.from({ length: Math.round((ust - alt) / adim) + 1 }, (_, i) => alt + i * adim);
    const atla = Math.ceil(n / 7);
    return `<p class="rk-renk">${b.seriler.map((s, i) => `<span><i class="r${i}"></i>${esc(s.ad)}</span>`).join("")}</p>
      <svg class="rk-svg" data-cizgi="${no}" viewBox="0 0 ${RK_W} ${RK_H}" tabindex="0" role="img" aria-label="${esc(b.baslik + ". Rakamlar grafiğin altındaki tabloda.")}">
        ${cizgiler.map(v => `<line class="rk-izgara" x1="${RK_SOL}" x2="${RK_W - RK_SAG}" y1="${y(v)}" y2="${y(v)}"/><text x="${RK_SOL - 7}" y="${y(v) + 4}" text-anchor="end">${sayi(v)}</text>`).join("")}
        ${b.x.map((t, i) => (n - 1 - i) % atla ? "" : `<text x="${x(i)}" y="${RK_H - 6}" text-anchor="middle">${esc(t)}</text>`).join("")}
        <line class="rk-imlec" x1="0" x2="0" y1="${RK_UST}" y2="${RK_H - RK_ALT}"/>
        ${b.seriler.map((s, k) => `<polyline class="r${k}" points="${s.deger.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}"/><circle class="r${k}" r="4.5" cx="${x(n - 1)}" cy="${y(s.deger[n - 1])}"/><text class="rk-son" x="${RK_W - RK_SAG + 8}" y="${y(s.deger[n - 1]) + 4}">${sayi(s.deger[n - 1])}</text>`).join("")}
      </svg>
      <p class="rk-oku" aria-live="polite"></p>
      <details class="rk-ac"><summary>Rakamları tablo olarak göster</summary>${rkTablo(["Yıl", ...b.seriler.map(s => s.ad)], b.x.map((t, i) => [t, ...b.seriler.map(s => s.deger[i])]))}</details>`;
  }
  function rkCizgiKur(svg, b) {
    const n = b.x.length, oku = svg.nextElementSibling, imlec = svg.querySelector(".rk-imlec"), nokta = svg.querySelectorAll("circle");
    const cizgi = [...svg.querySelectorAll("polyline")].map(p => p.getAttribute("points").split(" ").map(s => s.split(",")));
    let i = n - 1;
    const goster = yeni => {
      i = Math.max(0, Math.min(n - 1, yeni));
      nokta.forEach((c, k) => { c.setAttribute("cx", cizgi[k][i][0]); c.setAttribute("cy", cizgi[k][i][1]); });
      imlec.setAttribute("x1", cizgi[0][i][0]); imlec.setAttribute("x2", cizgi[0][i][0]);
      oku.innerHTML = `<b>${esc(b.x[i])}</b>${b.seriler.map(s => `<span>${esc(s.ad)}: <b>${sayi(s.deger[i])}</b></span>`).join("")}`;
    };
    const yer = e => { const k = svg.getBoundingClientRect(), px = (e.clientX - k.left) / k.width * RK_W; goster(Math.round((px - RK_SOL) / (RK_W - RK_SOL - RK_SAG) * (n - 1))); };
    svg.addEventListener("pointermove", yer); svg.addEventListener("pointerdown", yer);
    svg.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); goster(i + d); } });
    goster(i);
  }
  const rkBlok = (b, no) => `<section class="rk-blok">${rkBas(b)}${b.tip === "cubuk" ? rkCubuk(b.veri) : b.tip === "cizgi" ? rkCizgi(b, no) : b.tip === "tablo" ? rkTablo(b.basliklar, b.satirlar) : paragraf(b.metin)}${rkNot(b)}</section>`;

  async function renderRakamlar() {
    app.innerHTML = back + `<div class="sechead"><h1>🔢 Rakamlarla Norveç</h1><p class="muted">Kira, isimler, maaşlar: haberi çıkan her konu burada kalır.</p></div>
      <div class="kose-liste">${(await rkListe()).map(a => rkKart(a, trDate(a.dato))).join("") || `<p class="muted">Henüz haber yok.</p>`}</div>`;
  }

  // Maaş aracı: okur mesleğini seçer. Seçim yalnızca sayfada kalır, hiçbir yere yazılmaz.
  const maas = { q: "", kod: "" }, MAAS_ONCE = ["9112", "5223", "5321", "5311", "4321", "8332", "5120", "7115", "2223", "2341"]; // arama boşken çıkanlar
  async function maasKur(yer) {
    const v = await getJSON("data/maaslar.json"), meslek = kod => v.meslekler.find(m => m.kod === kod);
    const ara = v.meslekler.map(m => { const t = [m.tr, m.no, m.ara].join(" "); return { m, ad: sade(m.tr), metin: { tam: kucuk(t), buyuk: " " + t.toLocaleLowerCase("tr"), sade: sade(t) } }; });
    yer.innerHTML = `<p class="rk-alt">Norveç’teki ${v.meslekler.length} meslek, ${esc(v.yil)} rakamları.</p>
      <div id="maas-sonuc" aria-live="polite"></div>
      <label class="sr" for="maas-ara">Meslek ara</label><input class="search" id="maas-ara" type="search" placeholder="Meslek ara: garson, elektrikçi, sykepleier…" autocomplete="off" value="${esc(maas.q)}">
      <p class="rk-alt" id="maas-bilgi"></p><div class="maas-liste"></div>
      <details class="rk-ac"><summary>Bu rakamlar ne anlatıyor?</summary>
        <p><b>Ortadaki maaş</b> (medianlønn): Herkesi maaşına göre sıraya dizsek tam ortadaki kişinin maaşı. Yarısı daha az, yarısı daha çok kazanır. Çok yüksek maaşlar ortalamayı yukarı çektiği için «normal maaş»ı bu sayı daha iyi gösterir.</p>
        <p>Rakamlar vergiden önce, aylık ve tam zamanlı işe göre hesaplanmış. Yarı zamanlı çalışanların maaşı da tam zamanlıya çevrilmiş. Vardiya ekleri ve bonus dahil, fazla mesai değil.</p>
        <p>Bu, yasal asgari ücret değildir. Yaş, deneyim, eğitim ve iş yeri maaşı değiştirir.</p></details>
      ${kaynakSatiri([{ navn: "SSB tablo 11418", url: "https://www.ssb.no/statbank/table/11418" }, { navn: "SSB: Hva er vanlig lønn i Norge?", url: "https://www.ssb.no/arbeid-og-lonn/lonn-og-arbeidskraftkostnader/artikler/hva-er-vanlig-lonn-i-norge" }])}`;
    const el = s => yer.querySelector(s), kutu = el("#maas-ara");
    function sonuc() {
      const m = meslek(maas.kod), fark = m && Math.round((m.orta / v.hepsi.orta - 1) * 100);
      el("#maas-sonuc").innerHTML = m ? `<section class="maas-kart"><small>${esc(m.tr)}</small><i lang="nb">${esc(m.no)}</i>
        <strong class="rk-buyuk">${sayi(m.orta)} <em>kron</em></strong><p>Ortadaki aylık maaş, vergiden önce, ${esc(v.yil)}. ${fark ? `Bütün mesleklerin ortasından %${Math.abs(fark)} ${fark > 0 ? "yüksek" : "düşük"}.` : "Bütün mesleklerin ortasıyla hemen hemen aynı."}</p>
        ${rkCubuk([{ ad: m.tr, deger: m.orta, vurgu: true }, { ad: "Bütün meslekler", deger: v.hepsi.orta }])}
        <p>Bu işi yapanların yarısı <b>${sayi(m.alt)}</b> ile <b>${sayi(m.ust)}</b> kron arasında kazanıyor. Ortalama: ${sayi(m.ort)} kron.</p></section>` : "";
    }
    function liste() {
      const q = maas.q.trim(), s = sade(q);
      const l = q ? ara.filter(x => eslesir(x.metin, q)).sort((a, b) => b.ad.startsWith(s.trimEnd()) - a.ad.startsWith(s.trimEnd())).map(x => x.m) : MAAS_ONCE.map(meslek).filter(Boolean);
      el("#maas-bilgi").textContent = !q ? "Örnekler:" : l.length ? `${l.length} meslek bulundu` : "Bulunamadı. Başka bir kelime dene ya da Norveççesini yaz.";
      el(".maas-liste").innerHTML = l.slice(0, 40).map(m => `<button data-kod="${esc(m.kod)}"${m.kod === maas.kod ? ' aria-pressed="true"' : ""}><span><b>${esc(m.tr)}</b><i lang="nb">${esc(m.no)}</i></span><em>${sayi(m.orta)}</em></button>`).join("");
    }
    kutu.oninput = () => { maas.q = kutu.value; liste(); };
    el(".maas-liste").onclick = e => {
      const b = e.target.closest("[data-kod]");
      if (!b) return;
      maas.kod = b.dataset.kod; kutu.blur(); sonuc(); liste();
      el(".maas-kart").scrollIntoView({ block: "start" });
    };
    sonuc(); liste();
  }
  async function renderMaas() {
    app.innerHTML = back + `<div class="sechead"><h1>💼 Kim ne kadar kazanıyor?</h1><p class="muted">Mesleğini yaz ya da listeden seç.</p></div><div class="maas"></div>`;
    await maasKur(app.querySelector(".maas"));
  }

  // ---------- Haberin içindeki küçük araçlar ----------
  // Haberdeki "arac" alanı, aracı haber metninin altında gösterir (izinli adlar scripts/build.py içinde).
  const ARACLAR = { plaka: { html: plakaKutu, kur: plakaKur }, isim: { html: () => `<div class="isim"></div>`, kur: () => isimKur(app.querySelector(".isim")) },
    maas: { html: () => `<section class="maas" aria-label="Maaş arama"></section>`, kur: () => maasKur(app.querySelector(".maas")) } };
  const aracView = a => ARACLAR[a.arac] ? ARACLAR[a.arac].html() : "";
  async function aracKur(a) { try { if (ARACLAR[a.arac]) await ARACLAR[a.arac].kur(); } catch (e) { toast("Araç yüklenemedi, sayfayı yenilemeyi dene"); } } // araç açılmasa da haber okunur

  // Plaka aracı: iki harften arabanın ilk kaydedildiği yer. Harfler yalnızca sayfada kalır, hiçbir yere yazılmaz.
  let plakaHarf = "";
  const plakaTemiz = s => s.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2);
  const plakaCipi = k => `<button data-plaka="${esc(k)}">${esc(k)}</button>`;
  function plakaKutu() {
    return `<section class="plaka-kutu" aria-label="Plaka aracı"><h2>Bu araba nereden?</h2><p>Plakanın ilk iki harfini yaz. Rakamlar gerekmez.</p>
      <label class="plaka"><span class="pl-n" aria-hidden="true"><i></i>N</span><input value="${esc(plakaHarf)}" placeholder="PD" aria-label="Plakanın ilk iki harfi" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="done"><span class="pl-r" aria-hidden="true">12345</span></label>
      <div class="pl-sonuc" role="status"></div>
      <details class="rk-ac"><summary>Bütün harfler, yer yer</summary><div class="pl-liste"></div></details><div class="pl-kaynak"></div></section>`;
  }
  async function plakaKur() {
    const kutu = app.querySelector(".plaka-kutu"), giris = kutu.querySelector("input"), sonuc = kutu.querySelector(".pl-sonuc");
    const v = await getJSON("data/plakalar.json");
    function goster() {
      const k = plakaHarf, yerler = v.yerler.filter(y => y.kod.includes(k)), ozel = v.ozel.find(o => o.kod.includes(k));
      const kart = (ikon, ad, alt, metin) => `<strong>${ikon} ${esc(ad)}</strong>${alt}<p>${metin}</p>`;
      sonuc.className = "pl-sonuc" + (k.length === 2 && (yerler.length || ozel) ? " var" : "");
      if (k.length < 2) sonuc.innerHTML = `<p>Örnek: ${["PD", "PN", "DK", "EL"].map(plakaCipi).join(" ")}</p>`;
      else if (ozel) sonuc.innerHTML = kart(esc(ozel.ikon), ozel.ad, `<i lang="nb">${esc(ozel.no)}</i>`, esc(ozel.aciklama) + (v.eskiyer[k] ? ` Az sayıda eski arabada ise ${esc(v.eskiyer[k])} anlamına gelir.` : ""));
      else if (yerler.length) {
        const iller = [...new Set(yerler.map(y => y.il))].join(", "), ad = yerler.map(y => y.ad).join(" ya da ");
        sonuc.innerHTML = kart("📍", ad, iller === ad ? "" : `<i>${esc(iller)}</i>`, `Araba büyük olasılıkla ilk kez ${yerler.length > 1 ? "bu iki yerden birinde" : "burada"} kaydedilmiş. Şimdiki sahibi başka yerde yaşıyor olabilir.`);
      } else sonuc.innerHTML = `<p><b>${esc(k)}</b> listede yok. Harfleri kontrol et. Kişiye özel ya da yabancı bir plaka da olabilir.</p>`;
    }
    giris.oninput = () => {
      const t = plakaTemiz(giris.value);
      if (giris.value !== t) giris.value = t;
      if (t !== plakaHarf) { plakaHarf = t; goster(); }
    };
    giris.onfocus = () => giris.select();
    giris.onkeydown = e => { if (e.key === "Enter") giris.blur(); };
    kutu.addEventListener("click", e => {
      const b = e.target.closest("[data-plaka]");
      if (!b) return;
      giris.value = plakaHarf = b.dataset.plaka; goster();
      if (b.closest(".pl-liste")) kutu.scrollIntoView({ block: "start" });
    });
    const iller = [...new Set(v.yerler.map(y => y.il))].sort((a, b) => (b === "Agder") - (a === "Agder")); // Agder önce, gerisi güneyden kuzeye
    kutu.querySelector(".pl-liste").innerHTML = iller.map(il => `<h3>${esc(il)}</h3>${v.yerler.filter(y => y.il === il).map(y => `<div><b>${esc(y.ad)}</b><span>${y.kod.map(plakaCipi).join("")}</span></div>`).join("")}`).join("")
      + `<h3>Yer göstermeyenler</h3>${v.ozel.map(o => `<div><b>${esc(o.ad)}</b><span>${o.kod.map(plakaCipi).join("")}</span></div>`).join("")}`;
    kutu.querySelector(".pl-kaynak").innerHTML = kaynakSatiri(v.kaynaklar);
    giris.value = plakaHarf = plakaTemiz(giris.value); // liste inerken yazılmış olabilir
    goster();
  }
  async function renderPlaka() {
    const haber = (await getFeed()).haberler.find(a => a.arac === "plaka");
    app.innerHTML = back + `<div class="sechead"><h1>🚗 Plaka nereden?</h1><p class="muted">Norveç plakasındaki iki harf çoğu zaman arabanın ilk kaydedildiği yeri anlatır. Yolda çocuklarla oynamak için de güzel.</p></div>${plakaKutu()}
      ${haber ? `<p><a href="#/haber/${esc(haber.id)}">Haberi oku: ${esc(haber.tittel_tr)}</a></p>` : ""}`;
    await plakaKur();
  }

  async function renderOgren() {
    const n = listem.all().length, bugunN = bugunSorulacak().length;
    const idx = await getIndex(), is = await getIssue(idx.latest);
    const kelime = await gununKelimesi(), sorular = gununSorulari(is);
    const alm = (await almListe()).pop();
    const [dosya] = await dosyaListe(), [rakam] = await rkListe(), koseler = idx.issues.filter(i => i.kose);
    app.innerHTML = `<div class="sechead"><h1>🎓 Öğren</h1><p class="muted">Haberlerden Norveççe öğrenmek için araçlar.</p></div>
      <div class="gunluk">${kelime ? oyunKarti(kelime) : ""}${sorular.length ? soruKarti(is.dato, sorular) : ""}</div>
      ${await almOgren()}
      ${await tbKart()}
      ${rakam ? rkKart(rakam) : ""}
      ${dosya ? dosyaKart(dosya, dosya.dato === is.dato ? undefined : `📂 Günün dosyası · ${trShort(dosya.dato)}`) : ""}
      ${koseler.length ? koseKart(koseler[0].kose) : ""}
      <div class="hub">
        <a href="#/quiz"><span class="ti">🎯</span><b>Haftalık quiz</b><span>Bu haftanın haberleri ve kelimeleri</span></a>
        <a href="#/kelimeler"><span class="ti">📚</span><b>Kelime arşivi</b><span>Bütün kelimeler, orijinal cümleleriyle</span></a>
        <a href="#/listem"><span class="ti">⭐</span><b>Kelime listem</b><span>${bugunN ? `<strong>Bugün ${bugunN} kelimen var</strong>` : n ? n + " kelime · bugünlük tamam ✓" : "+ ile eklediğin kelimeler"}</span></a>
        ${koseler.length ? `<a href="#/koseler"><span class="ti">✍️</span><b>Köşe yazıları</b><span>Bütün köşe yazıları, Türkçe ve basit Norveççe</span></a>` : ""}
        <a href="#/tarihte-bugun"><span class="ti">📜</span><b>Tarihte bugün</b><span>Bugünün ve önceki günlerin olayları</span></a>
        ${rakam ? `<a href="#/rakamlar"><span class="ti">🔢</span><b>Rakamlarla Norveç</b><span>Haberi çıkan bütün konular, grafiklerle</span></a>` : ""}
        ${dosya ? `<a href="#/dosyalar"><span class="ti">📂</span><b>Günün dosyası</b><span>Uzun haberlerin hepsi, eskiler de</span></a>` : ""}
        ${alm ? `<a href="#/almanak"><span class="ti">📖</span><b>${almYil(alm)} Almanağı</b><span>Geride kalan yıl, fotoğraflarla</span></a>` : ""}
      </div>`;
    const goster = app.querySelector("[data-goster]");
    if (goster) goster.onclick = async () => { oyunYaz(kelime.gun, { durum: "gosterildi" }); await renderOgren(); app.querySelector(".oyun-kart").focus({ preventScroll: true }); };
  }
  const back = `<a class="backlink" href="#/ogren">← Öğren</a>`;

  // Bütün günün dosyaları, yeniden eskiye
  const dosyaListe = async () => (await getFeed()).haberler.filter(a => a.dosya).sort((a, b) => b.dato.localeCompare(a.dato));
  async function renderDosyalar() {
    app.innerHTML = back + `<div class="sechead"><h1>📂 Günün dosyası</h1><p class="muted">Haftada birkaç kez bir konuyu uzun ve ayrıntılı anlatırız. Hepsi burada birikir.</p></div>
      <div class="kose-liste">${(await dosyaListe()).map(a => dosyaKart(a, trDate(a.dato))).join("") || `<p class="muted">Henüz dosya yok.</p>`}</div>`;
  }

  // Bütün köşe yazıları, yeniden eskiye
  async function renderKoseler() {
    const liste = (await getIndex()).issues.filter(i => i.kose);
    app.innerHTML = back + `<div class="sechead"><h1>✍️ Köşe yazıları</h1><p class="muted">Norveç basınından her pazar seçtiğimiz görüş yazıları. Türkçe ve basit Norveççe özetleriyle.</p></div>
      <div class="kose-liste">${liste.map(i => koseKart(i.kose, trDate(i.dato))).join("") || `<p class="muted">Henüz köşe yazısı yok.</p>`}</div>`;
  }

  // ---------- Keşfet: arama ve gün seçme ----------
  const kes = { q: "", gun: "" }; // habere girip dönünce aynı arama kalsın
  const HARF = { "ı": "i", "ø": "o", "æ": "ae" };
  const kucuk = s => " " + String(s || "").replace(/İ/g, "i").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ") + " ";
  const sade = s => kucuk(s).normalize("NFD").replace(/\p{M}/gu, "").replace(/[ıøæ]/g, c => HARF[c]);
  // Kelime başından arar («arendal» → «Arendal'da»). Özel harfsiz yazılan kelime özel harfli olanı da bulur, tersi olmaz.
  const BOS = ["haber", "haberi", "haberler", "haberleri", "nyheter", "ve", "og"]; // «spor haberleri» = «spor»
  // tamKelime: üç harfe kadar olan kelimeler bütün aranır («NAV» → «NAV'ın», ama «navn» değil).
  function eslesir(metin, q, tamKelime) {
    const hepsi = kucuk(q).trim().split(" ").filter(Boolean), asil = hepsi.filter(k => !BOS.includes(k));
    return (asil.length ? asil : hepsi).every(k => {
      const s = sade(k).trim(), ara = " " + k + (tamKelime && k.length <= 3 ? " " : "");
      return s === k ? metin.sade.includes(ara) : metin.tam.includes(ara) || metin.buyuk.includes(ara);
    });
  }
  async function renderKesfet(shown) {
    const feed = await getFeed();
    const aylar = [...new Set(feed.haberler.map(a => a.dato.slice(0, 7)))];
    const bugun = oslo(new Date()).gun, gunOf = a => oslo(new Date(a.publisert)).gun;
    const metinler = {}; let hazir = false, n = Math.max(SAYFA, shown || 0);
    app.innerHTML = `<div class="sechead"><h1>🔍 Keşfet</h1></div>
      <input class="search" type="search" placeholder="Kelime, konu, yer veya kişi" aria-label="Haberlerde ara: kelime, konu, yer veya kişi" enterkeyhint="search">
      <div class="kbar"><span class="kgun"><span aria-hidden="true">📅</span> <b></b><input type="date" aria-label="Gün seç" max="${bugun}" min="${feed.haberler.map(gunOf).sort()[0] || ""}"></span><button class="kgun-sil" aria-label="Gün seçimini kaldır" hidden>✕</button><p class="count" role="status"></p></div>
      <div id="kust"></div>
      <div class="feed"></div><div class="cta center"><button class="btn alt" id="more">Daha fazla göster</button></div>`;
    const el = s => app.querySelector(s);
    const input = el(".search"), gun = el(".kgun input"), gunAd = el(".kgun b"), gunSil = el(".kgun-sil"), grid = el(".feed"), more = el("#more"), sayi = el(".count");
    input.value = kes.q; gun.value = kes.gun;
    // Başlığında, konusunda ya da yerinde geçenler önce, yalnızca metninde geçenler sonra
    function bul() {
      const gunun = yayinSirasi(feed.haberler.filter(a => !kes.gun || gunOf(a) === kes.gun));
      if (!kes.q.trim()) return gunun;
      const ara = tamKelime => {
        const uyan = gunun.filter(a => eslesir(metinler[a.id] || (metinler[a.id] = metin(a, "")), kes.q, tamKelime));
        const onde = uyan.filter(a => eslesir(metin(a, ""), kes.q, tamKelime));
        return [...onde, ...uyan.filter(a => !onde.includes(a))];
      };
      const tam = ara(true);
      return tam.length ? tam : ara(false);
    }
    function metin(a, ek) {
      const tema = TEMA[a.tema] || TEMA.nyheter, bolge = secOf(a);
      const konu = KONU.filter(k => k.tema.includes(a.tema) || (a.konular || []).includes(k.key)).map(k => k.ara);
      const yer = (a.yer || []).map(y => (YER.find(x => x[0] === y) || [0, "Agder"])[1]);
      const ham = [a.tittel_tr, a.tittel_no, ek, tema.tr, tema.no, ...konu, ...yer, bolge.tr, bolge.key].join(" ");
      return { tam: kucuk(ham), buyuk: kucuk(ham.toLocaleLowerCase("tr")), sade: sade(ham) };
    }
    function ciz() {
      const list = bul(), suzuk = kes.q.trim() || kes.gun;
      gunAd.textContent = kes.gun ? (kes.gun === bugun ? "Bugün" : trShort(kes.gun) + " " + GUNLER[parseDate(kes.gun).getDay()]) : "Gün seç";
      gunAd.parentNode.classList.toggle("on", !!kes.gun); gunSil.hidden = !kes.gun;
      sayi.textContent = list.length || !kes.q.trim() || hazir ? `${list.length} haber` : "Aranıyor…";
      el("#kust").hidden = !!suzuk;
      grid.innerHTML = list.length ? list.slice(0, n).map(feedCard).join("")
        : kes.q.trim() && !hazir ? "" : `<p class="kbos">${kes.gun && kes.q.trim() ? "O gün buna uyan haber yok. Günü kaldırıp bütün haberlerde arayabilirsin." : kes.gun ? "O gün haber yok. Başka bir gün seç." : "Buna uyan haber yok. Daha kısa bir kelime dene."}</p>`;
      app.dataset.shown = n; more.hidden = n >= list.length;
    }
    const degis = () => { n = SAYFA; ciz(); };
    async function yukle() { // özetlerin metni yalnızca arama yapılınca, ay ay iner
      if (hazir) return;
      const parcalar = await Promise.all(aylar.map(m => getJSON(`data/arama/${m}.json`).catch(() => ({}))));
      const hepsi = Object.assign({}, ...parcalar);
      feed.haberler.forEach(a => { metinler[a.id] = metin(a, hepsi[a.id] || a.giris || ""); });
      hazir = true;
    }
    input.addEventListener("focus", yukle, { once: true });
    input.addEventListener("input", async () => { kes.q = input.value; degis(); if (!hazir) { await yukle(); ciz(); } });
    gun.onchange = () => { kes.gun = gun.value; degis(); };
    gun.onclick = () => { try { gun.showPicker(); } catch (e) { /* telefonda takvim kendiliğinden açılır */ } };
    gunSil.onclick = () => { kes.gun = gun.value = ""; degis(); };
    more.onclick = () => { n += SAYFA; ciz(); };
    if (kes.q.trim()) await yukle();
    ciz();
    kesfetUst(el("#kust"));
  }

  // Keşfet'in üstü: en çok okunanlar ve geçmiş anketler. Yeterli veri yoksa hiç görünmez.
  let ecSecili = 0;
  async function kesfetUst(kutu) {
    const idx = await getIndex(), bugun = gunOnce(0);
    const eskiler = idx.issues.filter(i => i.anket && i.dato < bugun).slice(0, 7);
    const [g1, g7, ...oylar] = await Promise.all([enCok(1), enCok(7), ...eskiler.map(i => sayilar("anket/" + i.dato))]);
    const listeler = [["Bugün", g1], ["Bu hafta", g7]].filter(x => yeterli(x[1])); // iki liste çok benzer: aynı anda yalnızca biri görünür
    const satirlar = l => l.slice(0, 5).map(([a], i) => `<li><a class="ec-sat sec-${secOf(a).key}" href="#/haber/${esc(a.id)}"><span class="ec-no" aria-hidden="true">${i + 1}</span><span class="ec-ad"><small class="bolge">${esc(secOf(a).tr)}</small><b>${esc(a.tittel_tr)}</b></span>${kucukGorsel(a)}</a></li>`).join("");
    const enCokHtml = listeler.length ? `<section class="ec"><div class="ec-bas"><h2>🔥 En çok okunanlar</h2>${listeler.length > 1 ? `<div class="seg" role="group" aria-label="Süre">${listeler.map(([ad], i) => `<button data-ec="${i}">${ad}</button>`).join("")}</div>` : `<span class="muted">${listeler[0][0]}</span>`}</div><ol></ol></section>` : "";
    const anketler = eskiler.map((i, k) => toplam(oylar[k]) >= ENAZ ? `<details class="es-an"><summary>${esc(i.anket.soru)} <span class="muted">${esc(trShort(i.dato))}</span></summary>${anketSonuc(i.anket, oylar[k], oyOf(i.dato))}</details>` : "").join("");
    const html = enCokHtml + (anketler ? `<h2>📊 Anket sonuçları</h2>${anketler}` : "");
    if (!html) return;
    kutu.innerHTML = html + "<h2>Bütün haberler</h2>";
    if (!listeler.length) return;
    const goster = i => {
      ecSecili = i; kutu.querySelector(".ec ol").innerHTML = satirlar(listeler[i][1]);
      kutu.querySelectorAll("[data-ec]").forEach(b => { const on = Number(b.dataset.ec) === i; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    };
    kutu.querySelectorAll("[data-ec]").forEach(b => { b.onclick = () => goster(Number(b.dataset.ec)); });
    goster(listeler[ecSecili] ? ecSecili : 0);
  }

  // Site istatistikleri: yalnızca toplam sayılar
  async function renderSayilar() {
    app.innerHTML = `<div class="sechead"><h1>📈 Site istatistikleri</h1><p class="muted">Yalnızca toplam sayılar. Kimin girdiği bilinmez ve saklanmaz.</p></div><div id="ist"><p class="loading">Yükleniyor…</p></div>`;
    const kutu = app.querySelector("#ist"), gunler = Array.from({ length: 14 }, (_, i) => gunOnce(i)).filter(g => g >= "2026-12-21"); // site o gün açıldı
    const [z, okunan] = await Promise.all([Promise.all(gunler.map(g => sayilar("ziyaret/" + g))), enCok(7)]);
    if (z.every(x => x === null)) { kutu.innerHTML = `<p>Sayılara şu an ulaşılamıyor, biraz sonra tekrar dene.</p>`; return; }
    const no = z.map(o => toplam(o) && ((o["NO-tel"] || 0) + (o["NO-pc"] || 0))), dis = z.map((o, i) => toplam(o) - no[i]);
    const n = z.map(toplam), enb = Math.max(1, ...n), hafta = {}, ilk7 = l => l.slice(0, 7).reduce((a, b) => a + b, 0);
    z.slice(0, 7).forEach(o => Object.entries(o || {}).forEach(([k, v]) => k.split("-").forEach(p => { hafta[p] = (hafta[p] || 0) + v; })));
    const t7 = ilk7(n), yuzde = k => t7 ? `%${Math.round((hafta[k] || 0) / t7 * 100)}` : "–";
    const kart = (baslik, i7, bugun) => `<div><small>${baslik}</small><b>${bugun}</b>bugün<br>son 7 gün: ${i7}</div>`;
    kutu.innerHTML = `<div class="ist-ust ist-yer">${kart("Norveç’ten", ilk7(no), no[0])}${kart("Yurt dışından", ilk7(dis), dis[0])}</div>
      <h2>Günlük ziyaret</h2><p class="ist-renk"><i></i>Norveç <i class="dis"></i>Yurt dışı</p>
      <div class="an-son">${gunler.map((g, i) => `<div class="an-sat ist-gun"><i style="width:${no[i] / enb * 100}%"></i><i class="dis" style="left:${no[i] / enb * 100}%;width:${dis[i] / enb * 100}%"></i><span>${esc(trShort(g))}</span><b>${no[i]}<em> + ${dis[i]}</em></b></div>`).join("")}</div>
      <h2>Nereden (son 7 gün)</h2><p>Norveç ${yuzde("NO")} · Türkiye ${yuzde("TR")} · Diğer ${yuzde("XX")}<br>Telefon ${yuzde("tel")} · Bilgisayar ${yuzde("pc")}</p>
      <p class="muted">Ülke, cihazın saat diliminden tahmin edilir.</p>
      <h2>En çok okunanlar (son 7 gün)</h2>${okunan.length ? `<ol class="encok">${okunan.slice(0, 15).map(([a, k]) => `<li><a href="#/haber/${esc(a.id)}">${esc(a.tittel_tr)}</a> <span class="muted">${k}</span></li>`).join("")}</ol>` : `<p class="muted">Henüz veri yok.</p>`}`;
  }

  // Kelime listem: kelime ne zaman sorulacak
  function tekrarSatiri(w) {
    const t = w.tekrar;
    if (!t) return `<p class="tk-sat">Henüz çalışmadın</p>`;
    if (!t.bitti) return `<p class="tk-sat">Sıradaki soru: <b>${kacGun(gunFarki(t.gun))}</b></p>`;
    const id = "w" + (++wid); wordStore[id] = w;
    return `<p class="tk-sat">Öğrendin, kartlarda sorulmuyor. <button class="tk-geri" data-yeniden="${id}">Yeniden sor</button></p>`;
  }
  function wordCard(w, mode) { // grup başlığında yazan (haber adı, gün) kartta tekrarlanmaz
    return `<div class="wcard"><div class="wtop">${wordFace(w)}${addBtn(w)}</div>
      ${sentence(w)}
      ${mode === "listem" ? tekrarSatiri(w) : ""}<div class="meta">${w.dato && mode !== "haber" && mode !== "gun" ? esc(trShort(w.dato)) + " · " : ""}${w.dato && mode !== "haber" ? `<a href="#/haber/${esc(w.artikkel)}">${esc(w.tittel_tr || "haber")}</a> · ` : ""}<a href="${esc(safeUrl(w.url))}" target="_blank" rel="noopener">orijinal ↗</a></div></div>`;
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
      ? `<h3 class="ghead g-haber sec-${esc(g.sek || "norge")}"><a href="#/haber/${esc(g.id)}"><small>${g.sek === "kose" ? "✍️ Köşe yazısı" : "📰 Haber"}${g.sub ? " · " + esc(g.sub) : ""}</small>${esc(g.title)}</a></h3>`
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

  // ---------- listemi taşı (hesapsız: bir cihaz kod verir, öteki cihaz kodu yazar) ----------
  // Firestore'a yalnızca kelimelerin kimliği ve tekrar bilgisi gider (haber|kelime|eklendiği gün|tekrar); öteki cihaz kelimeleri sitenin arşivinden
  // tamamlar. Kod 1 saat geçerlidir (firebase/firestore.rules, aktarim). Süresi biten kodu, kodu alan cihaz sonraki açılışta siler.
  const TASI = "dg-tasi", KOD_HARF = "23456789ABCDEFGHJKMNPQRSTUVWXYZ", KOD_BOY = 8; // 0/O, 1/I/L karışmasın
  const tasiKey = w => (w.artikkel || "") + "|" + sortKey(w);
  function yeniKod() {
    let k = "";
    while (k.length < KOD_BOY) for (const b of crypto.getRandomValues(new Uint8Array(16))) // 248 = 8 × 31: her harfin şansı eşit
      if (b < 248 && k.length < KOD_BOY) k += KOD_HARF[b % 31];
    return k;
  }
  const kodSil = kod => fetch(`${FS}/aktarim/${kod}`, { method: "DELETE" }).then(r => r.ok, () => false);
  async function kodTemizle(hepsi) {
    const o = bellek.al(TASI);
    if (o.kod && (hepsi || Date.now() - o.zaman > 36e5) && await kodSil(o.kod) && bellek.al(TASI).kod === o.kod) localStorage.removeItem(TASI);
  }
  setTimeout(kodTemizle, 8000);
  async function listeGonder() { // kodu döndürür
    const liste = listem.all().map(w => `${tasiKey(w)}|${w.eklendi || ""}|${tekrarYazi(w.tekrar)}`).join("\n");
    if (liste.length > 1e5) throw new Error("uzun");
    await kodTemizle(true);
    const kod = yeniKod();
    const r = await fetch(FS + ":commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ writes: [{
      update: { name: `${FS.slice(FS.indexOf("projects/"))}/aktarim/${kod}`, fields: { liste: { stringValue: liste } } },
      updateTransforms: [{ fieldPath: "zaman", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }] }) });
    if (!r.ok) throw new Error("gonderilemedi");
    try { localStorage.setItem(TASI, JSON.stringify({ kod, zaman: Date.now() })); } catch (e) { /* yer yok: kod yine çalışır */ }
    return kod;
  }
  async function listeGetir(kod) { // { yeni, eksik, guncel }; kod geçersizse null. Var olan kelimeler yerinde kalır; tekrar bilgisinde son cevap geçerlidir.
    const r = await fetch(`${FS}/aktarim/${kod}`, { cache: "no-store" });
    if (r.status === 404 || r.status === 403) return null; // yok ya da süresi dolmuş
    if (!r.ok) throw new Error("alinamadi");
    const satirlar = (await r.json()).fields.liste.stringValue.split("\n");
    const arsiv = new Map((await getJSON("data/words.json")).map(w => [tasiKey(w), w]));
    const a = listem.all(), var_ = new Map(a.map(w => [listem.key(w), w])), gelen = [];
    let eksik = 0, guncel = 0;
    for (const x of satirlar) {
      const [haber, no, gun, tk] = x.split("|"), t = tekrarOku(tk), w = arsiv.get(haber + "|" + no);
      if (!w) { eksik++; continue; }
      const benim = var_.get(listem.key(w));
      if (benim) {
        if (t && t.son > ((benim.tekrar || {}).son || 0)) { benim.tekrar = t; guncel++; }
        continue;
      }
      const y = Object.assign({ eklendi: gun }, w, t ? { tekrar: t } : {});
      var_.set(listem.key(w), y); gelen.push(y);
    }
    if (gelen.length || guncel) listem.save([...gelen, ...a]);
    return { yeni: gelen.length, eksik, guncel };
  }
  function tasiPenceresi() {
    const n = listem.all().length, d = document.createElement("dialog");
    d.className = "ekle-adim tasi"; d.setAttribute("aria-labelledby", "tasi-b");
    d.innerHTML = `<h2 id="tasi-b">Listemi taşı</h2>
      <p class="muted">Kelimelerini başka bir telefona, bilgisayara ya da ana ekrandaki uygulamaya geçir. Kayıt gerekmez.</p>
      ${n ? `<section><h3>Liste bu cihazda</h3><div class="tasi-ver"><p>Kod al, sonra öteki cihazda yaz.</p><button class="btn" data-kodal>Kod al</button></div><p class="tasi-hata" role="alert"></p></section>` : ""}
      <section><h3>Kodum var</h3><form><input name="kod" lang="en" placeholder="ABCD-2345" aria-label="Kod" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="done">
        <button class="btn">Listeyi getir</button></form><p class="tasi-hata" role="alert"></p>
        ${n ? "" : `<p class="muted">Kodu, listenin olduğu cihazda alırsın: Öğren → Kelime listem → Listemi taşı.</p>`}</section>
      <div class="ek-alt"><button class="btn alt" data-kapat>Kapat</button></div>`;
    const ver = d.querySelector(".tasi-ver"), form = d.querySelector("form");
    const hata = (yer, m) => { yer.closest("section").querySelector(".tasi-hata").textContent = m; };
    d.onclick = async e => {
      if (e.target === d || e.target.closest("[data-kapat]")) { d.close(); return; }
      const al = e.target.closest("[data-kodal]"), kopya = e.target.closest("[data-kopya]");
      if (al) {
        al.disabled = true; al.textContent = "Hazırlanıyor…"; hata(ver, "");
        try {
          const kod = await listeGonder(), yazi = kod.slice(0, 4) + "-" + kod.slice(4);
          ver.innerHTML = `<div class="tasi-kod" role="status">${yazi}</div><button class="btn alt" data-kopya="${yazi}">Kopyala</button>
            <ol><li><div>Öteki cihazda siteyi ya da uygulamayı aç.</div></li><li><div><b>Öğren → Kelime listem → Listemi taşı</b></div></li><li><div>Kodu yaz, <b>Listeyi getir</b>’e bas.</div></li></ol>
            <p class="muted">Kod 1 saat geçerli. Buradaki listen silinmez.</p>`;
        } catch (x) {
          al.disabled = false; al.textContent = "Kod al";
          hata(ver, x.message === "uzun" ? "Listen tek kodla taşınamayacak kadar uzun." : "Kod alınamadı. İnternetini kontrol edip tekrar dene.");
        }
      }
      if (kopya) {
        try { await navigator.clipboard.writeText(kopya.dataset.kopya); kopya.textContent = "Kopyalandı ✓"; }
        catch (x) { kopya.textContent = "Kopyalanamadı, elle yaz"; }
      }
    };
    form.onsubmit = async e => {
      e.preventDefault();
      const b = form.querySelector("button"), kod = form.kod.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (kod.length !== KOD_BOY) { hata(form, `Kod ${KOD_BOY} harf ve rakamdan oluşur.`); return; }
      b.disabled = true; hata(form, "");
      try {
        const s = await listeGetir(kod);
        if (!s) hata(form, "Bu kod bulunamadı ya da süresi doldu. Harfleri kontrol et ya da yeni kod al.");
        else {
          d.close();
          if (location.hash.startsWith("#/listem")) renderListem();
          toast((s.yeni ? `${s.yeni} kelime listene eklendi` : s.guncel ? "Tekrar bilgilerin güncellendi" : "Bu kelimeler zaten listende") + (s.eksik ? `. ${s.eksik} kelime arşivde bulunamadı` : ""));
        }
      } catch (x) { hata(form, "Liste alınamadı. İnternetini kontrol edip tekrar dene."); }
      b.disabled = false;
    };
    d.onclose = () => d.remove();
    document.body.appendChild(d); d.showModal();
  }
  document.addEventListener("click", e => { if (e.target.closest("[data-tasi]")) tasiPenceresi(); });

  function renderListem() {
    const a = listem.all();
    if (!a.length) {
      app.innerHTML = back + `<div class="sechead"><h1>⭐ Kelime listem</h1><p class="muted">Henüz kelime eklemedin. Haberlerdeki ya da kelime arşivindeki kelimelerin yanındaki <b>+</b> düğmesine dokun, kelime buraya gelsin.</p></div>
        <div class="ek-alt"><a class="btn" href="#/kelimeler">Kelime arşivine git</a><button class="btn alt" data-tasi>Başka cihazdan getir</button></div>`;
      return;
    }
    const biten = a.filter(w => (w.tekrar || {}).bitti), soran = a.filter(w => !(w.tekrar || {}).bitti);
    app.innerHTML = back + `<div class="sechead"><h1>⭐ Kelime listem</h1><p class="muted">${a.length} kelime. Liste bu cihazda saklanır; istersen başka cihaza taşıyabilirsin.</p></div>
      ${calisKutusu(soran)}
      <div class="ek-alt"><button class="btn alt" data-tasi>Listemi taşı</button></div>
      ${groupedWords(soran, "listem")}
      ${biten.length ? `<h2 class="wsec">Öğrendiklerim <span class="muted">(${biten.length})</span></h2><div class="wlist">${biten.map(w => wordCard(w, "listem")).join("")}</div>` : ""}`;
    app.querySelectorAll("[data-yon]").forEach(b => { b.onclick = () => {
      try { localStorage.setItem(YON, b.dataset.yon); } catch (e) { /* gizli sekme */ }
      yonGoster();
    }; });
    yonGoster();
    app.querySelectorAll("[data-yeniden]").forEach(b => { b.onclick = () => {
      const w = wordStore[b.dataset.yeniden], y = sayfaY();
      listem.tekrarYaz(w, yeniTekrar(w, "tekrar"));
      renderListem(); kaydiran.scrollTo({ top: y, behavior: "instant" });
      toast(`«${label(w)}» yeniden sorulacak`);
    }; });
  }

  // ---------- kartlarla çalış ----------
  const YON = "dg-yon", TUR = 15; // bir turda en çok bu kadar kelime
  const trdenNoya = () => localStorage.getItem(YON) === "tr";
  function yonGoster() {
    const yon = trdenNoya() ? "tr" : "no";
    app.querySelectorAll("[data-yon]").forEach(b => { const on = b.dataset.yon === yon; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  }
  // Bugün bir şey kalmadıysa: sıradaki gün ve o günün kelime sayısı
  function siradakiGun() {
    const l = listem.all().filter(w => w.tekrar && !w.tekrar.bitti && !vakti(w)).map(w => w.tekrar.gun).sort();
    return l.length ? `Sıradaki: ${kacGun(gunFarki(l[0]))}, ${l.filter(g => g === l[0]).length} kelime.` : "";
  }
  function calisKutusu(soran) {
    if (!soran.length) return `<section class="calis"><h2>Hepsini öğrendin 🎉</h2><p>Yeni kelime ekle ya da aşağıdan birini yeniden sordur.</p></section>`;
    const n = soran.filter(vakti).length;
    return `<section class="calis"><h2>${n ? `Bugün ${n} kelimen var` : "Bugünlük tamam 🎉"}</h2>
      <p>${n ? "Karta bak, ne kadar bildiğini seç. Zor kelimeler yarın, kolaylar birkaç gün sonra yeniden sorulur." : siradakiGun()}</p>
      <div class="seg" role="group" aria-label="Kartların yönü"><button data-yon="no">Norveççe → Türkçe</button><button data-yon="tr">Türkçe → Norveççe</button></div>
      <a class="btn${n ? "" : " alt"}" href="#/listem/kart">${n ? "Kartlarla çalış" : "Yine de çalış"}</a></section>`;
  }

  function renderKart() {
    const soran = listem.all().filter(w => !(w.tekrar || {}).bitti);
    if (!soran.length) { renderListem(); return; }
    // Önce vakti gelenler (en eskisi başta), sonra yeni kelimeler. Bugün bir şey yoksa vakti en yakın olanlar.
    const gunu = w => w.tekrar ? w.tekrar.gun : "9999", hazir = soran.filter(vakti);
    let sira = shuffle((hazir.length ? hazir : soran).sort((a, b) => gunu(a).localeCompare(gunu(b))).slice(0, TUR));
    let sayi = { zor: 0, kolay: 0, bitti: 0 }, acik_ = false;
    const toplam_ = sira.length, onceki = [], ters = trdenNoya();

    function cevapla(cevap) {
      const w = sira[0];
      onceki.push({ sira: sira.slice(), sayi: { ...sayi }, w });
      const t = yeniTekrar(w, cevap), y = { ...w, tekrar: t };
      listem.tekrarYaz(w, t);
      sira = sira.slice(1);
      if (cevap === "tekrar") sira.splice(3, 0, y); // üç kart sonra yeniden
      else sayi[cevap]++;
      acik_ = false; ciz();
    }
    function geriAl() {
      const o = onceki.pop(); if (!o) return;
      listem.tekrarYaz(o.w, o.w.tekrar);
      sira = o.sira; sayi = o.sayi; acik_ = true; ciz();
    }
    function ciz() {
      const ust = `<div class="fust"><a class="backlink" href="#/listem">← Listem</a>${onceki.length ? `<button class="fgeri">↶ Geri al</button>` : ""}</div>`;
      if (!sira.length) {
        const kalan = bugunSorulacak().length;
        const ozet = [["kolay", "kolay"], ["zor", "zor"], ["bitti", "öğrenildi"]].filter(([k]) => sayi[k]).map(([k, ad]) => `<div><b>${sayi[k]}</b>${ad}</div>`).join("");
        app.innerHTML = `${ust}<div class="fson"><h1>${kalan ? "Bu tur bitti 👏" : "Bugünlük tamam 🎉"}</h1><div class="ist-ust">${ozet}</div>
          <p>${kalan ? `Bugün ${kalan} kelimen daha var.` : siradakiGun()}</p>
          <div class="ek-alt">${kalan ? `<button class="btn" data-devam>Devam et</button>` : ""}<a class="btn${kalan ? " alt" : ""}" href="#/listem">Listeme dön</a></div></div>`;
        if (kalan) app.querySelector("[data-devam]").onclick = () => { renderKart(); kaydiran.scrollTo({ top: 0, behavior: "instant" }); };
      } else {
        const w = sira[0], no = `<div class="fno" lang="nb">${esc(label(w))}</div>`, tr = `<div class="ftr">${esc(w.tr)}</div>`;
        const cumle = w.setning ? `<blockquote><span lang="nb">«${highlight(w.setning, w.form, ters && !acik_)}»</span>${acik_ && w.setning_tr ? `<span class="fceviri">${esc(w.setning_tr)}</span>` : ""}</blockquote>` : "";
        const biten = toplam_ - sira.length;
        app.innerHTML = `${ust}<div class="fsayfa"><div class="fyol"><div class="progress"><i style="width:${biten / toplam_ * 100}%"></i></div><span>${sira.length} kart kaldı</span></div>
          <div class="flash${acik_ ? " flip" : ""}${ters ? " ters" : ""}" tabindex="-1">${ters ? tr : no}${acik_ ? (ters ? no : tr) : ""}${cumle}</div>
          <div class="fbar">${acik_ ? `<div class="fsec">
              <button class="f-tekrar" data-c="tekrar"><b>Tekrar</b><small>az sonra</small></button>
              <button class="f-zor" data-c="zor"><b>Zor</b><small>yarın</small></button>
              <button class="f-kolay" data-c="kolay"><b>Kolay</b><small>${kacGun(kolayAra(w))}</small></button></div>
            <button class="fbitti" data-c="bitti">Öğrendim, bir daha sorma</button>` : `<button class="btn fac">${ters ? "Norveççesini göster" : "Anlamını göster"}</button>`}</div></div>`;
        const kart = app.querySelector(".flash"), goster = () => { if (!acik_) { acik_ = true; ciz(); } };
        kart.onclick = goster;
        if (!acik_) app.querySelector(".fac").onclick = goster;
        app.querySelectorAll("[data-c]").forEach(b => { b.onclick = () => cevapla(b.dataset.c); });
        kart.focus({ preventScroll: true }); // ekran okuyucu ve klavye karttan devam etsin
      }
      const g = app.querySelector(".fgeri"); if (g) g.onclick = geriAl;
    }
    ciz();
  }

  // ---------- günün kelimesini bul ----------
  // Kelime data/oyun/YYYY-MM.json içinde güne bağlıdır (build seçer, sonradan değişmez); gece yarısı yenisi gelir.
  // Okurun oyunu yalnızca bu cihazda durur: { gun, t: [tahminler], ipucu: açılan ipucu sayısı, durum: "" | "bildi" | "olmadi" | "gosterildi" }.
  const OYUN = "dg-oyun", HAK = 6, TUSLAR = ["QWERTYUIOPÅ", "ASDFGHJKLØÆ", "+ZXCVBNM-"];
  const RENK = { d: ["🟩", "yeri doğru"], y: ["🟨", "başka yerde"], x: ["⬜", "kelimede yok"] };
  async function gununKelimesi() { // o gün için kelime yoksa null
    const gun = bugunku();
    try { const w = (await getJSON(`data/oyun/${gun.slice(0, 7)}.json`))[gun]; return w ? { ...w, gun } : null; }
    catch (e) { return null; }
  }
  const oyunBos = gun => ({ gun, t: [], ipucu: 0, durum: "" });
  let oyunSon = null; // kayıt tutulamayan tarayıcıda (gizli sekme) da oyun yürüsün
  function oyunAl(gun) { const o = oyunSon || bellek.al(OYUN); return o.gun === gun && Array.isArray(o.t) ? o : oyunBos(gun); }
  function oyunYaz(gun, yeni) {
    oyunSon = { ...oyunAl(gun), ...yeni };
    try { localStorage.setItem(OYUN, JSON.stringify(oyunSon)); } catch (e) { /* gizli sekme */ }
    return oyunSon;
  }
  addEventListener("storage", e => { if (e.key === OYUN) oyunSon = null; }); // başka sekmede oynandı
  const harfler = w => [...w.no.toLocaleUpperCase("nb")];
  // d: doğru yer, y: kelimede var ama başka yerde, x: yok (aynı harf iki kezse doğru sayıda boyanır)
  function renkle(tahmin, cevap) {
    const k = [...cevap], r = [...tahmin].map((h, i) => { if (h !== k[i]) return "x"; k[i] = null; return "d"; });
    [...tahmin].forEach((h, i) => { const j = r[i] === "d" ? -1 : k.indexOf(h); if (j >= 0) { r[i] = "y"; k[j] = null; } });
    return r;
  }
  const kutucuk = (h, r) => `<span class="kutu${r ? " " + r : ""}"${r ? ` role="img" aria-label="${esc(h)}, ${RENK[r][1]}"` : ""}>${esc(h)}</span>`;
  const oyunTuru = w => `${harfler(w).length} harfli bir ${{ subst: "isim", verb: "fiil", adj: "sıfat", adv: "zarf" }[w.klasse] || "kelime"}`;
  const oyunSkoru = o => `${o.durum === "bildi" ? o.t.length : "X"}/${HAK}`;

  // Öğren'in en üstündeki kart: önce boş kutular, oyun bitince kelime, anlamı ve cümlesi
  function oyunKarti(w) {
    const o = oyunAl(w.gun), son = o.t[o.t.length - 1], c = harfler(w);
    const bas = `<small>📌 Günün kelimesi</small>`;
    if (!o.durum) return `<section class="oyun-kart" tabindex="-1">${bas}<h2>${o.t.length ? "Kaldığın yerden devam et" : "Bugünün kelimesini bul"}</h2>
      <a class="satirk" href="#/gunun-kelimesi" tabindex="-1" aria-hidden="true">${c.map((_, i) => son ? kutucuk(son[i], renkle(son, c)[i]) : kutucuk("")).join("")}</a>
      <p>${oyunTuru(w)}. ${o.t.length ? `${HAK - o.t.length} hakkın kaldı.` : "Takılırsan ipucu var."}</p>
      <div class="ok-alt"><a class="btn" href="#/gunun-kelimesi">${o.t.length ? "Devam et" : "Oyna"}</a><button class="duz" data-goster>Kelimeyi göster</button></div></section>`;
    return `<section class="oyun-kart bitti" tabindex="-1">${bas}${kelimeAcik(w)}
      ${o.durum === "gosterildi" ? "" : `<a class="duz" href="#/gunun-kelimesi">${o.durum === "bildi" ? `Bildin, ${oyunSkoru(o)}` : "Oyununa bak"} · Sonucu paylaş</a>`}</section>`;
  }
  const kelimeAcik = w => `<div class="ka"><div><b class="ka-no" lang="nb">${esc(label(w))}</b><span class="ka-tr">${esc(w.tr)}</span></div>${addBtnYazili(w)}</div>
      <blockquote class="ka-cumle"><span lang="nb">«${highlight(w.setning, w.form)}»</span><span class="fceviri">${esc(w.setning_tr)}</span></blockquote>`;

  // Akıştaki ince satır: önce kelime, o bitince günün 3 sorusu, ikisi de bitince hiçbiri
  async function oyunSatiri() {
    const w = await gununKelimesi();
    if (w && !oyunAl(w.gun).durum) return inceSatir("oyun", "📌", "Günün kelimesi", "Bugünün kelimesini buldun mu?", "gunun-kelimesi");
    const is = await getIssue((await getIndex()).latest), l = gununSorulari(is), s = soruAl(is.dato, l);
    return l.length && s.i < s.ids.length ? inceSatir("oyun", "🎯", "Günün 3 sorusu", "Bugünün haberlerinden kaçını bileceksin?", "gunun-sorulari") : "";
  }

  function oyunMetni(w, o) {
    const c = harfler(w);
    return `Günün kelimesi, ${trShort(w.gun)}: ${oyunSkoru(o)}${o.ipucu ? " 💡" : ""}\n${o.t.map(t => renkle(t, c).map(r => RENK[r][0]).join("")).join("\n")}\n\nSen de dene:`;
  }
  const oyunUrl = () => new URL("h/gunun-kelimesi.html", DG_SITE).href;

  let taslak = null; // yazılmakta olan satır: { gun, kutu: harfler, sira: sıradaki harfin gideceği kutu }
  const SILIK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 5H9l-6 7 6 7h12z"/><path d="m17 9-6 6m0-6 6 6"/></svg>`;
  let oyunTusu = null;  // açık oyunun tuş işlevi (bilgisayar klavyesi de bunu kullanır)
  async function renderKelime() {
    const w = await gununKelimesi();
    oyunTusu = null;
    if (!w) { app.innerHTML = back + `<h1>📌 Günün kelimesi</h1><p>Bugünün kelimesi henüz hazır değil. Biraz sonra yeniden bak.</p>`; return; }
    const c = harfler(w), n = c.length;
    if (!taslak || taslak.gun !== w.gun) taslak = { gun: w.gun, kutu: Array(n).fill(""), sira: 0 };
    let yeni = -1, surukle = null, suruklendi = false;
    const oku = () => oyunAl(w.gun), el = s => app.querySelector(s);
    if (oku().durum) { sonuc(); return; }

    app.innerHTML = `<div class="oyun" ><div class="oyun-ust">${back}<span class="haklar"></span></div>
      <div class="oyun-ust"><h1>📌 Günün kelimesi</h1><span class="muted">${oyunTuru(w)}</span></div>
      <div class="izgara"></div><p class="oyun-not" role="status"></p><div class="oyun-ipucu"></div>
      <div class="klavye">${TUSLAR.map(s => `<div>${[...s].map(h => h === "+" ? `<button class="dene" data-h="+">Dene</button>` : h === "-" ? `<button class="sil" data-h="-" aria-label="Sil">${SILIK}</button>` : `<button data-h="${h}">${h}</button>`).join("")}</div>`).join("")}</div></div>`;
    const not = m => { el(".oyun-not").textContent = m; };

    function ciz() {
      const o = oku(), odak = document.activeElement && document.activeElement.dataset.kutu;
      const renkler = o.t.map(t => renkle(t, c));
      el(".izgara").innerHTML = o.t.map((t, r) => `<div class="satirk${r === yeni ? " donen" : ""}">${[...t].map((h, i) => kutucuk(h, renkler[r][i])).join("")}</div>`).join("")
        + `<div class="satirk yazilan">${taslak.kutu.map((h, i) => `<button class="kutu${h ? " dolu" : ""}${i === taslak.sira ? " sirada" : ""}" data-kutu="${i}" aria-label="${i + 1}. kutu, ${h || "boş"}"${i === taslak.sira ? ' aria-current="true"' : ""}>${h}</button>`).join("")}</div>`
        + (o.t.length ? "" : `<div class="lejant"><span>${kutucuk("A", "d")}yeri doğru</span><span>${kutucuk("A", "y")}başka yerde</span><span>${kutucuk("A", "x")}kelimede yok</span></div>`);
      yeni = -1;
      if (odak != null) el(".sirada").focus({ preventScroll: true });
      const kalan = HAK - o.t.length;
      el(".haklar").innerHTML = `<span class="sr">${kalan} hakkın kaldı.</span>${Array.from({ length: HAK }, (_, i) => `<i${i < kalan ? ' class="var"' : ""}></i>`).join("")}`;
      const durum = {}; // harfin klavyedeki rengi: en iyi sonuç kalır
      o.t.forEach((t, r) => [...t].forEach((h, i) => { if (!durum[h] || "xyd".indexOf(renkler[r][i]) > "xyd".indexOf(durum[h])) durum[h] = renkler[r][i]; }));
      app.querySelectorAll(".klavye [data-h]").forEach(b => { const d = durum[b.dataset.h]; if (d) { b.className = d; b.setAttribute("aria-label", `${b.dataset.h}, ${RENK[d][1]}`); } });
      el(".oyun-ipucu").innerHTML = `${o.ipucu ? `<p lang="nb">«${highlight(w.setning, w.form, true)}»</p>` : ""}${o.ipucu > 1 ? `<p><b>Anlamı:</b> ${esc(w.tr)}</p>` : ""}
        <button class="duz" data-ipucu>${["💡 İpucu: kelimenin cümlesi", "💡 Bir ipucu daha: anlamı", "Kelimeyi göster"][o.ipucu]}</button>`;
    }
    const siradakiBos = i => { for (let k = 0; k < n; k++) if (!taslak.kutu[(i + k) % n]) return (i + k) % n; return Math.min(i, n - 1); };
    function koy(i, h) { taslak.kutu[i] = h; taslak.sira = siradakiBos((i + 1) % n); not(""); ciz(); }
    function salla(m) { const s = el(".yazilan"); not(m); s.classList.remove("salla"); void s.offsetWidth; s.classList.add("salla"); }
    function dene() {
      const t = taslak.kutu.join(""), o = oku();
      if (taslak.kutu.some(h => !h)) { salla("Önce bütün kutuları doldur."); return; }
      if (o.t.includes(t)) { salla("Bunu zaten denedin."); return; }
      const bildi = t === c.join(""), l = [...o.t, t];
      taslak = { gun: w.gun, kutu: Array(n).fill(""), sira: 0 };
      oyunYaz(w.gun, { t: l, durum: bildi ? "bildi" : l.length >= HAK ? "olmadi" : "" });
      if (oku().durum) { sonuc(true); return; }
      yeni = l.length - 1; ciz();
      const r = renkle(t, c), d = r.filter(x => x === "d").length, y = r.filter(x => x === "y").length;
      not(d || y ? [d && `${d} harfin yeri doğru`, y && `${y} harf başka yerde`].filter(Boolean).join(", ") + "." : "Bu harfler kelimede yok. Başka harfler dene.");
      const s = el(".yazilan").getBoundingClientRect(), k = el(".klavye").getBoundingClientRect(); // küçük ekranda satır klavyenin altında kalmasın
      if (s.bottom > k.top - 6) kaydiran.scrollBy({ top: s.bottom - k.top + 14, behavior: "instant" });
    }
    function bas(h) {
      if (h === "+") { dene(); return; }
      if (h === "<") taslak.sira = Math.max(0, taslak.sira - 1);
      else if (h === ">") taslak.sira = Math.min(n - 1, taslak.sira + 1);
      else if (h === "-") { // işaretli kutuyu sil; boşsa bir soldakini
        if (!taslak.kutu[taslak.sira] && taslak.sira > 0) taslak.sira--;
        taslak.kutu[taslak.sira] = ""; not("");
      } else { koy(taslak.sira, h); return; }
      ciz();
    }
    oyunTusu = bas;
    ciz();

    el(".oyun").addEventListener("click", e => {
      if (suruklendi) { suruklendi = false; return; }
      const tus = e.target.closest("[data-h]"), kutu = e.target.closest("[data-kutu]");
      if (tus) { if (e.detail) tus.blur(); bas(tus.dataset.h); }
      else if (kutu) { taslak.sira = Number(kutu.dataset.kutu); ciz(); }
      else if (e.target.closest("[data-ipucu]")) {
        const o = oku();
        if (o.ipucu < 2) { oyunYaz(w.gun, { ipucu: o.ipucu + 1 }); ciz(); el("[data-ipucu]").focus({ preventScroll: true }); }
        else { oyunYaz(w.gun, { durum: "gosterildi" }); sonuc(true); }
      }
    });

    // Harfi klavyeden kutuya sürükle, kutular arasında taşı ya da satırın dışına bırakıp sil (Dostlar Kahvehanesi'ndeki gibi)
    el(".oyun").addEventListener("pointerdown", e => {
      const tus = e.target.closest("[data-h]"), kutu = e.target.closest("[data-kutu]");
      const nereden_ = kutu ? Number(kutu.dataset.kutu) : -1, h = kutu ? taslak.kutu[nereden_] : tus ? tus.dataset.h : "";
      suruklendi = false;
      if (surukle || !h || h === "+" || h === "-" || e.button > 0) return;
      const yukari = e.pointerType === "mouse" ? 0 : 46; // harf parmağın altında kalmasın
      const s = surukle = { id: e.pointerId, x: e.clientX, y: e.clientY, yuzen: null, hedef: null };
      const alttaki = (x, y) => {
        const sat = el(".yazilan"), a = sat && sat.getBoundingClientRect(), yy = y - yukari;
        if (!a || x < a.left - 12 || x > a.right + 12 || yy < a.top - 20 || yy > a.bottom + 20) return null;
        return sat.children[Math.max(0, Math.min(n - 1, Math.floor((x - a.left) / (a.width / n))))];
      };
      const oynat = m => {
        if (m.pointerId !== s.id) return;
        if (!s.yuzen) {
          if (Math.hypot(m.clientX - s.x, m.clientY - s.y) < 9) return;
          s.yuzen = document.createElement("div"); s.yuzen.className = "kutu dolu yuzen"; s.yuzen.textContent = h;
          document.body.appendChild(s.yuzen);
          if (kutu) kutu.style.opacity = ".3";
        }
        s.yuzen.style.transform = `translate(${m.clientX - 25}px,${m.clientY - yukari - 25}px)`;
        const y = alttaki(m.clientX, m.clientY);
        if (y !== s.hedef) { if (s.hedef) s.hedef.classList.remove("hedef"); if (y) y.classList.add("hedef"); s.hedef = y; }
      };
      const birak = m => {
        if (m.pointerId !== s.id) return;
        removeEventListener("pointermove", oynat); removeEventListener("pointerup", birak); removeEventListener("pointercancel", birak);
        surukle = null;
        if (!s.yuzen) return;
        s.yuzen.remove(); suruklendi = true; setTimeout(() => { suruklendi = false; }, 60);
        if (!el(".yazilan")) return; // bu arada başka sayfaya geçildi
        const i = s.hedef && m.type === "pointerup" ? Number(s.hedef.dataset.kutu) : -1;
        if (!kutu) { if (i >= 0) koy(i, h); return; }
        if (m.type === "pointerup" && i < 0) { taslak.kutu[nereden_] = ""; taslak.sira = nereden_; }
        else if (i >= 0 && i !== nereden_) { taslak.kutu[nereden_] = taslak.kutu[i]; taslak.kutu[i] = h; taslak.sira = siradakiBos(0); }
        ciz();
      };
      addEventListener("pointermove", oynat); addEventListener("pointerup", birak); addEventListener("pointercancel", birak);
    });

    function sonuc(simdi) {
      const o = oku(), metin = oyunMetni(w, o), oynandi = o.durum !== "gosterildi";
      oyunTusu = null;
      app.innerHTML = `<div class="oyun oyun-son">${back}
        <h1 tabindex="-1">${o.durum === "bildi" ? (o.t.length === 1 ? "İlk denemede bildin! 🎉" : `${o.t.length} denemede bildin 🎉`) : oynandi ? "Bu sefer olmadı, yarın yine dene" : "Bugünün kelimesi"}</h1>
        ${o.t.length ? `<div class="izgara kucuk">${o.t.map((t, r) => `<div class="satirk${simdi && r === o.t.length - 1 ? " donen" : ""}">${renkle(t, c).map((x, i) => kutucuk(t[i], x)).join("")}</div>`).join("")}</div>` : ""}
        <section class="oyun-kart bitti">${kelimeAcik(w)}</section>
        ${haberSatiri(w.artikkel, w.tittel_tr, "Kelimenin geçtiği haber")}
        ${oynandi ? `<div class="paylas"><span>Sonucunu gönder. Kelime görünmez, yalnızca renkler gider.</span><a class="btn wa" href="${esc("https://wa.me/?text=" + encodeURIComponent(metin + "\n" + oyunUrl()))}" target="_blank" rel="noopener">WhatsApp</a><button class="btn alt" data-oyunpay>Paylaş</button></div>` : ""}
        <p class="muted oyun-yarin">Gece yarısından sonra yeni bir kelime gelir.</p></div>`;
      const p = el("[data-oyunpay]");
      if (p) p.onclick = () => metinPaylas(metin, oyunUrl());
      if (simdi) { kaydiran.scrollTo({ top: 0, behavior: "instant" }); el("h1").focus({ preventScroll: true }); }
    }
  }
  document.addEventListener("keydown", e => {
    if (!oyunTusu || !app.querySelector(".klavye") || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
    const ozel = { Enter: "+", Backspace: "-", Delete: "-", ArrowLeft: "<", ArrowRight: ">" }[e.key];
    if (e.key === "Enter" && e.target.closest("a, button:not(.kutu)")) return; // odaktaki düğme kendi işini yapsın
    const h = ozel || (e.key.length === 1 ? e.key.toLocaleUpperCase("nb").replace("İ", "I") : "");
    if (ozel || /^[A-ZÆØÅ]$/.test(h)) { e.preventDefault(); oyunTusu(h); }
  });

  // ---------- isim araması: «Kaç adaşın var?» ----------
  // data/isim.json: SSB'nin sayıları (scripts/isim.py). Arama cihazda yapılır; yazılan isim adrese, sayaca ya da başka bir yere yazılmaz.
  const isimUrl = () => new URL("h/isim.html", DG_SITE).href;
  const TR_HARF = { "ç": "c", "ş": "s", "ğ": "g", "ı": "i", "ü": "u" };
  // SSB'nin yazışı. ö orada ø ya da o olur; ø, æ, å olduğu gibi kalır.
  const ssbYaz = (s, o) => s.replace(/[İI]/g, "i").toLowerCase().normalize("NFC").replace(/[çşğıü]/g, c => TR_HARF[c]).replace(/ö/g, o).replace(/ä/g, "æ")
    .replace(/[^æøå]/g, c => c.normalize("NFD").replace(/\p{M}/gu, "")).toUpperCase();
  const basHarf = (s, dil) => s.toLocaleLowerCase(dil).replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase(dil));
  const isimToplam = v => (v[0] || 0) + (v[1] || 0) + (v[2] || 0);
  function isimBul(veri, yazilan) { // { ad, kayit, v, benzer } ya da { ad, yok }
    if (!veri.grup) { // aynı adın değişik yazılışları: Ozlem, Øzlem
      veri.grup = new Map();
      for (const k in veri.adlar) { const g = sade(k).trim(); veri.grup.set(g, [...(veri.grup.get(g) || []), k]); }
    }
    const ad = basHarf(yazilan, /[çşğıöüİ]/i.test(yazilan) ? "tr" : "nb");
    const tam = [...new Set([ssbYaz(yazilan, "ø"), ssbYaz(yazilan, "o")])];
    const cok = l => l.sort((a, b) => isimToplam(veri.adlar[b]) - isimToplam(veri.adlar[a]));
    const grup = cok((veri.grup.get(sade(yazilan).trim()) || []).slice()), k = cok(tam.filter(x => veri.adlar[x]))[0] || grup[0];
    if (!k) return { ad, yok: tam.every(x => veri.yok.includes(x)) };
    return { ad, k, v: veri.adlar[k], benzer: grup.filter(x => x !== k) };
  }
  // Çoktan aza: [[sayı, "erkeğin adı", önceki sayı, önceki yıl], …]
  const isimSatirlari = (veri, v) => ["kadının adı", "erkeğin adı", "kişinin soyadı"].map((ne, i) => [v[i] || 0, ne, v[i + 3] || 0, i < 2 ? veri.once.ad : veri.once.soyad]).filter(x => x[0]).sort((a, b) => b[0] - a[0]);
  function isimSonucu(veri, x) {
    if (!x.k) return `<section class="isim-sonuc"><h2>${esc(x.ad)}</h2>${x.yok
      ? `<p><b>Norveç'te çok nadir bir isim.</b> SSB'nin aramasında çıkmıyor; bu, onu en fazla 3 kişinin taşıdığı anlamına gelir.</p>`
      : `<p>Bu isim listemizde yok. Yazılışını bir kontrol et. Doğruysa Norveç'te büyük ihtimalle 200'den az kişide var.</p>`}</section>`;
    const [ilk, ...diger] = isimSatirlari(veri, x.v), kayit = basHarf(x.k, "nb");
    const once = s => s[2] ? ` <span class="muted">${s[3]} sonunda ${sayi(s[2])} kişiydi.</span>` : "";
    return `<section class="isim-sonuc"><p class="isim-buyuk"><b>${sayi(ilk[0])}</b> ${ilk[1]} <strong>${esc(x.ad)}</strong></p>
      ${ilk[2] ? `<p>${once(ilk)}</p>` : ""}
      ${diger.length ? `<ul>${diger.map(s => `<li><b>${sayi(s[0])}</b> ${s[1]} ${esc(x.ad)}.${once(s)}</li>`).join("")}</ul>` : ""}
      ${kayit !== x.ad ? `<p class="muted">SSB'nin listesinde «${esc(kayit)}» diye geçiyor.</p>` : ""}
      ${x.benzer.length ? `<p><span class="muted">Başka yazılışlar:</span> ${x.benzer.slice(0, 4).map(b => { const s = isimSatirlari(veri, veri.adlar[b])[0]; return `${sayi(s[0])} ${s[1]} ${esc(basHarf(b, "nb"))}`; }).join(", ")}.</p>` : ""}</section>`;
  }
  function isimKur(kutu) {
    kutu.innerHTML = `<form class="isim-form"><label for="isim-ad">Bir ad ya da soyadı yaz</label><div><input id="isim-ad" type="text" maxlength="60" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="search"><button class="btn">Bul</button></div></form>
      <div class="isim-ornek" role="group" aria-label="Örnek isimler">${["Mehmet", "Ayşe", "Özlem", "Yılmaz"].map(a => `<button type="button" class="chip" data-ornek>${a}</button>`).join("")}</div>
      <div class="isim-cevap" role="status"></div>
      <p class="muted isim-not">Sen paylaşmadıkça yazdığın isim cihazından çıkmaz, saklanmaz.</p>`;
    const el = s => kutu.querySelector(s), giris = el("input"), cevap = el(".isim-cevap");
    const indir = () => getJSON("data/isim.json");
    indir().catch(() => {}); // önceden insin, cevap hemen gelsin
    let paylasilan = "";
    async function bul() {
      const yazilan = giris.value.replace(/[^\p{L}\p{M}\s'-]/gu, " ").replace(/\s+/g, " ").trim();
      if (!yazilan) { giris.focus(); return; }
      let veri;
      try { veri = await indir(); } catch (e) { cevap.innerHTML = `<p>İsim listesi yüklenemedi. İnternetini kontrol edip yeniden dene.</p>`; return; }
      const butun = isimBul(veri, yazilan), parcalar = yazilan.split(/[\s-]+/).filter(Boolean);
      const l = butun.k || parcalar.length < 2 ? [butun] : [...new Set(parcalar)].slice(0, 4).map(p => isimBul(veri, p));
      const bulunan = l.filter(x => x.k);
      paylasilan = bulunan.length ? `Norveç'te ${bulunan.map(x => { const s = isimSatirlari(veri, x.v)[0]; return `${sayi(s[0])} ${s[1]} ${x.ad}`; }).join(", ")}. Senin kaç adaşın var?` : "Norveç'te kaç adaşın var? Adını yaz, gör.";
      cevap.innerHTML = l.map(x => isimSonucu(veri, x)).join("") +
        `<p class="muted isim-not">${veri.yil} sonu. Kaynak: <a href="https://www.ssb.no/navn" target="_blank" rel="noopener">SSB ↗</a> (CC BY 4.0). Birden fazla adı olanların yalnızca ilk adı sayılır.</p>
        <div class="paylas"><span>Arkadaşın da kendi adına baksın</span><a class="btn wa" href="${esc("https://wa.me/?text=" + encodeURIComponent(paylasilan + "\n" + isimUrl()))}" target="_blank" rel="noopener">WhatsApp</a><button type="button" class="btn alt" data-isimpay>Paylaş</button></div>`;
    }
    el("form").onsubmit = e => { e.preventDefault(); giris.blur(); bul(); }; // klavye kapansın, sonuç görünsün
    kutu.addEventListener("click", e => {
      const o = e.target.closest("[data-ornek]");
      if (o) { giris.value = o.textContent; bul(); }
      if (e.target.closest("[data-isimpay]")) metinPaylas(paylasilan, isimUrl());
    });
  }
  function renderIsim() {
    app.innerHTML = back + `<div class="sechead"><h1>👤 Norveç'te kaç adaşın var?</h1><p class="muted">Kendi adını, soyadını ya da bir arkadaşının adını ara.</p></div><div class="isim"></div>`;
    isimKur(app.querySelector(".isim"));
  }

  // ---------- günün 3 sorusu ----------
  // Sabah güncellemesinin haberlerinden, her bölgeden bir soru; öğlen ve akşam eklenenler soruları değiştirmez.
  // Cevaplar yalnızca bu cihazda: { gun, ids: haberler, c: { haber: şık }, i: kaçıncı soruda }.
  const SORU = "dg-uc-soru";
  function karma(s) { let h = 2166136261; for (const x of s) h = Math.imul(h ^ x.codePointAt(0), 16777619); return h >>> 0; }
  function gununSorulari(is) {
    const hepsi = (is.artikler || []).filter(a => a.quiz), ilk = hepsi.map(a => a.eklendi).sort((a, b) => new Date(a) - new Date(b))[0];
    const sabah = hepsi.filter(a => a.eklendi === ilk).sort((a, b) => karma(a.id) - karma(b.id));
    const hafif = sabah.filter(a => !["krig", "krim"].includes(a.tema)), havuz = hafif.length >= 3 ? hafif : sabah;
    const sec = SECTIONS.map(s => havuz.find(a => a.seksjon === s.key)).filter(Boolean);
    return [...sec, ...havuz.filter(a => !sec.includes(a))].slice(0, 3);
  }
  function soruAl(gun, l) {
    const s = bellek.al(SORU), ids = l.map(a => a.id);
    return s.gun === gun && s.c && String(s.ids) === String(ids) ? s : { gun, ids, c: {}, i: 0 };
  }
  const soruDogru = (s, l) => l.filter(a => s.c[a.id] === a.quiz.riktig).length;
  function soruKarti(gun, l) {
    const s = soruAl(gun, l), bitti = s.i >= l.length;
    return `<a class="soru-kart" href="#/gunun-sorulari"><small>🎯 Günün ${l.length} sorusu</small><b>${bitti ? `${l.length} sorudan ${soruDogru(s, l)} doğru` : "Haberleri ne kadar biliyorsun?"}</b>
      <span>${bitti ? "Cevaplarına ve haberlere bak" : s.i || Object.keys(s.c).length ? "Kaldığın yerden devam et" : `${trShort(gun)} haberlerinden, bir dakika sürer`}</span></a>`;
  }
  async function renderSorular() {
    const is = await getIssue((await getIndex()).latest), l = gununSorulari(is), s = soruAl(is.dato, l);
    if (!l.length) { app.innerHTML = back + `<h1>🎯 Günün soruları</h1><p>Bugünün soruları henüz hazır değil.</p>`; return; }
    const yaz = () => { try { localStorage.setItem(SORU, JSON.stringify(s)); } catch (e) { /* gizli sekme */ } };
    const bas = back + `<div class="sechead"><div class="issue-date">${esc(trShort(is.dato))}</div><h1>🎯 Günün ${l.length} sorusu</h1></div>`;
    function ciz() {
      if (s.i >= l.length) { bitti(); return; }
      const a = l[s.i], q = a.quiz, k = s.c[a.id], cevapli = k != null;
      // Şıkların yeri her soruda sabit ama karışık (dosyalarda doğru cevap çoğunlukla ortada)
      const sira = q.svar.map((_, i) => i).sort((x, y) => karma(a.id + x) - karma(a.id + y));
      app.innerHTML = `${bas}<div class="quiz-box"><div class="muted">Soru ${s.i + 1} / ${l.length}</div>
        <div class="progress"><i style="width:${(s.i + (cevapli ? 1 : 0)) / l.length * 100}%"></i></div>
        <div class="q" tabindex="-1">${esc(q.q)}</div>
        <div class="opts">${sira.map(i => `<button class="opt${cevapli && i === q.riktig ? " right" : cevapli && i === k ? " wrong" : ""}" data-k="${i}"${cevapli ? " disabled" : ""}>${esc(q.svar[i])}</button>`).join("")}</div>
        <div class="feedback" role="status">${cevapli ? `<b class="s-cevap">${k === q.riktig ? "✅ Doğru!" : "Olmadı, doğrusu yeşil olan."}</b>
          <button class="btn" data-sonraki>${s.i + 1 < l.length ? "Sonraki soru" : "Sonucu gör"}</button>${haberSatiri(a.id, a.tittel_tr, "İlgili haber")}` : ""}</div></div>`;
      app.querySelectorAll("[data-k]").forEach(b => { b.onclick = () => { s.c[a.id] = Number(b.dataset.k); yaz(); ciz(); app.querySelector("[data-sonraki]").focus({ preventScroll: true }); }; });
      const git = app.querySelector("[data-sonraki]");
      if (git) git.onclick = () => { s.i++; yaz(); ciz(); kaydiran.scrollTo({ top: 0, behavior: "instant" }); app.querySelector(".q").focus({ preventScroll: true }); };
    }
    function bitti() {
      const d = soruDogru(s, l);
      app.innerHTML = `${bas}<div class="quiz-box"><div class="q" tabindex="-1">${d === l.length ? "Hepsini bildin! 👏" : d ? `${l.length} sorudan ${d} doğru 👍` : "Bugünküler zordu, haberlere bir bak"}</div>
        <ul class="s-liste">${l.map(a => { const ok = s.c[a.id] === a.quiz.riktig; return `<li><span aria-label="${ok ? "Doğru" : "Yanlış"}" role="img" class="${ok ? "ok" : ""}">${ok ? "✓" : "✗"}</span><div>${esc(a.quiz.q)}<b>${esc(a.quiz.svar[a.quiz.riktig])}</b><a href="#/haber/${esc(a.id)}">Haberi oku</a></div></li>`; }).join("")}</ul>
        <p class="muted">Yeni sorular her sabah gelir.</p></div>
        <div class="cta"><a class="btn alt" href="#/quiz">Haftalık quize geç</a></div>`;
    }
    ciz();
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
      if (a.quiz) qs.push({ q: a.quiz.q, svar: a.quiz.svar, riktig: a.quiz.riktig, kind: "haber", haber: a });
      for (const w of a.ord || []) weekWords.push({ ...w, haber: a });
    }
    const pool = [...new Set(allWords.map(w => w.tr))];
    for (const w of shuffle(weekWords).slice(0, 8)) {
      const wrong = shuffle(pool.filter(t => t !== w.tr)).slice(0, 2);
      if (wrong.length < 2) continue;
      const opts = shuffle([w.tr, ...wrong]);
      qs.push({ q: `«${label(w)}» ne demek?`, svar: opts, riktig: opts.indexOf(w.tr), kind: "kelime", ref: "«" + highlight(w.setning, w.form) + "»", haber: w.haber });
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
        fb.innerHTML = `${ok ? "✅ Doğru!" : "❌ Yanlış."} ${q.ref ? `<span class="muted">Cümle: ${q.ref}</span>` : ""}<br>
          <button class="btn" id="next">${i + 1 < questions.length ? "Sonraki →" : "Sonucu gör"}</button>
          ${haberSatiri(q.haber.id, q.haber.tittel_tr, "İlgili haber")}`;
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
      <p><b>Dagens Gündem</b>, Norveç'te yaşayan Türkçe konuşanlar için yarı Türkçe yarı Norveççe bir haber sitesidir. Amaç: Norveç, Agder (Arendal, Grimstad, Lillesand, Kristiansand, Tvedestrand, Risør ve çevresi) ve dünya gündemini takip etmek, Norveçlilerle bu konularda sohbet edebilmek ve bu arada Norveççeyi geliştirmek.</p>
      <h2>Nasıl kullanılır?</h2>
      <ul><li><b>Haberler</b>: bütün haberler tek akışta. Son güncellemede eklenenler en üstte, önceki güncellemeler altında. Haberin üstündeki saat, orijinal haberin yayınlandığı saattir. Üstteki düğmelerle Norveç, Agder ya da Dünya haberlerini süzebilirsin.</li><li><b>Habere dokununca</b>: Türkçe özet, arka plan (Bakgrunn), basit Norveççe metin, önemli kelimeler ve orijinal haberin linki açılır. En altta ilgili ya da sıradaki haberler durur. Geri dönünce kaldığın yerden devam edersin.</li><li><b>Günün dosyası</b>: haftada birkaç kez bir haberi uzun ve ayrıntılı anlatırız. Haberlerin arasında bulursun; eskileri Öğren sayfasında, «Günün dosyası» altında birikir.</li><li><b>Bu beni nasıl etkiler?</b>: hak, para ve iş haberlerinde kısa soru ve cevaplar; ne değişiyor, ne zaman başlıyor, nereye başvurulur. Bilgiler resmi kaynaklardan alınır.</li><li><b>Haftanın köşe yazısı</b>: her pazar Norveç basınındaki görüş yazılarından birini seçer, Türkçe ve basit Norveççe özetleriz. Yazarın adı ve yazının aslı her zaman verilir. Görüşler yazara aittir, sitenin görüşü değildir. Eskileri Öğren sayfasında, «Köşe yazıları» altında.</li><li><b>Småprat</b> (Norveççede «havadan sudan sohbet»): Norveçlilerle bugün konuşabileceğin konular ve hazır cümleler. Üstteki düğmelerle önceki günlerin konularına ve hiç eskimeyen konulara («Her zaman») geçersin; başlığa dokununca cümleler açılır.</li><li><b>Günün kelimesi</b>: haberlerimizden seçilen Norveççe kelimeyi 6 denemede bulursun. Yeşil harfin yeri doğrudur, sarı harf kelimede başka yerdedir, gri harf kelimede yoktur. Bir kutuya dokunup harfi oraya yazabilirsin. İpucu alabilir ya da kelimeyi doğrudan gösterebilirsin. Her gece yeni bir kelime gelir.</li><li><b>Günün 3 sorusu</b>: o günün haberlerinden bir dakikalık küçük quiz.</li><li><b>Tarihte bugün</b>: aynı tarihte geçmişte neler olmuş? Her gün çoğu Norveç'ten birkaç olay, Türkçe ve basit Norveççe. Haberlerin arasında ve Öğren sayfasında; önceki günler de orada.</li><li><b>Rakamlarla Norveç</b>: rakamlarla anlatılan haberler; büyük bir sayı, grafikler ve tablolar, bazen de kendi aramanı yapabileceğin bir kutu. Kutulara yazdıkların cihazından çıkmaz, saklanmaz. Bu haberler Öğren sayfasında, «Rakamlarla Norveç» altında kalır. Kaynak her haberin altında yazar; çoğu, Norveç İstatistik Kurumu (SSB).</li><li><b>Almanak</b>: yılın son günlerinde geride kalan yılı bölüm bölüm anlatırız: Norveç, hayatımızı etkileyen kurallar, Agder, spor ve son gün bütün yıl. Fotoğraflarla, Türkçe ve basit Norveççe. Öğren sayfasında kalır.</li><li><b>Öğren</b>: günün kelimesi, günün 3 sorusu, tarihte bugün, rakamlarla Norveç, günün dosyaları, köşe yazıları, haftalık quiz, kelime arşivi ve kendi kelime listen.</li><li><b>Keşfet</b>: Haberler sayfasının üstündeki 🔍 düğmesi. Eski yeni bütün haberlerde kelime, konu, yer ya da kişi adıyla ararsın; istersen gün de seçersin.</li><li><b>Paylaş</b>: haberin üstündeki ya da altındaki düğmeyle haberi arkadaşlarına gönderirsin.</li></ul>
      <h2>Kelimeler</h2>
      <p>İsimlerin artikeli parantez içinde (ör. <i>sluttpakke (en)</i>), fiiller «å» ile yazılır ve arşivde ayrı bölümde durur. Kelimeye dokununca Türkçesi açılır. Kelimenin haberde geçtiği cümlede kelime kalın yazılır.</p>
      <h2>Ne zaman yenilenir?</h2>
      <p>Haberler gün içinde eklenir; son güncelleme saati Haberler sayfasının başında yazar. Småprat konuları her sabah yenilenir. Önemli bir gelişme olursa ilgili haber güncellenir ve «Güncellendi» etiketi alır.</p>
      <h2>Kelime listem</h2>
      <p><b>Kartlarla çalış</b>: karta bakarsın, anlamını hatırlamaya çalışırsın, sonra ne kadar bildiğini seçersin. «Tekrar» az sonra, «Zor» yarın, «Kolay» birkaç gün sonra yeniden sorar; bildikçe ara uzar. «Öğrendim, bir daha sorma» dediğin kelime listende kalır, istersen oradan yeniden sordurursun. Öğren sekmesindeki sayı, bugün sorulacak kelimelerin sayısıdır.</p>
      <p>Eklediğin kelimeler kendi telefonunda/tarayıcında saklanır. Tarayıcı verilerini silersen liste de silinir. Listeyi başka bir cihaza geçirmek için Kelime listem sayfasındaki <b>Listemi taşı</b> düğmesine bas: bir kod alırsın, öteki cihazda yazarsın. İki cihazın kelimeleri birleşir, hiçbiri silinmez. Kod alırsan yalnızca kelimelerin listesi ve ne zaman sorulacakları internete konur, adın ya da başka bir bilgin değil. Kod 1 saat sonra çalışmaz.</p>
      <h2>Bize yaz</h2>
      <p>Bir hata mı gördün, bir önerin mi var? <a href="${esc(yazUrl)}">${esc(POSTA)}</a></p>
      <h2>Sayılar ve gizlilik</h2>
      <p>Site yalnızca toplamları sayar (tanınan botlar sayılmaz): kaç ziyaret oldu, hangi haber kaç kez okundu, hangi anket şıkkı kaç kez seçildi. Ülke, cihazın saat diliminden kabaca tahmin edilir. İsim, kayıt ve çerez yoktur; kimin ne okuduğu ya da ne seçtiği saklanmaz. Ankette verdiğin oy, günün kelimesi ve soru cevapların yalnızca bu cihazda hatırlanır. Sayaçlar Google'ın Firebase hizmetinde durur; her internet bağlantısında olduğu gibi Google bağlantı sırasında IP adresini görür, biz görmeyiz. Tarayıcında «Beni izleme» açıksa ziyaretin sayılmaz. <a href="#/sayilar">Site istatistikleri</a></p>
      <h2>Telif ve görseller</h2>
      <p>Haber metinleri kopyalanmaz. Özetler kendi sözlerimizle yazılır ve her zaman orijinal habere link verilir. Kelime arşivindeki örnek cümleler ve köşe yazılarındaki alıntılar kısadır, kaynağı yanında yazar. Abonelik gerektiren haberler sadece kısa bilgi ve link olarak verilir. Haber sitelerinin fotoğrafları kullanılmaz; görseller sitenin kendi çizimleri ya da serbest lisanslı Wikimedia Commons fotoğraflarıdır. Fotoğraf olmayan haberlerdeki çizimler yapay zekâ ile hazırlanmıştır; konuyu anlatır, haberdeki olayı ya da kişileri göstermez.</p>
      <h2>Kaynaklar</h2>
      <p>NRK (Agder dahil), VG, Agderposten, Grimstad Adressetidende, Lillesands-Posten, Fædrelandsvennen, Tvedestrandsposten, Aust Agder Blad ve diğer açık haber siteleri; ayrıca UDI, NAV, IMDi ve belediyeler gibi resmi kurumlar. Kural ve haklarla ilgili haberler genel bilgidir; kendi durumun için resmi sayfaya bak. Her haberin altında orijinaline link vardır.</p>
      <h2>İpucu</h2>
      <p>Siteyi telefonunun ana ekranına ekleyebilirsin; uygulama gibi açılır. Mağazadan bir şey indirmen gerekmez.</p>${telefon && !uygulamada ? `<button class="btn" data-ekle>Telefonuma ekle</button>` : ""}</div>`;
  }

  // ---------- telefona uygulama gibi ekleme ----------
  // Telefondan giren herkes akışta («Hepsi») 4. haberden sonra bir kart görür. × ile kapatan 60 gün görmez;
  // ekleyen ve ana ekrandan açan hiç görmez. Hakkında sayfasındaki düğme her zaman aynı adımları açar.
  // Alttaki sabit kutu yalnızca eski adreste «Ekle»ye basıp gelene çıkar; o açılışta akıştaki kart çıkmaz.
  const EKLE = "dg-ekle";
  const telefon = ios || /Android/.test(ua);
  const icTarayici = /FBAN|FBAV|FB_IAB|Instagram|; wv\)/.test(ua); // Facebook, Instagram gibi uygulamaların içi: buradan eklenemez
  let yukle = null; // Android: tarayıcının hazır ekleme penceresi
  addEventListener("beforeinstallprompt", e => { if (telefon) { e.preventDefault(); yukle = e; } });
  addEventListener("appinstalled", () => { yukle = null; eklendi(); });
  const ekleGerek = () => { const b = bellek.al(EKLE); return telefon && !uygulamada && !b.eklendi && Date.now() - (b.kapandi || 0) >= 60 * 864e5; };
  function ekleKarti() {
    return ekleIstendi || !ekleGerek() ? "" : `<section class="ekle-kart" aria-label="Telefonuna ekle"><img src="assets/icon-180.png" alt="" width="60" height="60">
      <div><b>Dagens Gündem’i telefonuna ekle</b><span>Uygulama gibi açılır, haberler tek dokunuşta. Ücretsiz, mağazadan indirmek yok.</span><button class="btn" data-ekle>Telefonuma ekle</button></div>
      <button class="ek-x" data-ekle-kapat aria-label="Kapat">×</button></section>`;
  }
  function kutuKapat() { document.querySelectorAll(".ekle").forEach(x => x.remove()); document.body.classList.remove("ekle-var"); }
  function ekleKapat() { ekleIstendi = false; kutuKapat(); document.querySelectorAll(".ekle-kart").forEach(x => x.remove()); }
  function eklendi() { bellek.yaz(EKLE, "eklendi", 1); ekleKapat(); }
  function ekleErtele() { bellek.yaz(EKLE, "kapandi", Date.now()); ekleKapat(); }
  const paylasIkon = `<svg class="ek-pay" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4 4 4M8 10H5v11h14V10h-3"/></svg>`;
  function ekleAdimlari() {
    const no = t => `<small>Norveççe telefonda: <span lang="nb">«${t}»</span></small>`;
    if (icTarayici) return [`Ekranın köşesindeki <b>•••</b> ya da <b>⋮</b> düğmesine dokun.`,
      `<b>Tarayıcıda aç</b>’ı seç. Sayfa ${ios ? "Safari’de" : "Chrome’da"} açılır.${no("Åpne i nettleser")}`,
      `Orada <b>Telefonuma ekle</b> düğmesine bas.<small>Sayfanın en altında: «Hakkında ve kaynaklar», sonra «Telefonuma ekle»</small>`];
    if (ios) return [/CriOS/.test(ua) ? `Adres çubuğunun yanındaki paylaş düğmesine ${paylasIkon} dokun.`
        : `Paylaş düğmesine ${paylasIkon} dokun. Göremiyorsan önce <b>•••</b> düğmesine, sonra <b>Paylaş</b>’a dokun.${no("Del")}`,
      `Listeyi aşağı kaydır, <b>Ana Ekrana Ekle</b>’yi seç.${no("Legg til på Hjem-skjerm")}`,
      `Sağ üstteki <b>Ekle</b>’ye dokun.${no("Legg til")}`];
    return [`Tarayıcının menü düğmesine dokun: <b>⋮</b> ya da <b>☰</b>.`,
      `<b>Ana ekrana ekle</b>’yi ya da <b>Uygulamayı yükle</b>’yi seç.${no("Legg til på start…")}`,
      `Çıkan pencerede onayla.`];
  }
  async function ekleBaslat() {
    if (eskiAdres) { location.href = DG_SITE + "?ekle"; return; } // ana ekrana yeni adres eklensin; orada kart hemen çıkar
    if (yukle) {
      const e = yukle; yukle = null; // tarayıcı bu pencereyi yalnızca bir kez açtırır
      e.prompt();
      if ((await e.userChoice).outcome === "accepted") eklendi(); else ekleErtele();
      return;
    }
    ekleIstendi = false; kutuKapat(); // akıştaki kart durur: adımlara dönüp yeniden bakabilsin
    const d = document.createElement("dialog");
    d.className = "ekle-adim"; d.setAttribute("aria-labelledby", "ekle-b");
    d.innerHTML = `<h2 id="ekle-b">Telefonuna ekle</h2><ol>${ekleAdimlari().map(x => `<li><div>${x}</div></li>`).join("")}</ol>
      ${ios && listem.all().length ? `<p class="muted">Kelime listeni uygulamaya geçirmek için: burada <b>Öğren → Kelime listem → Listemi taşı</b> ile kod al, uygulamada aynı yerde kodu yaz.</p>` : ""}
      <div class="ek-alt">${icTarayici ? "" : `<button class="btn" data-ekledim>Ekledim</button>`}<button class="btn alt" data-kapat>Kapat</button></div>`;
    d.onclick = x => {
      if (x.target.closest("[data-ekledim]")) eklendi();
      if (x.target === d || x.target.closest("button")) d.close();
    };
    d.onclose = () => d.remove();
    document.body.appendChild(d); d.showModal();
  }
  let ekleT;
  let ekleIstendi = new URLSearchParams(location.search).has("ekle"); // eski adresteki «Ekle» düğmesinden geldi
  function ekleBak(r) { // her sayfa değişiminde
    clearTimeout(ekleT); kutuKapat();
    document.querySelectorAll(".ekle-adim").forEach(d => d.close());
    if (!ekleIstendi || !telefon || uygulamada || r === "haber" || r === "hakkinda" || bellek.al(EKLE).eklendi) return;
    ekleT = setTimeout(() => {
      const k = document.createElement("section");
      k.className = "ekle"; k.setAttribute("aria-label", "Telefonuna ekle");
      k.innerHTML = `<img src="assets/icon-180.png" alt="" width="48" height="48"><div><b>Uygulama gibi aç</b><span>Dagens Gündem ana ekranında dursun.</span></div>
        <button class="btn" data-ekle>Ekle</button><button class="ek-x" data-ekle-kapat aria-label="Kapat">×</button>`;
      document.body.appendChild(k); document.body.classList.add("ekle-var");
    }, 1500);
  }
  document.addEventListener("click", e => { if (e.target.closest("[data-ekle]")) ekleBaslat(); else if (e.target.closest("[data-ekle-kapat]")) ekleErtele(); });

  // ---------- eski adreste küçük «yeni adresimiz» notu ----------
  // Kimse zorla yönlendirilmez. Ana ekrandan açan görmez: orada her şey aynen çalışır.
  const ADRES = "dg-adres";
  function adresNotu() {
    if (!eskiAdres || uygulamada || bellek.al(ADRES).kapandi || document.querySelector(".adres")) return;
    const n = document.createElement("aside");
    n.className = "adres"; n.setAttribute("aria-label", "Yeni adresimiz");
    n.innerHTML = `<p><b>Yeni adresimiz:</b> <a href="${esc(DG_SITE)}">${esc(new URL(DG_SITE).host)}</a>
      <small>Burası da açık kalıyor.${listem.all().length ? ` Kelime listeni taşımak için: <a href="#/listem">Listem</a>` : ""}</small></p><button class="ek-x" aria-label="Kapat">×</button>`;
    n.querySelector("button").onclick = () => { bellek.yaz(ADRES, "kapandi", Date.now()); n.remove(); };
    app.before(n);
  }
  adresNotu();

  // ---------- başa dön ----------
  const basa = document.createElement("button");
  basa.className = "basa"; basa.type = "button"; basa.innerHTML = "↑"; basa.title = "Başa dön"; basa.setAttribute("aria-label", "Başa dön");
  basa.onclick = () => kaydiran.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  document.body.appendChild(basa);
  (kabuk || window).addEventListener("scroll", () => basa.classList.toggle("show", sayfaY() > 700), { passive: true });

  // ---------- okurken menüler çekilsin (telefon) ----------
  // Aşağı kaydırınca ya da bir süre dokunulmayınca alt menü ve üstteki yapışkan şerit (düğmeler, «geri dön») gizlenir;
  // yukarı kaydırınca, ekrana dokununca, sayfanın başında ve sonunda geri gelir. Görünüm: style.css «.menusuz».
  const HAREKETSIZ = 4e3, dar = matchMedia("(max-width:759px)"), kok = document.documentElement;
  let capa = 0, bekle = 0, basis = null; // capa: yön değişince ölçünün başladığı yer
  const sonda = () => { const k = kabuk || kok; return sayfaY() + (kabuk ? k.clientHeight : innerHeight) > k.scrollHeight - 8; };
  function gizlenebilir() {
    // Oyunun klavyesi ve kart düğmeleri menünün üstüne dizilidir: orada menü yerinde kalır
    if (!dar.matches || sayfaY() < 120 || sonda() || /^#\/(gunun-kelimesi|listem\/)/.test(location.hash)) return false;
    const s = app.querySelector(".chips, .prat-git, .geribar"); // şerit henüz yukarı yapışmadıysa yerinden oynatma
    return !s || s.getBoundingClientRect().top <= parseFloat(getComputedStyle(s).top) + 1;
  }
  function menuGoster() {
    kok.classList.remove("menusuz"); capa = sayfaY();
    clearTimeout(bekle);
    bekle = setTimeout(() => { if (!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName)) menuGizle(); }, HAREKETSIZ);
  }
  function menuGizle() {
    if (!gizlenebilir()) return;
    clearTimeout(bekle); kok.classList.add("menusuz"); capa = sayfaY();
  }
  kaydiran.addEventListener("scroll", () => {
    const y = sayfaY();
    if (kok.classList.contains("menusuz")) {
      capa = Math.max(capa, y);
      if (capa - y > 12 || y < 120 || sonda()) menuGoster();
    } else {
      capa = Math.min(capa, y);
      if (y - capa > 12) menuGizle();
      if (!kok.classList.contains("menusuz")) { const c = capa; menuGoster(); capa = c; } // kaydırırken süre baştan başlar
    }
  }, { passive: true });
  // Kaydırma pointercancel ile biter; pointerup yalnızca gerçek dokunuşta gelir
  addEventListener("pointerdown", e => { basis = [e.clientX, e.clientY]; if (!kok.classList.contains("menusuz")) menuGoster(); }, { passive: true });
  addEventListener("pointerup", e => {
    // Biraz bekle: gelen menü, aynı dokunuşu üzerine almasın
    if (basis && Math.hypot(e.clientX - basis[0], e.clientY - basis[1]) < 10) setTimeout(menuGoster, 80);
  }, { passive: true });
  document.addEventListener("focusin", e => { if (e.target.closest(".menu, .chips, .prat-git, .geribar")) menuGoster(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) menuGoster(); });
  dar.addEventListener("change", menuGoster);

  // ---------- kaldığın yere dönüş ----------
  // 1) Tarayıcının geri tuşu: linke basılırken sayfadaki yer geçmiş kaydına yazılır, geri gelince okunur.
  // 2) Menü sekmeleri: başka sekmeden gelince o sekmede en son bakılan sayfa, kaldığı yerden açılır.
  //    Aynı sekmeye tekrar basınca: alt sayfadaysa sekmenin ana sayfasına (kaldığı yere), ana sayfadaysa en başa.
  history.scrollRestoration = "manual";
  const OGREN = ["ogren", "gunun-kelimesi", "gunun-sorulari", "quiz", "kelimeler", "listem", "koseler", "tarihte-bugun", "rakamlar", "dosyalar", "maas", "plaka", "isim", "almanak", "hakkinda"];
  const norm = h => (!h || h === "#" ? "#/" : h);
  const parca = h => norm(h).replace(/^#\/?/, "").split("/");
  const sekmeOf = h => { const r = parca(h)[0]; return r === "sohbet" ? "sohbet" : OGREN.includes(r) ? "ogren" : ""; };
  const anaSayfaMi = h => { const [r, arg] = parca(h); return !arg && (!r || r === "sohbet" || r === "ogren" || SECTIONS.some(x => x.route === r)); };
  const sekmeler = {};   // sekme -> { son: hash, ana: hash }
  const depo = {};       // hash -> { y, n, kart, ust, dom }
  let acik = null;       // ekranda çizimi bitmiş sayfanın hash'i
  let donulecek = null;  // sekmeyle dönülen hash: depodaki yerinden açılır
  let nereden = null;    // linke basılan sayfa

  function yerYaz() { // açık sayfanın yerini depoya yazar
    const t = sekmeler[sekmeOf(acik)] || (sekmeler[sekmeOf(acik)] = {});
    t.son = acik;
    if (anaSayfaMi(acik)) t.ana = acik;
    const k = { y: sayfaY(), n: Number(app.dataset.shown) || 0 };
    // Akışta araya yeni haber girse de aynı kart aynı yerde dursun
    const kart = [...app.querySelectorAll("a.fcard")].find(x => x.getBoundingClientRect().bottom > 120);
    if (kart) { k.kart = kart.getAttribute("href"); k.ust = kart.getBoundingClientRect().top; }
    return (depo[acik] = k);
  }
  function sakla() {
    if (!acik) return;
    const k = yerYaz();
    // Yarım kalan quiz, açılmış kelimeler, arama gibi şeyler olduğu gibi saklanır
    if (app.querySelector(".story, .quiz-box, .search, .isim, .flash, .fson, .prat-sat")) { k.dom = document.createDocumentFragment(); k.dom.append(...app.childNodes); }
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
    if (t !== "") return;
    if (yeniHaber || yeniSurum) basaGetir(); else { sonDonus = Date.now(); kontrol(5e3); } // en baştayken Haberler'e basmak yeniler
  }
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#/"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const simdi = norm(location.hash), st = history.state || {};
    if (a.hasAttribute("data-geri")) {
      e.preventDefault();
      if (st.nereden && (kesfetten() || ogrenden() || (anaSayfaMi(st.nereden) && sekmeOf(st.nereden) === ""))) history.back();
      else don((sekmeler[""] || {}).ana || "#/");
      return;
    }
    const menude = a.closest(".menu");
    if (!menude && a.getAttribute("href") === simdi) { e.preventDefault(); basa.onclick(); return; }
    if (!menude || sekmeOf(simdi) !== a.dataset.route || !anaSayfaMi(simdi))
      history.replaceState({ ...st, y: sayfaY(), n: Number(app.dataset.shown) || 0, href: a.getAttribute("href") }, "");
    if (menude) { e.preventDefault(); sekmeyeBas(a.dataset.route); return; }
    nereden = simdi;
  });

  // ---------- açık kalan sayfada yeni haber ya da yeni sürüm var mı ----------
  // iPhone ana ekran uygulaması kapanmaz, uykuya geçer; yenile düğmesi de yoktur. Bu yüzden uygulamaya
  // her dönüşte ve ekranda açıkken birkaç dakikada bir bakılır. Dönüşte ağ geç gelebilir: yeniden denenir.
  let sonKontrol = Date.now(), kontrolde = false;
  let yeniHaber = false; // yeni liste indi ama okur henüz akışın başını görmedi
  let yeniSurum = "";    // sitenin yeni sürümü yayında, sayfa henüz eski
  let sonDonus = 0;      // okurun uygulamaya son dönüşü
  async function tazeJSON(yol) {
    const dur = new AbortController(), t = setTimeout(() => dur.abort(), 10e3); // uykuda kopan istek asılı kalmasın
    try {
      const r = await fetch(`${yol}?t=${Date.now()}`, { cache: "no-store", signal: dur.signal });
      if (!r.ok) throw new Error(yol + " " + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }
  // Yayın sırasında sunucu bir süre eski sayfayı verebilir: bir dakika arayla, en çok üç kez denenir (döngü olmasın).
  function surumDenemesi(v) {
    let d = {}; try { d = JSON.parse(sessionStorage.getItem("dg-surum")) || {}; } catch (e) { return null; }
    if (d.v !== v) return { v, n: 1, t: Date.now() };
    return d.n < 3 && Date.now() - d.t > 60e3 ? { v, n: d.n + 1, t: Date.now() } : null;
  }
  // Sayfayı yeni sürümle açar; okur aynı sayfada, aynı yerde kalır (açılışta yeriAl okur).
  function surumuYukle(basa) {
    const d = surumDenemesi(yeniSurum), hash = norm(location.hash);
    if (!d) { yeniSurum = ""; return false; }
    try {
      if (acik) { const k = yerYaz(); if (basa) { k.y = 0; delete k.kart; } }
      const yerler = {}; Object.keys(depo).forEach(h => { const { dom, ...k } = depo[h]; yerler[h] = k; });
      sessionStorage.setItem("dg-yer", JSON.stringify({ t: Date.now(), hash, sekmeler, yerler, suzgec, yeniHaber: yeniHaber && !basa }));
      sessionStorage.setItem("dg-surum", JSON.stringify(d));
      sessionStorage.setItem("dg-reload", yeniSurum); // index.html'deki script ikinci kez yenilemesin
      sessionStorage.setItem("dg-sayma", "1"); // kendiliğinden yenileme yeni ziyaret değildir
    } catch (e) { yeniSurum = ""; return false; }
    location.replace(`${location.pathname}?v=${yeniSurum}${d.n > 1 ? "&t=" + d.t : ""}${location.hash}`);
    return true;
  }
  function yeriAl() {
    try {
      const k = JSON.parse(sessionStorage.getItem("dg-yer"));
      sessionStorage.removeItem("dg-yer");
      if (!k || Date.now() - k.t > 60e3 || k.hash !== norm(location.hash)) return false;
      Object.assign(sekmeler, k.sekmeler); Object.assign(depo, k.yerler);
      suzgec = k.suzgec; yeniHaber = k.yeniHaber; donulecek = k.hash;
      return true;
    } catch (e) { return false; }
  }
  const akista = () => acik !== null && !!app.querySelector(".chips");
  // Yarım kalan iş (oyun, quiz, kart, yazı yazma) bölünmez; düğme bir sonraki sayfada çıkar.
  const mesgul = () => /^#\/(gunun-kelimesi|gunun-sorulari|quiz|listem\/)/.test(norm(location.hash)) || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName);
  const yarimQuiz = () => Object.values(depo).some(k => k.dom && k.dom.querySelector(".quiz-box"));
  function basaGetir() { if (!(yeniSurum && surumuYukle(true))) { yeniHaber = false; route(); } }
  function yeniDugmesi() {
    const haber = yeniHaber && akista();
    let b = document.querySelector(".yeni");
    if (!b) { b = document.createElement("button"); b.className = "yeni"; document.body.appendChild(b); }
    b.textContent = haber ? "↑ Yeni haberler var" : "↻ Site yenilendi, dokun";
    b.onclick = () => { b.remove(); if (haber) basaGetir(); else surumuYukle(); };
  }
  // Okur uygulamaya yeni döndüyse akış ve sürüm kendiliğinden yenilenir; aşağılardaysa yeri korunur.
  // Ekrana bakıyorsa ya da haber okuyorsa sayfa elinin altından kaymasın diye düğme çıkar.
  function uygula() {
    if (acik === null) { if (!calisiyor) route(); return; } // sayfa çevrimdışı açılamamıştı
    if (mesgul()) return;
    const donus = Date.now() - sonDonus < 45e3, basta = akista() && sayfaY() < 200;
    if (donus && basta && (yeniHaber || yeniSurum) && !(yeniSurum && yarimQuiz())) basaGetir();
    else if (donus && yeniSurum && anaSayfaMi(acik) && !yarimQuiz()) surumuYukle();
    else if (yeniSurum || (yeniHaber && akista())) yeniDugmesi(); // yalnızca haber varsa akışa dönünce (route) bakılır
  }
  async function kontrol(enAz, deneme = 0) {
    if (kontrolde || document.hidden || Date.now() - sonKontrol < enAz) return;
    kontrolde = true;
    let oldu = false;
    try {
      // Önce küçük version.json: akış değişmediyse bütün liste boşuna yeniden inmesin (aylık trafik sınırı).
      const surum = await tazeJSON("version.json").catch(() => null), eski = cache["data/feed.json"];
      const yeni = surum && surum.o && eski && surum.o === eski.oppdatert ? eski : await tazeJSON("data/feed.json");
      oldu = true; sonKontrol = Date.now();
      if (surum && surum.v) yeniSurum = surum.v !== window.DG_V && surumDenemesi(surum.v) ? surum.v : "";
      if (!eski || yeni.oppdatert !== eski.oppdatert) {
        Object.keys(cache).forEach(k => delete cache[k]);
        cache["data/feed.json"] = yeni;
        yeniHaber = true;
      }
    } catch (e) { /* çevrimdışı: eski liste kalsın */ }
    kontrolde = false;
    if (oldu) uygula();
    else if (deneme < 3) setTimeout(() => kontrol(0, deneme + 1), [2e3, 5e3, 15e3][deneme]);
  }
  let sonGun = bugunku();
  function gunDegisti() { // sayfa gece açık kaldıysa yeni günün kelimesi gelsin
    if (document.hidden || sonGun === bugunku()) return;
    sonGun = bugunku();
    if (acik !== null && (["ogren", "gunun-kelimesi", "tarihte-bugun", "almanak"].includes(parca(location.hash)[0]) || (akista() && sayfaY() < 200))) route();
  }
  let gizlendi = 0, sonTik = Date.now();
  function dondu() {
    if (document.hidden) { gizlendi = gizlendi || Date.now(); return; }
    // Kısa bir bakıp dönme (bildirim, klavye) ya da peş peşe gelen olaylar yeni dönüş sayılmaz
    if (gizlendi && Date.now() - gizlendi > 15e3) sonDonus = Date.now();
    gizlendi = 0;
    updateBadge(); gunDegisti(); kontrol(20e3);
  }
  document.addEventListener("visibilitychange", dondu);
  ["pageshow", "focus", "online"].forEach(o => addEventListener(o, dondu)); // iOS bazen yalnızca birini gönderir
  setInterval(() => {
    // iOS uykuda zamanlayıcıyı durdurur: uzun boşluk, okurun yeni döndüğünü gösterir (bu bazen olaylardan önce çalışır)
    const uyandi = Date.now() - sonTik > 90e3; sonTik = Date.now();
    if (document.hidden) return;
    if (uyandi) { sonDonus = Date.now(); gizlendi = 0; }
    gunDegisti(); kontrol(uyandi ? 20e3 : 3 * 60e3);
  }, 30e3);

  // ---------- router ----------
  let calisiyor = false, tekrar = false;
  async function route() {
    if (calisiyor) { tekrar = true; return; } // önceki sayfanın çizimi bitsin, sonra en son adres açılsın
    calisiyor = true;
    const hash = norm(location.hash), [r, arg] = parca(hash);
    sakla();
    let yer = donulecek === hash ? depo[hash] : null;
    // Quizden habere gidip geri gelen, aynı soruda devam etsin (st.y yalnızca geri dönüşte doludur)
    if (!yer && r === "quiz" && (history.state || {}).y != null) yer = depo[hash] || null;
    // Saklanan Småprat sayfası dünden kaldıysa yeniden çizilsin
    if (yer && yer.dom && r === "sohbet") {
      const gun = yer.dom.querySelector("[data-gun]"), son = cache["data/index.json"];
      if (!gun || !son || gun.dataset.gun !== son.latest) yer = null;
    }
    if (yer && yer.dom && r === "tarihte-bugun") { // dünden kalan sayfa saklanmasın
      const tb = yer.dom.querySelector("[data-tb]");
      if (!tb || tb.dataset.tb !== bugunku()) yer = null;
    }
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
    document.querySelector(".foot").hidden = r === "hakkinda" || r === "gunun-kelimesi" || (r === "listem" && !!arg);
    updateBadge(); // gün değişmiş olabilir
    document.querySelectorAll(".yeni").forEach(b => b.remove());
    document.body.classList.toggle("oyunda", r === "gunun-kelimesi");
    delete app.dataset.shown;
    try {
      if (yer && yer.dom && !(r === "listem" && !arg) && r !== "gunun-sorulari") {
        app.replaceChildren(yer.dom);
        app.querySelectorAll("[data-add]").forEach(isaretle);
      }
      else if (r === "haber" || (bolge && arg)) await renderArticle(arg); // #/norge/<id>: eski paylaşılan linkler
      else if (bolge) await renderFeed(r, n);
      else if (r === "sayi" && arg) await renderDay(arg);
      else if (r === "sohbet") await renderSohbet(arg);
      else if (r === "ogren") await renderOgren();
      else if (r === "koseler") await renderKoseler();
      else if (r === "tarihte-bugun") await renderTarihte();
      else if (r === "rakamlar") await renderRakamlar();
      else if (r === "dosyalar") await renderDosyalar();
      else if (r === "almanak") await (arg ? renderAlmanakBolum(arg) : renderAlmanak());
      else if (r === "maas") await renderMaas();
      else if (r === "plaka") await renderPlaka();
      else if (r === "gunun-kelimesi") await renderKelime();
      else if (r === "gunun-sorulari") await renderSorular();
      else if (r === "isim") renderIsim();
      else if (r === "quiz") await renderQuiz();
      else if (r === "kelimeler") await renderWords(arg);
      else if (r === "listem") { if (arg === "kart") renderKart(); else renderListem(); }
      else if (r === "kesfet" || r === "arsiv") await renderKesfet(n); // #/arsiv: eski link
      else if (r === "sayilar") await renderSayilar();
      else if (r === "hakkinda") renderAbout();
      else await renderFeed("", n);
      acik = hash;
      const y = yer ? yer.y : st.y;
      kaydiran.scrollTo({ top: y || 0, behavior: "instant" });
      const bul = href => href && [...app.querySelectorAll("a.fcard")].find(x => x.getAttribute("href") === href);
      if (yer && yer.y > 0) {
        const el = bul(yer.kart);
        if (el) kaydiran.scrollBy({ top: el.getBoundingClientRect().top - yer.ust, behavior: "instant" });
      }
      if (yeniHaber && akista()) { if (sayfaY() < 200) yeniHaber = false; else yeniDugmesi(); } // eski yerine döndü: yeniler yukarıda
      if (yeniSurum && !mesgul()) yeniDugmesi();
      if (st.y != null) {
        history.replaceState(st.nereden ? { nereden: st.nereden } : null, "");
        const el = !yer && bul(st.href);
        if (el) el.focus({ preventScroll: true });
      }
    } catch (e) {
      app.innerHTML = `<p>Bir sorun oldu, sayfayı yenilemeyi dene. <span class="muted">(${esc(e.message)})</span></p>`;
    }
    calisiyor = false;
    menuGoster(); // her sayfa menülerle açılır
    ekleBak((bolge && arg) || (r === "listem" && arg) || r === "gunun-kelimesi" ? "haber" : r); // kart düğmelerinin üstünü kapatmasın
    if (tekrar) { tekrar = false; route(); }
  }
  window.addEventListener("hashchange", route);
  updateBadge();
  // Site yeni açıldığında (tarayıcı son sekmeyi hatırlasa bile) haber akışının başından başla.
  // Sadece tek bir haberin, eski bir günün, günün kelimesinin, almanağın; isim, maaş ya da plaka aracının linki olduğu gibi açılır (paylaşılan linkler).
  const first = location.hash.replace(/^#\/?/, "");
  if (!yeriAl() && !/^(haber|norge|agder|verden)\/.+/.test(first) && !/^sayi\//.test(first) && !/^almanak(\/|$)/.test(first) && !["gunun-kelimesi", "isim", "maas", "plaka"].includes(first)) {
    history.replaceState(null, "", location.pathname + location.search);
  }
  route();
})();
