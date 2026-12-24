#!/usr/bin/env python3
"""«İsmin Norveç'te» aramasının verisi: data/isim.json. Yılda bir çalıştır (SSB yeni yılı ocak-şubatta yayınlar).

  python3 scripts/isim.py            tablolar + aday adlar (yaklaşık 25 dakika, SSB'yi yormamak için ağır ağır)
  python3 scripts/isim.py --yeni     yalnızca listede olmayan aday adları sorar

Kaynaklar, hepsi SSB (CC BY 4.0):
- tablo 10501: 200'den fazla kişide olan ilk adlar; tablo 12891: 200 ve daha çok kişide olan soyadları
- https://www.ssb.no/navn aramasının servisi: scripts/isim-adaylari.txt içindeki adlar (4 kişiden başlar)
Servis yalnızca buradan çağrılır. Okurun yazdığı ad hiçbir yere gönderilmez.

Çıktı: {"yil", "adlar": {YAZILIŞ: [kadın, erkek, soyadı, önce kadın, önce erkek, önce soyadı]}, "yok": [SSB'de 4 kişiyi bulmayan adaylar]}
"""
import json, sys, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HEDEF = ROOT / "data" / "isim.json"
TABLO = "https://data.ssb.no/api/pxwebapi/v2/tables/"
ARAMA = "https://www.ssb.no/befolkning/navn/statistikk/navn/_/service/mimir/nameSearch?name="
CEVIR = str.maketrans({"ç": "c", "ş": "s", "ğ": "g", "ı": "i", "ü": "u", "ê": "e", "î": "i", "û": "u", "é": "e", "ä": "æ", "İ": "i"})


def yazilislar(ad):
    """SSB'nin yazışı: Özlem hem ØZLEM hem OZLEM olarak kayıtlı olabilir."""
    s = ad.replace("I", "i").translate(CEVIR).lower().translate(CEVIR).replace("\u0307", "")
    return sorted({s.replace("ö", "ø").upper(), s.replace("ö", "o").upper()})


def al(url):
    for deneme in range(4):
        try:
            with urllib.request.urlopen(url, timeout=30) as r:
                return json.load(r)
        except OSError:
            if deneme == 3:
                raise
            time.sleep(5 * (deneme + 1))


def tablo(no, boyut, ilk):
    """{etiket ya da (cins, etiket): (son, önce)}"""
    q = urllib.parse.urlencode({"lang": "no", "outputFormat": "json-stat2", f"valueCodes[{boyut}]": "*",
                                "valueCodes[ContentsCode]": "*", "valueCodes[Tid]": f"{ilk},top(1)"})
    d = al(f"{TABLO}{no}/data?{q}")
    yillar = sorted(d["dimension"]["Tid"]["category"]["index"].items(), key=lambda x: x[1])
    assert d["id"][-1] == "Tid" and len(yillar) == 2, d["id"]
    v, kat = d["value"], d["dimension"][boyut]["category"]
    satir = {k: (v[2 * i + 1], v[2 * i]) for k, i in kat["index"].items()}
    return yillar[-1][0], {k: (kat["label"][k].upper(), *s) for k, s in satir.items()}


def main():
    yeni = "--yeni" in sys.argv
    eski = json.loads(HEDEF.read_text(encoding="utf-8")) if yeni else {"adlar": {}, "yok": []}
    adlar, yok = {k: v + [0] * (6 - len(v)) for k, v in eski["adlar"].items()}, set(eski["yok"])
    yil, ilk_adlar = tablo("10501", "Fornavn", 2013)
    yil2, soyadlar = tablo("12891", "Etternavn", 2018)
    assert yil == yil2, "İki tablo aynı yılda değil, biraz sonra yeniden dene"
    assert not yeni or eski["yil"] == int(yil), "Yeni yıl çıkmış: --yeni olmadan çalıştır"

    def koy(ad, yer, son, once=None):
        k = adlar.setdefault(ad.replace("Ä", "Æ").replace("Ü", "U").replace("Ö", "Ø"), [0] * 6)
        k[yer] = max(k[yer], son or 0)
        k[yer + 3] = once or k[yer + 3]

    adaylar = sorted({y for s in (ROOT / "scripts" / "isim-adaylari.txt").read_text(encoding="utf-8").splitlines()
                      if not s.startswith("#") for ad in s.split() for y in yazilislar(ad)})
    sorulacak = [a for a in adaylar if a not in yok and not (yeni and a in adlar)]
    print(len(sorulacak), "ad sorulacak", flush=True)
    for i, ad in enumerate(sorulacak):
        docs = [x for x in al(ARAMA + urllib.parse.quote(ad))["response"]["docs"] if x["name"] == ad]
        for x in docs:
            if x["type"] == "firstgiven":
                koy(ad, 0 if x["gender"] == "F" else 1, x["count"])
            elif x["type"] == "family":
                koy(ad, 2, x["count"])
        if ad not in adlar:
            yok.add(ad)
        if i % 200 == 199:
            print(i + 1, flush=True)
        time.sleep(0.3)
    for kod, (ad, son, once) in ilk_adlar.items():
        if son:
            koy(ad, 0 if kod[0] == "1" else 1, son, once)
    for ad, son, once in soyadlar.values():
        if son:
            koy(ad, 2, son, once)
    for k, v in adlar.items():
        while v and not v[-1]:
            v.pop()
    veri = {"yil": int(yil), "once": {"ad": 2013, "soyad": 2018}, "adlar": dict(sorted((k, v) for k, v in adlar.items() if v)), "yok": sorted(yok - set(adlar))}
    HEDEF.write_text(json.dumps(veri, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(len(veri["adlar"]), "ad,", len(veri["yok"]), "aday SSB'de yok,", HEDEF.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
