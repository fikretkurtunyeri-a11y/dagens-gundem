# Dagens Gündem – editoryal kurallar ve günlük rutin

Site: https://fikretkurtunyeri-a11y.github.io/dagens-gundem/ (GitHub Pages, `main` dalının kökünden yayınlanır).
Okur: Fikret (Arendal'da yaşıyor, Norveççe öğreniyor) ve Türk arkadaşları. Kullanıcıyla her zaman **Türkçe** konuş.
Kullanıcı teknik iş yapmaz: git, commit, push, yayın tamamen Claude'da.

## Yapı
- `data/issues/YYYY-MM-DD.json` – günün sayısı (tek kaynak). Şema için en son sayıya bak.
- `scripts/build.py` – sayıları doğrular, `data/index.json` ve `data/words.json` (kelime arşivi) üretir. Her değişiklikten sonra çalıştır.
- `index.html`, `assets/` – statik uygulama. Tek menü (mobilde altta sabit, masaüstünde üstte): Bugün `#/` (kısa manşet sayfası), Norveç `#/norge`, Øst-Agder `#/agder`, Dünya `#/verden`, Sohbet `#/sohbet`, Öğren `#/ogren` (altında `#/quiz`, `#/kelimeler`, `#/listem`, `#/arsiv`, `#/hakkinda`). Haber linki: `#/<bölüm>/<id>`. Eski sayı: `#/sayi/<tarih>`. Site ilk açılışta her zaman Bugün ile başlar; yalnızca haber linkleri (`#/<bölüm>/<id>`) ve `#/sayi/` olduğu gibi açılır. `manifest.webmanifest` start_url = kök.
- Logo: Fikret'in verdiği görsel birebir, hiç değiştirilmeden (gri arka plan ve yazı dahil): `assets/logo-original.png`; `assets/logo-sm.png` aynı görselin küçültülmüş kopyası. Logoyu yeniden çizme, kırpma, şeffaflaştırma; `assets/icon-180.png` telefon simgesi. Bütün haber görselleri aynı boyutta (büyük «hero» görsel yok).
- Önbellek: `scripts/build.py` CSS/JS/logo için içerik hash'i üretir, `index.html`'deki `?v=` ve `DG_V` değerlerini ve `version.json`'u otomatik yazar. Eski sayfa açılırsa küçük script yeni sürümü yükler (iPhone Chrome eski sayfayı tutuyordu). Elle `?v` değiştirmeye gerek yok; sadece build'i çalıştır.
- Haftalık quiz otomatik: o ISO haftasındaki sayıların `quiz` soruları + kelime soruları. Ayrı dosya yok.

## Her sabahki rutin (Europe/Oslo, ~06:00)
1. Kaynakları oku (önce ücretsizler):
   - NRK RSS: `https://www.nrk.no/toppsaker.rss`, `https://www.nrk.no/sorlandet/toppsaker.rss`, `https://www.nrk.no/urix/toppsaker.rss`
   - Agderposten `https://www.agderposten.no/`, Grimstad Adressetidende `https://www.gat.no/`, Lillesands-Posten `https://www.lp.no/` (hepsi Amedia). Açık/abone ayrımı için makale HTML'indeki `"accessLevel"` değerine bak: `"Paid"` ise abone haberi. NTB haberleri genelde açıktır.
   - Abone haberi önemliyse: makale **kopyalanmaz/okunmaya çalışılmaz**; sadece başlık + link, `"abonnement": true`, özet yalnızca açık kaynaklardaki bilgiden.
2. Yeni `data/issues/<bugün>.json` yaz. `nummer` = önceki + 1. Hedef: Norge 3–4, yerel 3–4, Verden 2–3, `prat` 3–5 konu.
   - **Yerel bölüm = Øst-Agder** (JSON'da `"seksjon": "agder"` kalır, sitede «Øst-Agder» yazar). Öncelik: Arendal, Grimstad, Lillesand; sonra Tvedestrand, Risør, Froland, Birkenes, Åmli, Gjerstad, Vegårshei. Kristiansand/Vest-Agder ancak bütün bölgeyi etkileyen bir haberse (ör. Sørlandet sykehus, Matsentralen Sør) girer; mümkünse en az 1 Arendal ve 1 Grimstad/Lillesand haberi olsun. Setesdal/Vest-Agder ağırlıklı haberleri gerekiyorsa «norge»ye koy.
3. Her haber: `tittel_tr`, `tittel_no` (basit, kendi cümlen), `tr` (2–4 cümle Türkçe özet), `bakgrunn` (neden önemli, bağlam), `no` (A2–B1, 4–5 kısa cümle, bokmål; olayı biraz daha ayrıntılı ama basit anlat), `ord` 3–5 kelime: `no` (temel biçim, artikelsiz ve «å»sız: «sluttpakke», «spare»), `klasse` (subst | verb | adj | adv | uttrykk | egennavn | annet), `kjonn` (isimlerde zorunlu: en | ei | et), `tr`, `setning` (haberde geçtiği **tek orijinal cümle**), `setning_tr` (o cümlenin Türkçe çevirisi; sitede cümleye dokununca açılır), `form` (kelimenin cümlede geçtiği biçim, birebir; sitede kalın gösterilir – ör. «sluttpakken»). Fiillerden de mutlaka 1 tane seç (arşivde ayrı «Fiiller» bölümü var), `kilde` {navn, url, abonnement}, `quiz` {q, svar[3], riktig}, `tema` (görsel için zorunlu: rett, politikk, valg, okonomi, landbruk, helse, mat, samfunn, energi, krig, teknologi, kultur, sport, vaer, trafikk, utdanning, natur, jul, krim, nyheter – liste `assets/app.js` içindeki TEMA). Nynorsk haberde `"nynorsk": true` ve kelimeyi bokmål + (nyn. ...) yaz.
   - `prat` maddelerinde `ikon` (tek emoji) olsun. Sohbet bölümünün başlığı sitede «Bugün Norveçlilerle bunu konuşabilirsin».
   - Görsel: haber sitelerinin fotoğrafları (og:image dahil) **asla** kullanılmaz (telif). İsteğe bağlı olarak `python3 scripts/commons.py "<konu/yer>"` ile Wikimedia Commons'ta serbest lisanslı (CC0/PD/CC BY/CC BY-SA) bir fotoğraf ara; uygunsa `bilde` {url, kreditt, lisens, lisens_url, side, alt} ekle. Fotoğraf olayın kendisini ya da özel kişileri gösteriyormuş gibi olmamalı; yer/kurum/nesne fotoğrafı seç. Commons buluttan sık sık 429 verir; o zaman `bilde` ekleme, site `tema` illüstrasyonunu gösterir. Bunun için uğraşıp zaman kaybetme.
   - `leder_tr` (Bugün sayfasının girişi) 1–2 kısa cümle olsun. Bugün sayfasında her bölümün bütün haberleri liste hâlinde (başlık + küçük görsel) görünür; en önemli haberi ilk sıraya koy.
   - Sitede sesli okuma yok (kullanıcı istemedi); ekleme.
4. Telif: haber metnini kopyalama. Özetler tamamen kendi sözlerinle. Alıntı sadece kelime cümlesi (tek cümle).
5. Önemli gelişme olan eski bir haberi güncellersen o sayıdaki maddeye `"oppdatert": "HH:MM"` ekle ve metni düzelt.
6. `python3 scripts/build.py` → hata yoksa `git add -A && git commit -m "Utgave <tarih>" && git push`.
7. github.io adresi bulut ortamından açılmayabilir; push başarılıysa Pages birkaç dakikada günceller.
- Kişisel kelime listesi («Listem», + düğmesi) tarayıcının localStorage'ında tutulur; sunucu tarafı yok.

## Üslup
- Türkçe: sade, gazete dili, kısa cümleler. Norveççe özet: günlük kelimeler, basit cümle yapısı.
- Hassas haberlerde (suç, şiddet) ayrıntıya girmeden, saygılı dil.
- Tarih/sayılar kaynakla birebir doğru olmalı; emin değilsen yazma.
