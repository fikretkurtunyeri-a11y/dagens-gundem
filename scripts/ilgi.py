#!/usr/bin/env python3
"""Okur ilgisi: son 7 günde neler okundu ve anket sonuçları (yalnızca toplam sayılar).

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


# 23 Aralık 2026 akşamına kadar botlar ve kendi denemelerimiz de sayılıyordu; o günlerin okumaları seçimde kullanılmaz.
CLEAN_FROM = "2026-12-24"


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
    index = json.loads((ROOT / "data/index.json").read_text(encoding="utf-8"))["issues"]
    columns = {i["kose"]["id"]: i["kose"] for i in index if i.get("kose")}
    reads, column_reads = collections.Counter(), collections.Counter()
    print("Ziyaret (Norveç + yurt dışı; 24 Aralık 2026'dan öncesine botlar karışık):")
    for d in days:
        c = counts("ziyaret/" + d)
        norway = sum(v for k, v in c.items() if k.startswith("NO-"))
        print(f"  {d[5:]}: {norway} + {sum(c.values()) - norway}")
    days = [d for d in days if d >= CLEAN_FROM]
    for d in days:
        c = counts("okuma/" + d)
        reads.update({k: v for k, v in c.items() if k in feed})
        column_reads.update({k: v for k, v in c.items() if k in columns})
    total = sum(reads.values())
    print(f"Okunan haber (son {len(days)} gün): {total}")
    for i, n in reads.most_common(10):
        print(f"  {n:4}  [{feed[i]['seksjon']}/{feed[i]['tema']}] {feed[i]['tittel_tr']}")
    # Yayınlanan haber başına okunma: çok haber çıkan konu haksız avantaj almasın
    published = collections.Counter(a["tema"] for a in feed.values() if a["dato"] in days)
    by_theme = collections.Counter()
    for i, n in reads.items():
        by_theme[feed[i]["tema"]] += n
    print("Haber başına okunma:", ", ".join(
        f"{t} {n / published[t]:.1f}" for t, n in by_theme.most_common() if published[t]))
    fun = [a["id"] for a in feed.values() if a["dato"] in days and "eglence" in a.get("konular", [])]
    if fun:
        rest = sum(published.values()) - len(fun)
        fun_reads = sum(reads[i] for i in fun)
        print(f"Eğlenceli haber başına okunma: {fun_reads / len(fun):.1f} ({len(fun)} haber), "
              f"diğerleri: {(total - fun_reads) / max(rest, 1):.1f}")
    if total < 100:
        print("UYARI: 100'den az okuma var; bu sayılara göre seçim yapma.")
    print("Köşe yazıları:", ", ".join(f"{columns[k]['tittel_tr']} {n}" for k, n in column_reads.most_common()) or "henüz okuma yok")
    print("Anketler:")
    for i in index[:14]:
        an = i.get("anket")
        if an:
            c = counts("anket/" + i["dato"])
            print(f"  {i['dato']} {an['soru']} ->", ", ".join(f"{v['tr']}: {c.get(f's{k}', 0)}" for k, v in enumerate(an["secenekler"])))


if __name__ == "__main__":
    try:
        main()
    except OSError as e:
        sys.exit(f"Okur verisi okunamadı ({e}); haberleri normal şekilde seç.")
