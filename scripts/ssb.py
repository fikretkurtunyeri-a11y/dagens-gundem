#!/usr/bin/env python3
"""SSB istatistik bankasından (data.ssb.no) rakam oku; «Rakamlarla Norveç» için.

  python3 scripts/ssb.py ara "innvandrere landbakgrunn"          tablo ara
  python3 scripts/ssb.py bilgi 09895                             değişkenler, kodlar ve SSB'nin notları
  python3 scripts/ssb.py al 09895 Soner2=* AntRom=2 ContentsCode=Husleie "Tid=top(1)"
«bilgi»deki değişkenlerin hepsi «al»da yazılmalı; * hepsi, top(3) son üç dönem.
"""
import itertools
import json
import sys
import urllib.parse
import urllib.request

API = "https://data.ssb.no/api/pxwebapi/v2/tables"


def oku(yol, **secim):
    with urllib.request.urlopen(f"{API}{yol}?" + urllib.parse.urlencode({"lang": "no", **secim}), timeout=60) as r:
        return json.load(r)


def kodlar(d, ad):
    k = d["dimension"][ad]["category"]
    return [(x, k["label"][x]) for x in sorted(k["index"], key=k["index"].get)]


def main():
    if len(sys.argv) < 3 or sys.argv[1] not in ("ara", "bilgi", "al"):
        sys.exit(__doc__)
    is_, ne = sys.argv[1:3]
    if is_ == "ara":
        for t in oku("", query=ne, pagesize=40)["tables"]:
            print(t["label"], "| son:", t.get("lastPeriod"), "| yenilendi:", (t.get("updated") or "")[:10])
    elif is_ == "bilgi":
        d = oku(f"/{ne}/metadata")
        print(d["label"], "\n" + "\n".join("NOT: " + n for n in d.get("note", [])))
        for ad in d["id"]:
            k = kodlar(d, ad)
            print(f"\n{ad} ({len(k)}): " + "; ".join(f"{a}={b}" for a, b in (k if len(k) <= 60 else k[:40] + k[-5:])))
    else:
        d = oku(f"/{ne}/data", outputFormat="json-stat2", **{f"valueCodes[{k}]": v for k, v in (a.split("=", 1) for a in sys.argv[3:])})
        for satir, deger in zip(itertools.product(*[kodlar(d, ad) for ad in d["id"]]), d["value"]):
            print(deger, "|", " | ".join(b for _, b in satir))


if __name__ == "__main__":
    main()
