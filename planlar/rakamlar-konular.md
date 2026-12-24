# Rakamlarla Norveç: sıradaki konular

Her cuma sabahı sıradaki **bir** konu, ayrı bir haber olarak yazılır (kural: CLAUDE.md, `rakamlar`). Haber çıkınca konu Öğren'deki Rakamlarla Norveç klasörüne kendiliğinden düşer. İsim haberi (30 Aralık) ve plaka haberi (2 Ocak) da aynı türdendir; notları `planlar/ozel-konular.md` içinde. Yazılınca başlığın sonuna `YAYINLANDI` ekle. Liste bitmeden yeni konu ekle.
O hafta SSB okurlarımızı yakından ilgilendiren yeni bir rakam açıkladıysa (kira, fiyatlar, işsizlik, göç) onu öne al, sıradaki bir hafta kaysın.
Tablolar 24 Aralık 2026'da bakıldı. Rakamı her zaman o gün yeniden al: `python3 scripts/ssb.py bilgi <tablo>`, sonra `al`.

1. **25 Aralık – Kira** YAYINLANDI (25 Aralık gecesi, `2026-12-24-kira-ne-kadar`; 25 Aralık sabahı yeni rakam haberi yazma)
2. **1 Ocak – Kim ne kadar kazanıyor?** Tablo 11418 (ortanca, ortalama, çeyrekler; `data/maaslar.json` aynı tablodan). [SSB yazısı](https://www.ssb.no/arbeid-og-lonn/lonn-og-arbeidskraftkostnader/artikler/hva-er-vanlig-lonn-i-norge). Okurların sık yaptığı işleri karşılaştır; haberde `"rakam": "maas"` ile birlikte **`"arac": "maas"`** olsun: meslek arama kutusu haberin içinde çıkar. Metinde okuru kutuya çağır. Ana sayı ortanca olsun, ortalama değil. Vergiden önce ve tam zamanlıya çevrilmiş olduğunu yaz.
3. **8 Ocak – Norveç'te kaç Türk var?** Tablo 13880 (Türkiye'den gelenler ile Norveç'te doğan çocukları ayrı; 2004'ten bugüne). Belediye için 09817. SSB «Türkiye kökenli» diyor, etnik kimlik sormuyor: öyle yaz. 1–2 kişilik sayılar 0 ya da 3 olarak veriliyor, çok küçük belediyeleri kullanma.
4. **15 Ocak – Kimler Norveç vatandaşı oluyor?** Ülke ülke: 04767; kıtalar: 07114.
5. **22 Ocak – Senin belediyen rakamlarla:** Arendal, Grimstad, Kristiansand, Lillesand, Tvedestrand, Risør. Yaş ortalaması 13536, nüfus ve yaş 11805, göçmen sayısı ve oranı 09817.
6. **29 Ocak – Eğlencelik:** Norveçliler günde kaç saatini neye harcıyor? 14320 (son araştırma 2022, yılı açıkça yaz). Kaç hytte var? 05467.
