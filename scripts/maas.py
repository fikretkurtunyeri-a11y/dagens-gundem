#!/usr/bin/env python3
"""«Kim ne kadar kazanıyor?» (#/maas) verisi: SSB tablo 11418 -> data/maaslar.json.

Çalıştır:  python3 scripts/maas.py   (en yeni yılı kendisi bulur; SSB yılda bir yeniler)
Türkçe meslek adları ve arama kelimeleri scripts/meslekler.txt içinde: kod|Türkçe ad|arama kelimeleri
"""
import json
import pathlib
import re
import sys
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
API = "https://data.ssb.no/api/pxwebapi/v2/tables/11418/data?"
OLCU = {"01": "orta", "02": "ort", "051": "alt", "061": "ust"}  # medyan, ortalama, alt ve üst çeyrek


def main():
    sec = {"MaaleMetode": ",".join(OLCU), "Yrke": "*", "Sektor": "ALLE", "Kjonn": "0", "AvtaltVanlig": "0",
           "ContentsCode": "Manedslonn", "Tid": "top(1)"}
    sorgu = urllib.parse.urlencode({"lang": "no", "outputFormat": "json-stat2", **{f"valueCodes[{k}]": v for k, v in sec.items()}})
    with urllib.request.urlopen(API + sorgu, timeout=60) as r:
        d = json.load(r)
    if d["id"][:2] != ["MaaleMetode", "Yrke"] or any(n != 1 for n in d["size"][2:]):
        sys.exit("SSB tablosunun düzeni değişmiş, maas.py'yi güncelle")
    olcu, kod = (sorted(d["dimension"][k]["category"]["index"], key=d["dimension"][k]["category"]["index"].get) for k in ("MaaleMetode", "Yrke"))
    adi = d["dimension"]["Yrke"]["category"]["label"]
    deger = lambda o, k: d["value"][olcu.index(o) * len(kod) + kod.index(k)]
    satir = lambda k: {ad: deger(o, k) for o, ad in OLCU.items()}

    turkce = {}
    for s in (ROOT / "scripts" / "meslekler.txt").read_text(encoding="utf-8").splitlines():
        k, tr, ara = s.split("|")
        turkce[k] = (tr, ara)
    liste, eksik = [], []
    for k in kod:
        if not re.fullmatch(r"\d{4}", k) or k == "0000" or deger("01", k) is None:
            continue
        if k not in turkce:
            eksik.append(f"{k} {adi[k]}")
            continue
        liste.append({"kod": k, "tr": turkce[k][0], "no": re.sub(r"\s*-\s*leums", "leums", adi[k]).replace("material-forvaltere", "materialforvaltere"), "ara": turkce[k][1], **satir(k)})
    if eksik:
        print("UYARI: Türkçe adı olmayan meslekler (scripts/meslekler.txt'ye ekle): " + "; ".join(eksik))
    liste.sort(key=lambda m: m["kod"])
    yil = next(iter(d["dimension"]["Tid"]["category"]["index"]))
    govde = ",\n".join(json.dumps(m, ensure_ascii=False) for m in liste)
    (ROOT / "data" / "maaslar.json").write_text(
        f'{{"yil": "{yil}", "hepsi": {json.dumps(satir("0-9"))}, "meslekler": [\n{govde}\n]}}\n', encoding="utf-8")
    print(f"OK: {yil}, {len(liste)} meslek")


if __name__ == "__main__":
    main()
