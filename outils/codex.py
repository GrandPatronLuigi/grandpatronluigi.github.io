"""Lire et écrire les textes du site.

Depuis le 31 déc. 2026, index.html ne contient plus que le sommaire (univers, groupes, titres).
Les textes sont à part et le site ne télécharge que ce qu'on ouvre :
  textes/<fichier>.json          { idPage: html }      (le nom est dans groupe["f"], sa version dans groupe["v"])
  textes/quiz.json               questions du quiz
  textes/<langue>/titres.json    { idPage: titre }
  textes/<langue>/<fichier>.json { idPage: html }
  textes/<langue>/quiz.json

Utilisation :
  import sys; sys.path.insert(0, "outils"); import codex
  s, d = codex.ouvre()                      # d = comme avant : chaque page a "html" et "text", d["codex"]["quiz"] est là
  P = codex.pages(d); P["codex-t10-c6"]["html"] = ...
  codex.enregistre(s, d)                    # réécrit index.html et les fichiers de textes changés, met les versions à jour
  t = codex.langue("en"); codex.enregistre_langue(d, "en", t); codex.enregistre(s, d)
"""
import hashlib, html, json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_RX = re.compile(r'(<script id="data" type="application/json">)(.*?)(</script>)', re.S)
LANGUES = ["en", "es", "it", "de", "ru"]

def _lis(p, defaut=None):
    p = os.path.join(R, p)
    return json.load(open(p, encoding="utf8")) if os.path.exists(p) else defaut

def _ecris(p, x):
    p = os.path.join(R, p); os.makedirs(os.path.dirname(p), exist_ok=True); t = json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    if not os.path.exists(p) or open(p, encoding="utf8").read() != t: open(p, "w", encoding="utf8").write(t)
    return hashlib.sha1(t.encode()).hexdigest()[:8]

def brut(h):
    return html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"<br[^>]*>|</(p|h\d|li|td|th|tr|div|blockquote)>", "\n", h)))

def groupes(d): return [(u, g) for u in d["order"] for g in d[u]["groups"]]
def pages(d): return {s["id"]: s for _, g in groupes(d) for s in g["sections"]}

def nomme(d):
    pris = set()
    for u, g in groupes(d):
        if not g.get("f"):
            n = g.get("id") or u + "-" + re.sub(r"[^a-z0-9]+", "-", g["name"].lower().translate(str.maketrans("éèêàâîïôûç", "eeeaaiiouc"))).strip("-"); g["f"] = n
        assert g["f"] not in pris, g["f"]; pris.add(g["f"])

def ouvre():
    s = open(os.path.join(R, "index.html"), encoding="utf8").read(); d = json.loads(_RX.search(s)[2])
    for _, g in groupes(d):
        t = _lis(f"textes/{g.get('f')}.json", {})
        for x in g["sections"]:
            if x["id"] in t: x["html"] = t[x["id"]]; x["text"] = brut(x["html"])
    q = _lis("textes/quiz.json")
    if q is not None: d["codex"]["quiz"] = q
    return s, d

def enregistre(s, d):
    nomme(d); d = json.loads(json.dumps(d)); qv = {"fr": _ecris("textes/quiz.json", d["codex"].pop("quiz"))}
    for _, g in groupes(d):
        g["v"] = {"fr": _ecris(f"textes/{g['f']}.json", {x["id"]: x["html"] for x in g["sections"] if "html" in x})}
        for x in g["sections"]: x.pop("html", None); x.pop("text", None)
        for l in LANGUES:
            p = f"textes/{l}/{g['f']}.json"; t = _lis(p)
            if t is not None: g["v"][l] = _ecris(p, t)
    tv = {}
    for l in LANGUES:
        if os.path.exists(os.path.join(R, f"textes/{l}/titres.json")): tv[l] = _ecris(f"textes/{l}/titres.json", _lis(f"textes/{l}/titres.json"))
        if os.path.exists(os.path.join(R, f"textes/{l}/quiz.json")): qv[l] = _ecris(f"textes/{l}/quiz.json", _lis(f"textes/{l}/quiz.json"))
    d["codex"]["nq"] = {l: sum(1 for q in _lis("textes/" + ("" if l == "fr" else l + "/") + "quiz.json") if q) for l in qv}
    d["qv"], d["tv"] = qv, tv
    n = json.dumps(d, ensure_ascii=False).replace("</", "<\\/")
    open(os.path.join(R, "index.html"), "w", encoding="utf8").write(_RX.sub(lambda m: m[1] + n + m[3], s, count=1))

def langue(l):
    """{ idPage: {"title", "html"} , "__quiz": [...] }"""
    t = {k: {"title": v} for k, v in (_lis(f"textes/{l}/titres.json", {})).items()}
    for f in os.listdir(os.path.join(R, "textes", l)):
        if f not in ("titres.json", "quiz.json"):
            for k, v in _lis(f"textes/{l}/{f}").items(): t[k]["html"] = v
    t["__quiz"] = _lis(f"textes/{l}/quiz.json"); return t

def enregistre_langue(d, l, t):
    nomme(d); _ecris(f"textes/{l}/titres.json", {k: v["title"] for k, v in t.items() if k != "__quiz"})
    if t.get("__quiz"): _ecris(f"textes/{l}/quiz.json", t["__quiz"])
    for _, g in groupes(d):
        h = {x["id"]: t[x["id"]]["html"] for x in g["sections"] if x["id"] in t}
        if h: _ecris(f"textes/{l}/{g['f']}.json", h)
