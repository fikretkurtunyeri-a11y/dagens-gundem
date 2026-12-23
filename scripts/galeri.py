#!/usr/bin/env python3
"""Resim galerisi: fotoğrafı olmayan haberler için konu çizimleri.

  python3 scripts/galeri.py                  galerideki resimler, uygun oldukları konular, son kullanıldıkları gün
  python3 scripts/galeri.py ekle <klasör>    yeni resimleri ekle (<klasör>: katalog.json + resimler; Pillow gerekir)

Habere eklemek için haberin alanına yaz: "galeri": "<id>"
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
KATALOG = ROOT / "data" / "galeri.json"
RESIM = ROOT / "assets" / "galeri"
BOYUT = (1200, 675)


def oku():
    return json.loads(KATALOG.read_text(encoding="utf-8")) if KATALOG.exists() else []


def listele():
    son = {}
    for f in sorted((ROOT / "data" / "issues").glob("*.json")):
        issue = json.loads(f.read_text(encoding="utf-8"))
        for a in issue.get("artikler", []) + ([issue["kose"]] if issue.get("kose") else []):
            if a.get("galeri"):
                son[a["galeri"]] = issue["dato"]
    for g in oku():
        print(f"{g['id']} | {g['tema']} | {g['uygun']} | son: {son.get(g['id'], 'hiç')}")


def ekle(klasor):
    from PIL import Image, ImageOps
    klasor = pathlib.Path(klasor)
    var = {g["id"]: g for g in oku()}
    RESIM.mkdir(parents=True, exist_ok=True)
    yeni = 0
    for k in json.loads((klasor / "katalog.json").read_text(encoding="utf-8-sig")):
        kaynak = klasor / (k.get("dosya") or "yok")
        if not kaynak.is_file():
            kaynak = klasor / "resimler" / (k.get("dosya") or "yok")
        if k["id"] in var or k.get("durum") != "hazir" or not kaynak.is_file():
            continue
        with Image.open(kaynak) as im:
            ImageOps.fit(im.convert("RGB"), BOYUT, Image.LANCZOS).save(RESIM / f"{k['id']}.jpg", quality=80, optimize=True, progressive=True)
        var[k["id"]] = {a: k[a] for a in ("id", "tema", "baslik", "uygun", "etiketler")}
        yeni += 1
    KATALOG.write_text(json.dumps(sorted(var.values(), key=lambda g: (g["tema"], g["id"])), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{yeni} yeni resim eklendi, galeride toplam {len(var)} resim var")


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "ekle":
        ekle(sys.argv[2])
    elif len(sys.argv) == 1:
        listele()
    else:
        sys.exit(__doc__)
