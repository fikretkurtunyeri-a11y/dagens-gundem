#!/usr/bin/env python3
"""Okur ilgisi: son 7 günde neler okundu, tepkiler ve anket sonuçları (yalnızca toplam sayılar).

python3 scripts/ilgi.py   – haber seçerken bakılır; nasıl kullanılacağı CLAUDE.md'de.
"""
import collections
import datetime
import json
import pathlib
import sys
import urllib.error
import urllib.request
import zoneinfo

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://firestore.googleapis.com/v1/projects/dagens-gundem-fk/databases/(default)/documents/"


def counts(path):
    try:
        with urllib.request.urlopen(BASE + path, timeout=15) as r:
            fields = json.load(r).get("fields", {})
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return {}
        raise
    return {k: int(v["integerValue"]) for k, v in fields.items() if "integerValue" in v}


def main():
    today = datetime.datetime.now(zoneinfo.ZoneInfo("Europe/Oslo")).date()
    days = [(today - datetime.timedelta(days=i)).isoformat() for i in range(7)]
    feed = {a["id"]: a for a in json.loads((ROOT / "data/feed.json").read_text(encoding="utf-8"))["haberler"]}
    reads = collections.Counter()
    print("Ziyaret:", ", ".join(f"{d[5:]}: {sum(counts('ziyaret/' + d).values())}" for d in days))
    for d in days:
        reads.update({k: v for k, v in counts("okuma/" + d).items() if k in feed})
    total = sum(reads.values())
    print(f"Okunan haber (7 gün): {total}")
    for i, n in reads.most_common(10):
        react = counts("tepki/" + i)
        print(f"  {n:4}  [{feed[i]['seksjon']}/{feed[i]['tema']}] {feed[i]['tittel_tr']}  tepki: {sum(react.values())}")
    # Yayınlanan haber başına okunma: çok haber çıkan konu haksız avantaj almasın
    published = collections.Counter(a["tema"] for a in feed.values() if a["dato"] in days)
    by_theme = collections.Counter()
    for i, n in reads.items():
        by_theme[feed[i]["tema"]] += n
    print("Haber başına okunma:", ", ".join(
        f"{t} {n / published[t]:.1f}" for t, n in by_theme.most_common() if published[t]))
    if total < 100:
        print("UYARI: 100'den az okuma var; bu sayılara göre seçim yapma.")
    print("Anketler:")
    for i in json.loads((ROOT / "data/index.json").read_text(encoding="utf-8"))["issues"][:14]:
        an = i.get("anket")
        if an:
            c = counts("anket/" + i["dato"])
            print(f"  {i['dato']} {an['soru']} ->", ", ".join(f"{v['tr']}: {c.get(f's{k}', 0)}" for k, v in enumerate(an["secenekler"])))


if __name__ == "__main__":
    try:
        main()
    except OSError as e:
        sys.exit(f"Okur verisi okunamadı ({e}); haberleri normal şekilde seç.")
