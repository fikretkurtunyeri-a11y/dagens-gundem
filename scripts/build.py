#!/usr/bin/env python3
"""Build data/index.json, data/feed.json and data/words.json from data/issues/*.json.

Run after adding or editing an issue:  python3 scripts/build.py
Validates every issue so a broken JSON never reaches the site.
"""
import collections
import hashlib
import html as htmllib
import datetime
import json
import pathlib
import re
import sys
import zoneinfo

ROOT = pathlib.Path(__file__).resolve().parent.parent
ISSUES = ROOT / "data" / "issues"
SECTIONS = {"norge", "agder", "verden"}
REQUIRED = ["id", "seksjon", "tema", "tittel_tr", "tittel_no", "tr", "bakgrunn", "no", "ord", "kilde", "publisert"]
SITE = "https://dagensgundem.web.app/"  # paylaşılan adres; eski github.io adresi de aynı siteyi gösterir
# Keşfet araması; assets/app.js içindeki KONU ve YER ile aynı olmalı.
KONULAR = {"hak", "is", "suc", "siyaset", "toplum", "saglik", "egitim", "sanat", "spor", "ulasim", "teknoloji", "savas", "eglence"}
ARACLAR = {"isim", "maas", "plaka"}  # haberin içinde gösterilen araçlar ("arac"); assets/app.js içindeki ARACLAR ile aynı olmalı
YERLER = {"agder", "arendal", "grimstad", "lillesand", "kristiansand", "tvedestrand", "risor", "froland",
          "birkenes", "amli", "gjerstad", "vegarshei"}
# Günün köşe yazısı ("kose", dosyanın en üst düzeyinde); id her zaman <dato>-kose
KOSE_REQUIRED = ["tur", "yazar", "yazar_kim", "tema", "tittel_tr", "tittel_no", "tr", "alinti", "bakgrunn", "no", "ord", "kilde", "publisert"]
KLASSER = {"subst", "verb", "adj", "adv", "uttrykk", "egennavn", "annet"}


def fail(msg):
    print("FEIL:", msg, file=sys.stderr)
    sys.exit(1)


def parse_time(s):
    return datetime.datetime.fromisoformat(s.replace("Z", "+00:00"))


def dosya_minutter(a):
    """Reading time for the long story, summary included (Turkish and Norwegian, about 170 words a minute)."""
    d = a["dosya"]
    tekst = [a["tr"], d["no"]] + [b["baslik"] + " " + b["metin"] for b in d["bolumler"]]
    return max(1, round(len(" ".join(tekst).split()) / 170))


