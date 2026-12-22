# Dagens Gündem – editoryal kurallar ve günlük rutin

Site: https://fikretkurtunyeri-a11y.github.io/dagens-gundem/ (GitHub Pages, `main` dalının kökünden yayınlanır).
Okur: Fikret (Arendal'da yaşıyor, Norveççe öğreniyor) ve Türk arkadaşları. Kullanıcıyla her zaman **Türkçe** konuş.
Kullanıcı teknik iş yapmaz: git, commit, push, yayın tamamen Claude'da.

## Yapı
- `data/issues/YYYY-MM-DD.json` – o gün eklenen haberler ve sohbet konuları (tek kaynak). Şema için en son dosyaya bak. Sitede «sayı» kavramı yok; okur tek bir akış görür.
- `scripts/build.py` – günleri doğrular; `data/index.json`, `data/words.json` (kelime arşivi) ve `data/feed.json` (akış: bütün günlerin haberleri, orijinal yayın saatine göre yeniden eskiye) üretir. Her değişiklikten sonra çalıştır.
- `scripts/publisert.py` – eksik `publisert` alanlarını (orijinal yayın saati) kaynak sayfadan okuyup yazar. build.py'den önce çalıştır; `publisert` yoksa build hata verir.
- `index.html`, `assets/` – statik uygulama. Menü (mobilde altta sabit, masaüstünde üstte): Haberler `#/`, Småprat `#/sohbet`, Öğren `#/ogren` (altında `#/quiz`, `#/kelimeler`, `#/listem`, `#/arsiv`, `#/hakkinda`). Haberler tek akış: büyük görsel + başlık kartları, en yenisi üstte; üstteki düğmeler süzer (`#/norge`, `#/agder`, `#/verden`). Karta dokununca `#/haber/<id>` açılır, geri dönünce akış kaldığı yerden devam eder; «başa dön» düğmesi var. Eski haber linkleri `#/<bölüm>/<id>` ve `#/sayi/<tarih>` çalışmaya devam eder. Site ilk açılışta hep akışın başından başlar; yalnızca haber ve gün linkleri olduğu gibi açılır.
- Akışta her 6 haberde bir ince satır çıkar (yalnızca «Hepsi»de; otomatik): Småprat konusu, quiz sorusu, kelime sorusu, Listem (kelime kaydedene). Günün kelimesi Öğren sayfasının en üstünde. Menü sekmesi: başka sekmeden gelince kaldığı yer (yarım quiz dahil), aynı sekmeye tekrar basınca en baş. Bakgrunn kapalı gelir. Sayfa altında yalnızca «Hakkında ve kaynaklar» linki var; kaynak listesi Hakkında sayfasında.
- Logo: Fikret'in verdiği görsel birebir, hiç değiştirilmeden (gri arka plan ve yazı dahil): `assets/logo-original.png`; `assets/logo-sm.png` aynı görselin küçültülmüş kopyası. Logoyu yeniden çizme, kırpma, şeffaflaştırma; `assets/icon-180.png` telefon simgesi. Bütün haber görselleri aynı boyutta (büyük «hero» görsel yok).
- Önbellek: `scripts/build.py` CSS/JS/logo için içerik hash'i üretir, `index.html`'deki `?v=` ve `DG_V` değerlerini ve `version.json`'u otomatik yazar. Eski sayfa açılırsa küçük script yeni sürümü yükler (iPhone Chrome eski sayfayı tutuyordu). Elle `?v` değiştirmeye gerek yok; sadece build'i çalıştır.
- Haftalık quiz otomatik: o ISO haftasındaki sayıların `quiz` soruları + kelime soruları. Ayrı dosya yok.

## Güncellemeler (Europe/Oslo): sabah, öğlen, akşam
- **Sabah (~06:00)**: aşağıdaki tam rutin (yeni gün dosyası, haberler, `prat`, `leder_tr`).
- **Öğlen ve akşam**: yalnızca son güncellemeden sonra çıkan yeni haberleri bugünün dosyasındaki `artikler` listesine ekle (3–6 haber; önemli yeni haber yoksa daha az). `prat` ve `leder_tr`'ye dokunma. Var olan bir haberi ikinci kez ekleme; gelişme varsa 5. maddeyi uygula.
- Her güncellemede dosyanın üstündeki `oppdatert` alanına o anki saati yaz (sitede «Son güncelleme»).

1. Kaynakları oku (önce ücretsizler):
   - NRK RSS: `https://www.nrk.no/toppsaker.rss`, `https://www.nrk.no/agder.rss` (Arendal ve Kristiansand dahil), `https://www.nrk.no/urix/toppsaker.rss`, en güncel dünya haberleri: `https://www.nrk.no/nyheter/siste.rss`
   - Agderposten `https://www.agderposten.no/`, Grimstad Adressetidende `https://www.gat.no/`, Lillesands-Posten `https://www.lp.no/` (hepsi Amedia). Açık/abone ayrımı için makale HTML'indeki `"accessLevel"` değerine bak: `"Paid"` ise abone haberi. NTB haberleri genelde açıktır.
   - VG: `https://www.vg.no/rss/feed/` (spor, magazin, gündelik konular; `Småprat` için de iyi). VG+ abone haberidir.
   - Kristiansand: Fædrelandsvennen `https://www.fvn.no/rss` (Amedia; çoğu abone) ve NRK Agder.
   - Abone haberi önemliyse: makale **kopyalanmaz/okunmaya çalışılmaz**; sadece başlık + link, `"abonnement": true`, özet yalnızca açık kaynaklardaki bilgiden.
2. Yeni `data/issues/<bugün>.json` yaz. `nummer` = önceki + 1 (sitede görünmez). Her haberin `id`'si `<bugün>-` ile başlar. Hedef: Norge 3–4, yerel 3–4, Verden 2–3, `prat` 3–5 konu.
   - **Yerel bölüm = Agder** (`"seksjon": "agder"`). Öncelik: Arendal, Grimstad, Lillesand ve Kristiansand; sonra Tvedestrand, Risør, Froland, Birkenes, Åmli, Gjerstad, Vegårshei. Mümkünse her gün en az 1 Arendal, 1 Grimstad/Lillesand ve 1 Kristiansand haberi olsun. Setesdal/Lister haberi ancak bütün bölgeyi ilgilendiriyorsa.
3. Her haber: `tittel_tr`, `tittel_no` (basit, kendi cümlen), `tr` (2–4 cümle Türkçe özet), `bakgrunn` (neden önemli, bağlam), `no` (A2–B1, 4–5 kısa cümle, bokmål; olayı biraz daha ayrıntılı ama basit anlat), `ord` 3–5 kelime: `no` (temel biçim, artikelsiz ve «å»sız: «sluttpakke», «spare»), `klasse` (subst | verb | adj | adv | uttrykk | egennavn | annet), `kjonn` (isimlerde zorunlu: en | ei | et), `tr`, `setning` (haberde geçtiği **tek orijinal cümle**), `setning_tr` (o cümlenin Türkçe çevirisi; sitede cümleye dokununca açılır), `form` (kelimenin cümlede geçtiği biçim, birebir; sitede kalın gösterilir – ör. «sluttpakken»). Fiillerden de mutlaka 1 tane seç (arşivde ayrı «Fiiller» bölümü var), `kilde` {navn, url, abonnement}, `quiz` {q, svar[3], riktig}, `publisert` (`scripts/publisert.py` doldurur), `tema` (görsel için zorunlu: rett, politikk, valg, okonomi, landbruk, helse, mat, samfunn, energi, krig, teknologi, kultur, sport, vaer, trafikk, utdanning, natur, jul, krim, nyheter – liste `assets/app.js` içindeki TEMA). Nynorsk haberde `"nynorsk": true` ve kelimeyi bokmål + (nyn. ...) yaz.
   - `prat` maddelerinde `ikon` (tek emoji) olsun. Bölümün adı sitede «Småprat» (Fikret seçti, 2026-12-22; adres `#/sohbet` aynı kaldı), sayfa başlığı «Bugün Norveçlilerle bunu konuşabilirsin».
   - Görsel: haber sitelerinin fotoğrafları (og:image dahil) **asla** kullanılmaz (telif). İsteğe bağlı olarak `python3 scripts/commons.py "<konu/yer>"` ile Wikimedia Commons'ta serbest lisanslı (CC0/PD/CC BY/CC BY-SA) bir fotoğraf ara; uygunsa `bilde` {url, kreditt, lisens, lisens_url, side, alt} ekle. Fotoğraf olayın kendisini ya da özel kişileri gösteriyormuş gibi olmamalı; yer/kurum/nesne fotoğrafı seç. Her haberde görsel büyük göründüğü için fotoğraf bulmayı dene. Commons istek sınırı koyar (429); script bekleyip yeniden dener, aramaları aynı anda değil sırayla yap. Yine olmazsa `bilde` ekleme, site `tema` illüstrasyonunu gösterir. Bunun için uğraşıp zaman kaybetme.
   - `leder_tr` 1–2 kısa cümle olsun (önceki günler arşivinde görünür).
   - Sitede sesli okuma yok (kullanıcı istemedi); ekleme.
4. Telif: haber metnini kopyalama. Özetler tamamen kendi sözlerinle. Alıntı sadece kelime cümlesi (tek cümle).
5. Önemli gelişme olan eski bir haberi güncellersen o sayıdaki maddeye `"oppdatert": "HH:MM"` ekle ve metni düzelt.
6. `python3 scripts/publisert.py && python3 scripts/build.py` → hata yoksa `git add -A && git commit -m "Utgave <tarih>" && git push`.
7. github.io adresi bulut ortamından açılmayabilir; push başarılıysa Pages birkaç dakikada günceller.
- Kişisel kelime listesi («Listem», + düğmesi) tarayıcının localStorage'ında tutulur; sunucu tarafı yok.

## Üslup
- Türkçe: sade, gazete dili, kısa cümleler. Norveççe özet: günlük kelimeler, basit cümle yapısı.
- Hassas haberlerde (suç, şiddet) ayrıntıya girmeden, saygılı dil.
- Tarih/sayılar kaynakla birebir doğru olmalı; emin değilsen yazma.
