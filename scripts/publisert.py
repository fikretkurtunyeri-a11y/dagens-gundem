#!/usr/bin/env python3
"""Fill in "publisert" (the original publication time) for articles that lack it.

Usage:  python3 scripts/publisert.py
Reads article:published_time from each source page (meta tag or
JSON-LD; NRK, Amedia, VG and fvn.no all have it) and writes the time, in Norwegian time, into data/issues/*.json.
Run before scripts/build.py.
"""
import datetime
import json
import pathlib
import re
import sys
import urllib.request
import zoneinfo

ISSUES = pathlib.Path(__file__).resolve().parent.parent / "data" / "issues"
OSLO = zoneinfo.ZoneInfo("Europe/Oslo")
META = re.compile(r'<meta[^>]*property="article:published_time"[^>]*content="([^"]+)"|"datePublished":\s*"([^"]+)"')


def published(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    page = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
    m = META.search(page)
    if not m:
        raise ValueError("fant ikke article:published_time")
    t = datetime.datetime.fromisoformat((m.group(1) or m.group(2)).replace("Z", "+00:00"))
    if t.tzinfo is None:  # official sites may omit the offset
        t = t.replace(tzinfo=OSLO)
    return t.astimezone(OSLO).isoformat(timespec="seconds")


def main():
    missing = 0
    for f in sorted(ISSUES.glob("*.json")):
        issue, changed = json.loads(f.read_text(encoding="utf-8")), False
        for a in issue.get("artikler", []) + ([issue["kose"]] if issue.get("kose") else []):
            if a.get("publisert"):
                continue
            try:
                a["publisert"] = published(a["kilde"]["url"])
                changed = True
                print(a["id"], a["publisert"])
            except Exception as e:
                missing += 1
                print(f"MANGLER {a['id']}: {e}", file=sys.stderr)
        if changed:
            f.write_text(json.dumps(issue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