def stamp_added(issue, path):
    """Set "eklendi" (the update an article came in with) on new articles; existing values are never changed."""
    new = [a for a in issue.get("artikler", []) if not a.get("eklendi")]
    for a in new:
        a["eklendi"] = issue["oppdatert"]
    if new:
        path.write_text(json.dumps(issue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def build_feed(issues, rakamlar):
    """One stream across all days: latest site update first, then original publication time within each update."""
    items = []
    for i in issues:
        for a in i.get("artikler", []):
            item = {k: a[k] for k in ("id", "seksjon", "tema", "tittel_tr", "tittel_no", "publisert", "eklendi")}
            item["dato"] = i["dato"]
            item["abonnement"] = bool(a["kilde"].get("abonnement"))
            for k in ("bilde", "galeri", "oppdatert", "yer", "konular", "ilgili", "arac", "duyuru"):
                if a.get(k):
                    item[k] = a[k]
            if a.get("dosya"):
                item["dosya"] = dosya_minutter(a)
            if a.get("etki"):
                item["etki"] = True
            if a.get("rakam"):
                item["rakam"] = {k: rakamlar[a["rakam"]][k] for k in ("sayi", "birim")}
            items.append(item)
    items.sort(key=lambda a: (parse_time(a["eklendi"]), parse_time(a["publisert"])), reverse=True)
    updated = max((i["oppdatert"] for i in issues if i.get("oppdatert")), key=parse_time)
    return {"oppdatert": updated, "haberler": items}


def build_search(issues, rakamlar):
    """Search text per month (data/arama/YYYY-MM.json), fetched only when someone searches."""
    months = {}
    for i in issues:
        for a in i.get("artikler", []):
            words = " ".join(w["no"] for w in a["ord"])
            d, etki = a.get("dosya") or {}, a.get("etki") or {}
            if a.get("duyuru"):
                d = {"bolumler": a["bolumler"]}
            ek = [d.get("no", "")] + [b["baslik"] + " " + b["metin"] for b in d.get("bolumler", [])]
            ek += [x["s"] + " " + x["c"] for x in etki.get("sorular", [])]
            if a.get("rakam"):
                r = rakamlar[a["rakam"]]
                ek += [r["sayi_tr"], r["sayi_no"]] + [b["baslik"] + " " + b.get("metin", "") for b in r["bloklar"]]
            months.setdefault(i["dato"][:7], {})[a["id"]] = " ".join([a["tr"], a["bakgrunn"], a["no"], words, a["kilde"]["navn"], *ek]).strip()
    out = ROOT / "data" / "arama"
    out.mkdir(exist_ok=True)
    for m, texts in months.items():
        (out / f"{m}.json").write_text(json.dumps(texts, ensure_ascii=False, indent=0), encoding="utf-8")


def validate_prat(topics, where):
    """Småprat topics: a day's "prat" list or the evergreen data/prat-her-zaman.json."""
    for p in topics:
        for k in ("ikon", "tema_tr", "tema_no", "forklaring", "setninger"):
            if not p.get(k):
                fail(f"{where}: Småprat-emne «{p.get('tema_tr', '?')}» mangler {k}")
        if any(not s.get("no") or not s.get("tr") for s in p["setninger"]):
            fail(f"{where}: Småprat-emne «{p['tema_tr']}» har en setning uten no eller tr")


def build_prat(issues):
    """Småprat topics per month (data/prat/YYYY-MM.json), so the archive never loads whole issues."""
    evergreen = ROOT / "data" / "prat-her-zaman.json"
    validate_prat(json.loads(evergreen.read_text(encoding="utf-8")), evergreen.name)
    months = {}
    for i in issues:
        if i.get("prat"):
            validate_prat(i["prat"], i["dato"])
            months.setdefault(i["dato"][:7], {})[i["dato"]] = i["prat"]
    out = ROOT / "data" / "prat"
    out.mkdir(exist_ok=True)
    for m, days in months.items():
        (out / f"{m}.json").write_text(json.dumps(days, ensure_ascii=False, indent=0), encoding="utf-8")


OYUN_GUN = 3  # hur mange dager framover ordet er bestemt; nytt ord kommer ved midnatt, før morgenoppdateringen


def build_word_game(issues, words):
    """Word of the day for the guessing game: data/oyun/YYYY-MM.json, {date: word}.

    A date that already has a word is never changed, so the word stays the same all day.
    Picks a 4-7 letter word from the last week's stories, never war, crime or nynorsk, and no word twice.
    """
    out = ROOT / "data" / "oyun"
    out.mkdir(exist_ok=True)
    plan = {}
    for f in sorted(out.glob("*.json")):
        plan.update(json.loads(f.read_text(encoding="utf-8")))
    tema = {a["id"]: a["tema"] for i in issues for a in with_kose(i) if not a.get("nynorsk")}

    def passer(w):
        rest = w["setning"].lower().replace(w["form"].lower(), "", 1)
        return (re.fullmatch(r"[a-zæøå]{4,7}", w["no"]) and w["klasse"] in ("subst", "verb", "adj", "adv")
                and tema.get(w["artikkel"], "krig") not in ("krig", "krim") and w["no"] not in rest)

    egnet = [w for w in words if passer(w)]
    idag = datetime.datetime.now(zoneinfo.ZoneInfo("Europe/Oslo")).date()
    nye = set()
    for n in range(OYUN_GUN + 1):
        dag = (idag + datetime.timedelta(days=n)).isoformat()
        if dag in plan:
            continue
        brukt = {w["no"] for w in plan.values()}
        uke = (idag - datetime.timedelta(days=7)).isoformat()
        ledig = [w for w in egnet if w["no"] not in brukt]
        valg = [w for w in ledig if w["dato"] >= uke] or ledig or egnet
        if not valg:
            break
        plan[dag] = min(valg, key=lambda w: hashlib.sha1(f"{dag}{w['no']}".encode()).hexdigest())
        nye.add(dag)
    for m in {d[:7] for d in nye}:
        (out / f"{m}.json").write_text(json.dumps({d: plan[d] for d in sorted(plan) if d.startswith(m)}, ensure_ascii=False, indent=1), encoding="utf-8")
    print("Günün kelimesi: " + ", ".join(f"{d} «{plan[d]['no']}» ({plan[d]['tr']})" for d in sorted(plan) if d >= idag.isoformat()))


TARIHTE_FELT = ("yil", "yer", "tur", "ikon", "tittel_tr", "tittel_no", "tr", "no", "kilde")


def build_history():
    """Check the hand-written data/tarihte/YYYY-MM.json ({date: [events]}) and return all its dates.

    Days are written ahead; the site shows a day from midnight Norwegian time.
    """
    gunler = {}
    for f in sorted((ROOT / "data" / "tarihte").glob("*.json")):
        for dag, olaylar in json.loads(f.read_text(encoding="utf-8")).items():
            hvor = f"tarihte/{f.name}: {dag}"
            try:
                datetime.date.fromisoformat(dag)
            except ValueError:
                fail(f"{hvor} er ikke en gyldig dato")
            if not dag.startswith(f.stem):
                fail(f"{hvor} ligger i feil månedsfil")
            for o in olaylar:
                mangler = [k for k in TARIHTE_FELT if not o.get(k)]
                if mangler:
                    fail(f"{hvor} «{o.get('tittel_tr', '?')}» mangler {', '.join(mangler)}")
                if o["yer"] not in ("norge", "dunya") or o["tur"] not in ("ciddi", "ilginc", "komik"):
                    fail(f"{hvor} «{o['tittel_tr']}» har ukjent 'yer' eller 'tur'")
                if not re.search(r"\d", str(o["yil"])):
                    fail(f"{hvor} «{o['tittel_tr']}»: 'yil' må ha et årstall (rekkefølgen kommer av det)")
                if not o["kilde"].get("navn") or not o["kilde"].get("url", "").startswith("https://"):
                    fail(f"{hvor} «{o['tittel_tr']}»: kilde må ha navn og https-url")
            if len(olaylar) < 3 or 2 * sum(o["yer"] == "norge" for o in olaylar) < len(olaylar):
                fail(f"{hvor} må ha minst 3 hendelser, og minst halvparten fra Norge")
            gunler[dag] = olaylar
    idag = datetime.datetime.now(zoneinfo.ZoneInfo("Europe/Oslo")).date()
    eksik = [d for d in ((idag + datetime.timedelta(days=n)).isoformat() for n in range(3)) if d not in gunler]
    if eksik:
        print(f"NOT: «Tarihte bugün» yazılmamış günler: {', '.join(eksik)} (sabah güncellemesinde eklenir)")
    return sorted(gunler, reverse=True)


RAKAM_FELT = ("sayi", "birim", "sayi_tr", "sayi_no", "bloklar", "kaynaklar")


def load_numbers(issues):
    """Check the figures behind the «Rakamlarla Norveç» stories (data/rakamlar/<topic>.json) and return {topic: figures}.

    A story uses them with "rakam": "<topic>"; a topic is only shown on the site once its story is published.
    """
    konular = {}
    for f in sorted((ROOT / "data" / "rakamlar").glob("*.json")):
        hvor, r = f"rakamlar/{f.name}", json.loads(f.read_text(encoding="utf-8"))
        mangler = [k for k in RAKAM_FELT if not r.get(k)]
        if mangler:
            fail(f"{hvor} mangler {', '.join(mangler)}")
        tall = lambda x: isinstance(x, (int, float)) and not isinstance(x, bool)
        if not tall(r["sayi"]):
            fail(f"{hvor}: 'sayi' må være et tall uten punktum")
        validate_sources(r["kaynaklar"], hvor)
        for b in r["bloklar"]:
            navn, tip = f"{hvor} «{b.get('baslik', '?')}»", b.get("tip")
            ok = bool(b.get("baslik")) and (
                (tip == "metin" and bool(b.get("metin")))
                or (tip == "cubuk" and len(b.get("veri", [])) > 1 and all(v.get("ad") and tall(v.get("deger")) and v["deger"] >= 0 for v in b["veri"]))
                or (tip == "cizgi" and len(b.get("x", [])) > 1 and 1 <= len(b.get("seriler", [])) <= 2
                    and all(s.get("ad") and len(s["deger"]) == len(b["x"]) and all(map(tall, s["deger"])) for s in b["seriler"]))
                or (tip == "tablo" and bool(b.get("satirlar")) and all(len(s) == len(b.get("basliklar", [])) for s in b["satirlar"])))
            if not ok:
                fail(f"{navn}: ugyldig blokk (tip: cubuk, cizgi, tablo eller metin; se siste fil)")
        if not any(b["tip"] in ("cubuk", "cizgi") for b in r["bloklar"]) or not any(b["tip"] == "tablo" for b in r["bloklar"]):
            fail(f"{hvor} må ha minst én grafikk og én tabell")
        konular[f.stem] = r
    brukt = [a["rakam"] for i in issues for a in i.get("artikler", []) if a.get("rakam")]
    ukjent = [k for k in brukt if k not in konular]
    if ukjent or len(brukt) != len(set(brukt)):
        fail(f"'rakam' må være navnet på en fil i data/rakamlar, og hver fil brukes i bare én sak: {', '.join(ukjent or brukt)}")
    if set(konular) - set(brukt):
        print(f"NOT: haberi henüz çıkmayan rakam konuları (sitede görünmez): {', '.join(sorted(set(konular) - set(brukt)))}")
    uke = (datetime.datetime.now(zoneinfo.ZoneInfo("Europe/Oslo")).date() - datetime.timedelta(days=7)).isoformat()
    if not any(i["dato"] > uke and (a.get("rakam") or a.get("arac")) for i in issues for a in i.get("artikler", [])):
        print("NOT: son yedi günde «Rakamlarla Norveç» haberi yok (cuma sabahı eklenir, bkz. planlar/rakamlar-konular.md)")
    return konular


ALM_FELT = ("gun", "sira", "ikon", "seksjon", "tema", "tittel_tr", "tittel_no", "giris", "bilde", "olaylar")
ALM_OLAY = ("tarih", "ne_zaman", "tema", "tittel_tr", "tittel_no", "tr", "no", "bilde", "kilde")


def build_almanac(all_ids):
    """Check the year-end almanac (data/almanak/<date>.json, one part a day) and return its cards, oldest first.

    Parts are written ahead; the site shows one from midnight on its date.
    """
    deler = []
    for f in sorted((ROOT / "data" / "almanak").glob("*.json")):
        hvor, d = f"almanak/{f.name}", json.loads(f.read_text(encoding="utf-8"))

        def krev(ting, felt, navn):
            mangler = [k for k in felt if not ting.get(k)]
            if mangler:
                fail(f"{hvor} «{navn}» mangler {', '.join(mangler)}")
            validate_photo(ting["bilde"], f"{hvor} «{navn}»")
        krev(d, ALM_FELT, "forside")
        if d["seksjon"] not in ("norge", "agder", "verden"):
            fail(f"{hvor}: ukjent seksjon {d['seksjon']}")
        if d["gun"] != f.stem:
            fail(f"{hvor}: 'gun' må være lik filnavnet")
        for o in d["olaylar"]:
            krev(o, ALM_OLAY, o.get("tittel_tr", "?"))
            validate_sources([o["kilde"]], f"{hvor} «{o['tittel_tr']}»")
            if o.get("haber") and o["haber"] not in all_ids:
                fail(f"{hvor} «{o['tittel_tr']}»: 'haber' {o['haber']} finnes ikke")
        if d.get("kelime"):
            krev(d["kelime"], ("kelime", "tema", "tr", "no", "liste", "bilde", "kilde"), "kelime")
        for v in d.get("veda", []):
            krev(v, ("ad", "tarih", "yas", "kim", "tema", "bilde"), v.get("ad", "?"))
        for o in d["olaylar"] + d.get("kisa", []):  # rekkefølgen: "ne_zaman" er en dato i almanakkens år
            try:
                ok = datetime.date.fromisoformat(o["ne_zaman"]).year == int(f.stem[:4]) and o["tarih"]
            except (KeyError, ValueError):
                ok = False
            if not ok:
                fail(f"{hvor}: «{o.get('tittel_tr') or o.get('kisa')}» må ha 'tarih' og 'ne_zaman' (YYYY-MM-DD i samme år)")
        if any(not o.get("kisa") for o in d.get("kisa", [])):
            fail(f"{hvor}: hver linje i 'kisa' må ha teksten i 'kisa'")
        for t in d.get("test", []):
            if not t.get("q") or not t.get("aciklama") or len(t.get("svar", [])) != 3 or t.get("riktig") not in (0, 1, 2):
                fail(f"{hvor}: ugyldig testspørsmål «{t.get('q', '?')}» (q, svar[3], riktig, aciklama)")
        if d.get("kaynaklar"):
            validate_sources(d["kaynaklar"], hvor)
        deler.append({k: d[k] for k in ("gun", "sira", "ikon", "seksjon", "tema", "tittel_tr", "tittel_no", "bilde", "odak", "giris") if k in d})
    return deler


def with_kose(issue):
    """The day's articles plus the opinion piece, which has the same words, share page and reading page."""
    return issue.get("artikler", []) + ([issue["kose"]] if issue.get("kose") else [])


def build_share_pages(issues, almanak):
    """h/<id>.html: title and picture for WhatsApp/Facebook previews; people are sent on to the story."""
    out = ROOT / "h"
    out.mkdir(exist_ok=True)
    keep = set()
    e = lambda s: htmllib.escape(str(s), quote=True)
    for i in issues:
        for a in with_kose(i):
            ozet = a["tr"].split("\n")[0]
            img = (a.get("bilde") or {}).get("url") or (
                f"{SITE}assets/galeri/{a['galeri']}.jpg" if a.get("galeri") else f"{SITE}assets/paylas/{'duyuru' if a.get('duyuru') else a['tema']}.jpg")
            to = f"../#/haber/{a['id']}"
            (out / f"{a['id']}.html").write_text(f"""<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(a['tittel_tr'])} – Dagens Gündem</title>
<meta name="description" content="{e(ozet)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Dagens Gündem">
<meta property="og:title" content="{e(a['tittel_tr'])}">
<meta property="og:description" content="{e(ozet)}">
<meta property="og:url" content="{SITE}h/{e(a['id'])}.html">
<meta property="og:image" content="{e(img)}">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace("{to}")</script>
</head><body><p><a href="{to}">{e(a['tittel_tr'])}</a></p></body></html>
""", encoding="utf-8")
            keep.add(f"{a['id']}.html")
    # Delt resultat fra ordspillet og navnesøket: egen tittel og bilde i WhatsApp
    for side, tittel, tekst in [
        ("gunun-kelimesi", "Günün kelimesini bulabilir misin?", "Haberlerden seçilen Norveççe kelimeyi 6 denemede bul. Her gün yeni bir kelime."),
        ("isim", "Norveç'te kaç adaşın var?", "Adını yaz, Norveç'te kaç kişide olduğunu gör."),
    ]:
        to = f"../#/{side}"
        (out / f"{side}.html").write_text(f"""<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{tittel} – Dagens Gündem</title>
<meta name="description" content="{tekst}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Dagens Gündem">
<meta property="og:title" content="{tittel}">
<meta property="og:description" content="{tekst}">
<meta property="og:url" content="{SITE}h/{side}.html">
<meta property="og:image" content="{SITE}assets/paylas/{side}.jpg">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace("{to}")</script>
</head><body><p><a href="{to}">{tittel}</a></p></body></html>
""", encoding="utf-8")
        keep.add(f"{side}.html")
    for b in almanak:
        ad, to = f"{b['gun']}-almanak.html", f"../#/haber/{b['gun']}-almanak"
        tittel, ozet = f"{b['gun'][:4]} Almanağı: {b['tittel_tr']}", b["giris"].split("\n")[0]
        (out / ad).write_text(f"""<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(tittel)} – Dagens Gündem</title>
<meta name="description" content="{e(ozet)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Dagens Gündem">
<meta property="og:title" content="{e(tittel)}">
<meta property="og:description" content="{e(ozet)}">
<meta property="og:url" content="{SITE}h/{ad}">
<meta property="og:image" content="{e(b['bilde']['url'])}">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace("{to}")</script>
</head><body><p><a href="{to}">{e(tittel)}</a></p></body></html>
""", encoding="utf-8")
        keep.add(ad)
    keep.add("rakam-2026-12-25.html")  # eldre delt lenke til leiesaken; skrives ikke av build
    for f in out.glob("*.html"):
        if f.name not in keep:
            f.unlink()


def validate_gallery(issues):
    """'galeri' must name a drawing in data/galeri.json that also has its picture file."""
    katalog = {g["id"] for g in json.loads((ROOT / "data" / "galeri.json").read_text(encoding="utf-8"))}
    for i in issues:
        for a in with_kose(i):
            g = a.get("galeri")
            if g and (g not in katalog or not (ROOT / "assets" / "galeri" / f"{g}.jpg").exists()):
                fail(f"{i['dato']}.json: {a['id']} galeri «{g}» finnes ikke (se python3 scripts/galeri.py)")


def validate_photo(b, hvor):
    mangler = [k for k in ("url", "kreditt", "lisens", "side", "alt") if not b.get(k)]
    if mangler:
        fail(f"{hvor}: 'bilde' mangler {', '.join(mangler)}")


def validate_photos(issues):
    """Every photo needs its author and licence, both in the news and in the photo archive (data/foto.json)."""
    arkiv = json.loads((ROOT / "data" / "foto.json").read_text(encoding="utf-8"))
    if len({f["id"] for f in arkiv}) != len(arkiv):
        fail("data/foto.json: samme id brukt to ganger")
    bilder = [(f"foto.json: {f['id']}", f["bilde"]) for f in arkiv]
    bilder += [(f"{i['dato']}.json: {a['id']}", a["bilde"]) for i in issues for a in with_kose(i) if a.get("bilde")]
    for hvor, b in bilder:
        validate_photo(b, hvor)


def warn_gallery_repeats(haberler):
    """The same picture twice within ten cards looks like a mistake in the stream."""
    sist = {}
    for n, a in enumerate(haberler):
        g = (a.get("bilde") or {}).get("url") or a.get("galeri")
        if g and n - sist.get(g, -99) < 10:
            print(f"UYARI: aynı resim akışta birbirine çok yakın iki haberde: {a['id']} ({g.rsplit('/', 1)[-1]})")
        if g:
            sist[g] = n


def validate_sources(kilder, hvor):
    if not kilder or any(not k.get("navn") or not k.get("url", "").startswith("https://") for k in kilder):
        fail(f"{hvor}: 'kaynaklar' må ha minst én kilde med 'navn' og https-'url'")


# Fikret 2026-12-26: readers find "who does this concern?" headings condescending.
KIMI_BASLIK = re.compile(r"(kim|hangi).*(ilgilendir|kapsıyor|etkiliyor)|kimler için|kimlere yönelik", re.I)


def validate_depth(a, navn):
    """Optional depth fields: dosya (long story), etki (what it means for the reader)."""
    hvor = f"{navn}: {a['id']}"
    if a.get("dosya"):
        d = a["dosya"]
        bol = d.get("bolumler", [])
        if len(bol) < 3 or any(not b.get("baslik") or not b.get("metin") for b in bol):
            fail(f"{hvor} dosya.bolumler må ha minst 3 deler med 'baslik' og 'metin'")
        if not d.get("no"):
            fail(f"{hvor} dosya mangler 'no' (lengre tekst på lett norsk)")
        validate_sources(d.get("kaynaklar"), f"{hvor} dosya")
    basliklar = [b.get("baslik", "") for b in (a.get("dosya") or {}).get("bolumler", [])]
    basliklar += [x.get("s", "") for x in (a.get("etki") or {}).get("sorular", [])]
    for b in basliklar:
        if KIMI_BASLIK.search(b):
            fail(f"{hvor}: «{b}» başlığı kullanılmaz (CLAUDE.md, «Kimi ilgilendiriyor?» başlığı yok)")
    if a.get("etki"):
        sorular = a["etki"].get("sorular", [])
        if not 2 <= len(sorular) <= 6 or any(not x.get("s") or not x.get("c") for x in sorular):
            fail(f"{hvor} etki.sorular må ha 2-6 spørsmål med 's' og 'c'")
        validate_sources(a["etki"].get("kaynaklar"), f"{hvor} etki")


def validate_jobs(a, navn):
    """Optional job ads ("ilanlar"); "son" (deadline) is left out when the ad has none."""
    if "ilanlar" not in a:
        return
    hvor = f"{navn}: {a['id']} ilanlar"
    if not isinstance(a["ilanlar"], list) or not a["ilanlar"]:
        fail(f"{hvor} må være en liste med minst én annonse")
    for x in a["ilanlar"]:
        for k in ("is_tr", "is_no", "isveren", "yer", "url"):
            if not x.get(k):
                fail(f"{hvor} mangler '{k}'")
        if not x["url"].startswith("https://"):
            fail(f"{hvor}: url må være https")
        if "son" in x:
            try:
                datetime.date.fromisoformat(x["son"])
            except (TypeError, ValueError):
                fail(f"{hvor}: 'son' må være YYYY-MM-DD")


def validate_related(issue, all_ids):
    for a in issue.get("artikler", []):
        ilgili = a.get("ilgili", [])
        if not isinstance(ilgili, list) or len(ilgili) > 3 or a["id"] in ilgili or not set(ilgili) <= all_ids:
            fail(f"{issue['dato']}.json: {a['id']} 'ilgili' må være 1-3 id-er til andre saker som finnes")


def validate_time(a, navn):
    try:
        if parse_time(a["publisert"]).tzinfo is None:
            raise ValueError
    except ValueError:
        fail(f"{navn}: {a['id']} publisert må være ISO-tid med tidssone (kjør scripts/publisert.py)")


def validate_words(a, navn):
    for w in a["ord"]:
        for k in ("no", "tr", "setning", "setning_tr", "klasse", "form"):
            if not w.get(k):
                fail(f"{navn}: {a['id']} ord {w.get('no')} mangler '{k}'")
        if w["klasse"] not in KLASSER:
            fail(f"{navn}: {a['id']} ord {w['no']}: ukjent klasse {w['klasse']}")
        if w["klasse"] == "subst" and w.get("kjonn") not in ("en", "ei", "et"):
            fail(f"{navn}: {a['id']} substantiv {w['no']} mangler kjonn (en/ei/et)")
        if w["form"].lower() not in w["setning"].lower():
            fail(f"{navn}: {a['id']} ord {w['no']}: form «{w['form']}» finnes ikke i setningen")


def validate_kose(issue, brukt):
    k, navn = issue.get("kose"), f"{issue['dato']}.json"
    if not k:
        return
    if k.get("id") != f"{issue['dato']}-kose":
        fail(f"{navn}: kose.id må være {issue['dato']}-kose")
    for felt in KOSE_REQUIRED:
        if not k.get(felt):
            fail(f"{navn}: kose mangler '{felt}'")
    if not k["alinti"].get("no") or not k["alinti"].get("tr"):
        fail(f"{navn}: kose.alinti må ha 'no' og 'tr'")
    if len(k["alinti"]["no"].split()) > 40:
        fail(f"{navn}: kose.alinti er for lang (maks 40 ord, opphavsrett)")
    if not k["kilde"].get("navn") or not k["kilde"].get("url", "").startswith("https://"):
        fail(f"{navn}: kose.kilde må ha navn og https-url")
    if k["kilde"].get("abonnement"):
        fail(f"{navn}: kose må være en åpen tekst, ikke abonnement")
    if k["kilde"]["url"] in brukt:
        fail(f"{navn}: kose er allerede brukt {brukt[k['kilde']['url']]}")
    brukt[k["kilde"]["url"]] = issue["dato"]
    validate_time(k, navn)
    validate_words(k, navn)


def validate(issue, path):
    if not issue.get("oppdatert"):
        fail(f"{path.name}: mangler 'oppdatert' (tidspunkt for siste oppdatering)")
    if issue.get("dato") != path.stem:
        fail(f"{path.name}: dato ({issue.get('dato')}) må være lik filnavnet")
    if sum(1 for a in issue.get("artikler", []) if a.get("dosya")) > 1:
        fail(f"{path.name}: bare én sak per dag kan ha 'dosya'")
    ids = set()
    for a in issue.get("artikler", []):
        if a.get("duyuru"):  # sitenin kendi duyurusu: kelime, bakgrunn ve dış kaynak yok
            a.setdefault("ord", [])
            a.setdefault("bakgrunn", "")
            if not a.get("bolumler") or any(not b.get("baslik") or not b.get("metin") or b.get("dugme", "ekle") not in ("ekle", "yaz") for b in a["bolumler"]):
                fail(f"{path.name}: {a['id']} duyuru trenger 'bolumler' med 'baslik' og 'metin' ('dugme': ekle | yaz)")
        for k in REQUIRED:
            if a.get("duyuru") and k in ("ord", "bakgrunn"):
                continue
            if k not in a or a[k] in ("", None, []):
                fail(f"{path.name}: artikkel {a.get('id')} mangler '{k}'")
        if a["seksjon"] not in SECTIONS:
            fail(f"{path.name}: ukjent seksjon {a['seksjon']}")
        if not re.fullmatch(r"[a-z0-9-]+", a["id"]):
            fail(f"{path.name}: id {a['id']} kan bare ha a-z, 0-9 og -")
        if a["seksjon"] == "agder" and not a.get("yer"):
            fail(f"{path.name}: {a['id']} mangler 'yer' (f.eks. [\"arendal\"], eller [\"agder\"] for hele fylket)")
        for felt, lov in (("yer", YERLER), ("konular", KONULAR)):
            if not isinstance(a.get(felt, []), list) or not set(a.get(felt, [])) <= lov:
                fail(f"{path.name}: {a['id']} '{felt}' må være en liste med verdier fra: {', '.join(sorted(lov))}")
        if a.get("arac") and a["arac"] not in ARACLAR:
            fail(f"{path.name}: {a['id']} ukjent 'arac' {a['arac']}")
        if a["id"] in ids:
            fail(f"{path.name}: dobbel id {a['id']}")
        ids.add(a["id"])
        if not a["id"].startswith(path.stem + "-"):
            fail(f"{path.name}: id {a['id']} må begynne med datoen {path.stem}-")
        validate_time(a, path.name)
        if not a["kilde"].get("url", "").startswith("https://"):
            fail(f"{path.name}: {a['id']} kilde.url må starte med https://")
        validate_words(a, path.name)
        validate_depth(a, path.name)
        validate_jobs(a, path.name)
        q = a.get("quiz")
        if q and not (0 <= q.get("riktig", -1) < len(q.get("svar", []))):
            fail(f"{path.name}: {a['id']} quiz.riktig utenfor svar")


def validate_poll(issue, all_ids):
    an, navn = issue.get("anket"), f"{issue['dato']}.json"
    if not an:
        return
    if not an.get("soru") or not an.get("soru_no"):
        fail(f"{navn}: anket mangler 'soru' eller 'soru_no'")
    valg = an.get("secenekler", [])
    if not 2 <= len(valg) <= 4 or any(not v.get("tr") or not v.get("no") for v in valg):
        fail(f"{navn}: anket.secenekler må ha 2-4 valg med 'tr' og 'no'")
    if an.get("haber") and an["haber"] not in all_ids:
        fail(f"{navn}: anket.haber {an['haber']} finnes ikke")


def main():
    files = sorted(ISSUES.glob("*.json"))
    if not files:
        fail("ingen utgaver i data/issues")
    issues = []
    for f in files:
        try:
            issue = json.loads(f.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            fail(f"{f.name}: ugyldig JSON: {e}")
        validate(issue, f)
        stamp_added(issue, f)
        issues.append(issue)

    all_ids = {a["id"] for i in issues for a in i.get("artikler", [])}
    brukt = {}
    for i in issues:
        validate_poll(i, all_ids)
        validate_related(i, all_ids)
        validate_kose(i, brukt)
    validate_gallery(issues)
    validate_photos(issues)
    issues.sort(key=lambda i: i["dato"], reverse=True)
    index = {
        "latest": issues[0]["dato"],
        "issues": [
            {"dato": i["dato"], "nummer": i.get("nummer"), "leder_tr": i.get("leder_tr", ""),
             **({"anket": i["anket"]} if i.get("anket") else {}),
             **({"kose": {**{k: i["kose"][k] for k in ("id", "tittel_tr", "tittel_no", "yazar")}, "gazete": i["kose"]["kilde"]["navn"]}}
                if i.get("kose") else {})}
            for i in issues
        ],
        "tarihte": build_history(),
        "almanak": build_almanac(all_ids),
    }
    words, seen = [], set()
    for i in issues:
        for a in with_kose(i):
            for w in a.get("ord", []):
                key = (w["no"].lower(), a["id"])
                if key in seen:
                    continue
                seen.add(key)
                words.append({
                    "no": w["no"], "klasse": w["klasse"], "kjonn": w.get("kjonn"), "form": w["form"],
                    "tr": w["tr"], "setning": w["setning"], "setning_tr": w["setning_tr"], "seksjon": a.get("seksjon", "kose"),
                    "dato": i["dato"], "artikkel": a["id"], "tittel_tr": a["tittel_tr"],
                    "url": a["kilde"]["url"],
                })
    rakamlar = load_numbers(issues)
    feed = build_feed(issues, rakamlar)
    warn_gallery_repeats(feed["haberler"])
    (ROOT / "data" / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
    (ROOT / "data" / "feed.json").write_text(json.dumps(feed, ensure_ascii=False, indent=1), encoding="utf-8")
    (ROOT / "data" / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
    build_search(issues, rakamlar)
    build_prat(issues)
    build_word_game(issues, words)
    build_share_pages(issues, index["almanak"])
    print(f"OK: {len(issues)} utgave(r), {len(words)} ord, siste {index['latest']}")
    if not issues[0].get("anket"):
        print("NOT: günün anketi yok (sabah güncellemesinde eklenir)")
    bugun = [a for a in issues[0].get("artikler", []) if not a.get("duyuru")]
    adet = collections.Counter(a["seksjon"] for a in bugun)
    print(f"Bugün: {len(bugun)} haber (Norveç {adet['norge']}, Agder {adet['agder']}, dünya {adet['verden']}); günlük hedef 40–50")
    ukedag = datetime.date.fromisoformat(issues[0]["dato"]).weekday()
    if ukedag in (1, 3) and not any(a.get("dosya") for a in bugun):
        print("NOT: günün dosyası yok (salı ve perşembe sabahı eklenir)")
    if ukedag == 6 and not issues[0].get("kose"):
        print("NOT: haftanın köşe yazısı yok (pazar sabahı eklenir)")
    stamp_assets(feed["oppdatert"])


def stamp_assets(updated):
    """Give CSS/JS/logo a content-hash version and write version.json.

    index.html carries the same version in a small inline script; when a
    browser serves a stale index.html (iPhone Chrome does), the script sees
    that version.json differs and reloads with a fresh URL. version.json also
    carries the last update time, so open pages fetch the feed only when it changed.
    """
    h = hashlib.sha1(SITE.encode())
    for f in ["assets/style.css", "assets/app.js", "assets/logo-sm.png"]:
        h.update((ROOT / f).read_bytes())
    v = h.hexdigest()[:8]
    page = ROOT / "index.html"
    html = page.read_text(encoding="utf-8")
    html = re.sub(r'(assets/(?:style\.css|app\.js|logo-sm\.png))\?v=[\w]+', rf"\1?v={v}", html)
    html = re.sub(r'var DG_V="[\w]*"', f'var DG_V="{v}"', html)
    html = re.sub(r'var DG_SITE="[^"]*"', f'var DG_SITE="{SITE}"', html)
    html = re.sub(r'(<meta property="og:url" content=")[^"]*', rf"\g<1>{SITE}", html)
    html = re.sub(r'(<meta property="og:image" content=")[^"]*', rf"\g<1>{SITE}assets/logo-sm.png", html)
    page.write_text(html, encoding="utf-8")
    (ROOT / "version.json").write_text(json.dumps({"v": v, "o": updated}) + "\n", encoding="utf-8")
    print(f"Sürüm: {v}")


if __name__ == "__main__":
    main()
