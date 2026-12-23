#!/usr/bin/env python3
"""Find free-licensed images on Wikimedia Commons for a news item.

Usage:  python3 scripts/commons.py "Arendal harbour" [antall]
        python3 scripts/commons.py --kategori "Grimstad (city)"        file names and subcategories
        python3 scripts/commons.py --fil "File:A.jpg" "File:B.jpg"     "bilde" data for chosen files
Search is often rate-limited; category pages usually answer when search does not.
The first and last form print JSON candidates ready to paste into an article's "bilde" field:
  {"url", "kreditt", "lisens", "lisens_url", "side"}
Only free licences (CC0, Public domain, CC BY, CC BY-SA) are returned.
Pick an image that illustrates the topic (place, institution, object) –
never a photo that pretends to show the actual news event or a private person.
"""
import html
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API = "https://commons.wikimedia.org/w/api.php"
UA = "news-image-search/1.0"
FREE = re.compile(r"^(cc0|public domain|pd|cc by(-sa)? ?\d)", re.I)


def clean(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s or ""))).strip()


def category(name):
    """File names and subcategories on a Commons category page."""
    url = "https://commons.wikimedia.org/wiki/Category:" + urllib.parse.quote(name.removeprefix("Category:").replace(" ", "_"), safe=":(),'")
    for attempt in range(4):
        try:
            page = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=30).read().decode("utf-8")
            break
        except urllib.error.HTTPError as e:
            if e.code == 404:
                sys.exit(f"Kategorien «{name}» finnes ikke; prøv et annet navn (engelsk er vanligst).")
            wait = e.headers.get("Retry-After", "")
            if e.code != 429 or attempt == 3:
                sys.exit(f"Commons ikke tilgjengelig ({e}); prøv igjen om noen minutter.")
            time.sleep(min(int(wait) if wait.isdigit() else 10, 60) + 1)

    def names(pattern):
        return [html.unescape(urllib.parse.unquote(n)).replace("_", " ") for n in dict.fromkeys(re.findall(pattern, page, re.S))]
    return {"filer": names(r'<li class="gallerybox".*?href="/wiki/(File:[^"]+)"'),
            "underkategorier": names(r'class="CategoryTreeItem.*?href="/wiki/Category:([^"]+)"')}


def search(query, limit=6):
    return fetch({"generator": "search", "gsrsearch": f"filetype:bitmap {query}", "gsrnamespace": "6", "gsrlimit": str(limit * 3)}, limit)


def files(titles):
    return fetch({"titles": "|".join(titles)}, len(titles))


def fetch(which, limit):
    params = {
        "action": "query", "format": "json", **which,
        "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": "960",
    }
    req = urllib.request.Request(API + "?" + urllib.parse.urlencode(params), headers={"User-Agent": UA})
    data = None
    for attempt in range(4):
        try:
            data = json.load(urllib.request.urlopen(req, timeout=30))
            if "error" not in data:
                break
            if attempt == 3:  # e.g. cirrussearch-too-busy-error, sent as HTTP 200
                print(f"Commons ikke tilgjengelig ({data['error'].get('code')}); prøv igjen om noen minutter, eller se scripts/foto.py.", file=sys.stderr)
                return []
            time.sleep(5)
        except Exception as e:  # Commons rate-limits shared cloud IPs (HTTP 429)
            wait = e.headers.get("Retry-After", "") if isinstance(e, urllib.error.HTTPError) and e.code == 429 else ""
            if attempt < 3 and wait.isdigit() and int(wait) <= 60:
                time.sleep(int(wait) + 1)
                continue
            print(f"Commons ikke tilgjengelig ({e}); prøv igjen om noen minutter, eller se scripts/foto.py.", file=sys.stderr)
            return []
    out = []
    pages = sorted((data.get("query", {}).get("pages", {}) or {}).values(), key=lambda p: p.get("index", 0))
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]
        md = ii.get("extmetadata") or {}  # empty metadata comes as a list
        lic = clean(md.get("LicenseShortName", {}).get("value"))
        if not FREE.match(lic) or ii.get("width", 0) < 640:
            continue
        artist = clean(md.get("Artist", {}).get("value"))
        if not artist and lic.lower().startswith("cc by"):
            continue  # CC BY requires naming the author
        artist = artist or "Ukjent"
        out.append({
            "url": (ii.get("thumburl") or ii.get("url")).split("?")[0],
            "kreditt": artist.split(" This photo was taken by")[0][:80],
            "_original": ii.get("url", "").split("?")[0],
            "lisens": lic,
            "lisens_url": clean(md.get("LicenseUrl", {}).get("value")) or ii.get("descriptionurl"),
            "side": ii.get("descriptionurl"),
            "_tittel": p.get("title"),
        })
        if len(out) >= limit:
            break
    return out


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    if sys.argv[1] in ("--kategori", "--fil"):
        if len(sys.argv) < 3:
            sys.exit(__doc__)
        funn = category(sys.argv[2]) if sys.argv[1] == "--kategori" else files(sys.argv[2:])
        print(json.dumps(funn, ensure_ascii=False, indent=1))
        sys.exit()
    print(json.dumps(search(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 5), ensure_ascii=False, indent=1))
