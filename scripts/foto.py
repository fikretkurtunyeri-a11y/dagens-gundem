#!/usr/bin/env python3
"""Gerçek fotoğraf arşivi: yerler ve sık geçen konular için serbest lisanslı Commons fotoğrafları.

  python3 scripts/foto.py                    bütün fotoğraflar: id | yer | açıklama | uygun konular | son kullanım
  python3 scripts/foto.py grimstad belediye  yalnızca bu kelimelerin hepsi geçenler
  python3 scripts/foto.py -b <id>            habere yapıştırılacak "bilde" alanı

Liste: data/foto.json. Yeni fotoğraf: scripts/commons.py ile bul, bakıp uygunsa listeye ekle.
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def oku():
    return json.loads((ROOT / "data" / "foto.json").read_text(encoding="utf-8"))


def son_kullanim():
    son = {}
    for f in sorted((ROOT / "data" / "issues").glob("*.json")):
        issue = json.loads(f.read_text(encoding="utf-8"))
        for a in issue.get("artikler", []):
            if a.get("bilde"):
                son[a["bilde"]["url"]] = issue["dato"]
    return son


def listele(kelimeler):
    son = son_kullanim()
    for f in oku():
        satir = f"{f['id']} | {', '.join(f['yer']) or '-'} | {f['bilde']['alt']} | {f['uygun']}"
        if all(k.lower() in satir.lower() for k in kelimeler):
            print(f"{satir} | son: {son.get(f['bilde']['url'], 'hiç')}")


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["-b"] and len(args) == 2:
        bilde = next((f["bilde"] for f in oku() if f["id"] == args[1]), None)
        if not bilde:
            sys.exit(f"«{args[1]}» data/foto.json içinde yok")
        print(json.dumps({"bilde": bilde}, ensure_ascii=False, indent=1))
    elif args and args[0].startswith("-"):
        sys.exit(__doc__)
    else:
        listele(args)
