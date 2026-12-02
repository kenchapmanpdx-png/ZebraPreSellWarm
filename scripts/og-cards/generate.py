#!/usr/bin/env python3
"""Generate the per-ingredient 1200x630 share cards.

Output, per ingredient route:
  client/public/images/og/<slug>.jpg       og:image, Article.image, 1200w on-page
  client/public/images/og/<slug>-600.webp  600w on-page
  client/src/data/ogCardVersions.ts        hash of the text drawn on each card

Card text (name, form, dose) comes from client/src/data/ingredients.ts via
export-card-data.ts, so a dose change cannot leave a stale card behind:
scripts/og-cards/check.ts fails the build until this script is re-run.

Needs: Node (npx tsx), Google Chrome or Chromium, Pillow.
Usage (repo root): python3 scripts/og-cards/generate.py [--only slug,slug] [--prune]
"""
import argparse
import base64
import html
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OG_DIR = ROOT / "client/public/images/og"
VERSIONS_TS = ROOT / "client/src/data/ogCardVersions.ts"
FONTS = ROOT / "node_modules/@fontsource-variable"
SITE = "wellnessforzebras.com"

FONT_FILES = {
    "Playfair": [("normal", FONTS / "playfair-display/files/playfair-display-latin-wght-normal.woff2"),
                 ("italic", FONTS / "playfair-display/files/playfair-display-latin-wght-italic.woff2")],
    "Montserrat": [("normal", FONTS / "montserrat/files/montserrat-latin-wght-normal.woff2")],
}


def font_faces() -> str:
    css = []
    for family, files in FONT_FILES.items():
        for style, path in files:
            b64 = base64.b64encode(path.read_bytes()).decode()
            css.append(
                f"@font-face{{font-family:'{family}';font-style:{style};font-weight:100 900;"
                f"src:url(data:font/woff2;base64,{b64}) format('woff2');}}"
            )
    return "\n".join(css)


CSS = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden;background:#EBE8E1}
body{position:relative;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.bar{position:absolute;left:0;top:0;width:18px;height:630px;background:#B26B4D}
.wordmark{position:absolute;left:72px;top:60px;font:700 48px/1 'Playfair',serif;color:#3D3733;letter-spacing:-0.5px}
.wordmark span{color:#B36B4D}
.eyebrow{position:absolute;left:72px;top:142px;font:700 19px/1 'Montserrat',sans-serif;color:#8F5238;letter-spacing:0.6px;text-transform:uppercase}
.badge{position:absolute;left:1044px;top:52px;width:84px;height:84px;border-radius:14px;background:#0F2A23;color:#EBE8E1;font:700 54px/84px 'Playfair',serif;text-align:center}
.main{position:absolute;left:72px;top:204px;width:1056px;height:330px;overflow:hidden}
.name{font:700 78px/1.06 'Playfair',serif;color:#3D3733;letter-spacing:-0.5px;white-space:nowrap}
.name.wrap{white-space:normal}
.form{margin-top:10px;font:italic 400 28px/1.28 'Playfair',serif;color:#6B655F}
.dose{margin-top:26px;font:400 33px/1.3 'Montserrat',sans-serif;color:#3D3733}
.rule{position:absolute;left:72px;top:552px;width:1056px;height:1px;background:#C8C5BE}
.foot{position:absolute;left:72px;top:569px;width:1056px;display:flex;justify-content:space-between;font:500 22px/1.2 'Montserrat',sans-serif}
.url{color:#8F5238;white-space:nowrap}
.tag{color:#5D5752;white-space:nowrap}
"""

FIT_JS = """
document.fonts.ready.then(function(){
  var main=document.querySelector('.main'), name=document.querySelector('.name'),
      form=document.querySelector('.form'), dose=document.querySelector('.dose'),
      foot=document.querySelector('.foot'), url=document.querySelector('.url'), tag=document.querySelector('.tag');
  var ns=78; while(name.scrollWidth>name.clientWidth && ns>56){ns-=2;name.style.fontSize=ns+'px';}
  if(name.scrollWidth>name.clientWidth){name.classList.add('wrap');}
  var fs=28, ds=33, guard=0;
  while(main.scrollHeight>main.clientHeight && guard++<40){
    if(ds>25){ds-=1;dose.style.fontSize=ds+'px';}
    else if(fs>21){fs-=1;form.style.fontSize=fs+'px';}
    else if(ns>50){ns-=2;name.style.fontSize=ns+'px';}
    else break;
  }
  if(url.offsetWidth+tag.offsetWidth+40>foot.clientWidth){tag.style.display='none';}
  document.body.setAttribute('data-fit', main.scrollHeight>main.clientHeight ? 'overflow' : 'ok');
});
"""


def card_html(card: dict, faces: str) -> str:
    e = html.escape
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>{faces}\n{CSS}</style></head>
<body>
<div class="bar"></div>
<div class="wordmark">Zebra<span>Thrive</span></div>
<div class="eyebrow">Ingredient&nbsp;&nbsp;&middot;&nbsp;&nbsp;Evidence, dose, safety</div>
<div class="badge">Z</div>
<div class="main">
  <div class="name">{e(card['name'])}</div>
  <div class="form">{e(card['form'])}</div>
  <div class="dose">{e(card['dose'])}</div>
</div>
<div class="rule"></div>
<div class="foot"><span class="url">{SITE}/ingredients/{e(card['slug'])}</span><span class="tag">Forms, doses and excipients disclosed</span></div>
<script>{FIT_JS}</script>
</body></html>"""


def find_chrome() -> str:
    for c in (os.environ.get("CHROME_PATH"), "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"):
        if c and shutil.which(c):
            return shutil.which(c)
    sys.exit("[og-cards] Chrome/Chromium not found (set CHROME_PATH)")


def render(chrome: str, html_path: Path, png_path: Path) -> None:
    cmd = [chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
           "--force-device-scale-factor=1", "--window-size=1200,630", "--virtual-time-budget=4000",
           "--default-background-color=EBE8E1FF", f"--screenshot={png_path}", html_path.as_uri()]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)


def check_fit(chrome: str, html_path: Path) -> str:
    out = subprocess.run([chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--window-size=1200,630",
                          "--virtual-time-budget=4000", "--dump-dom", html_path.as_uri()],
                         check=True, capture_output=True, text=True, timeout=120).stdout
    return "overflow" if 'data-fit="overflow"' in out else ("ok" if 'data-fit="ok"' in out else "unknown")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="comma-separated slugs")
    ap.add_argument("--prune", action="store_true", help="delete card files with no ingredient route")
    args = ap.parse_args()

    data = json.loads(subprocess.run(["npx", "tsx", "scripts/og-cards/export-card-data.ts"], cwd=ROOT,
                                     check=True, capture_output=True, text=True).stdout)
    only = set(args.only.split(",")) if args.only else None
    chrome = find_chrome()
    faces = font_faces()
    OG_DIR.mkdir(parents=True, exist_ok=True)

    versions = {}
    if VERSIONS_TS.exists() and only:
        for line in VERSIONS_TS.read_text().splitlines():
            line = line.strip()
            if line.startswith('"') and '":' in line:
                k, v = line.rstrip(",").split(":", 1)
                versions[k.strip('" ')] = v.strip().strip('"')

    with tempfile.TemporaryDirectory() as tmp:
        tmpd = Path(tmp)
        for card in data:
            slug = card["slug"]
            versions[slug] = card["hash"]
            if only and slug not in only:
                continue
            hp, pp = tmpd / f"{slug}.html", tmpd / f"{slug}.png"
            hp.write_text(card_html(card, faces), encoding="utf-8")
            fit = check_fit(chrome, hp)
            render(chrome, hp, pp)
            im = Image.open(pp).convert("RGB")
            if im.size != (1200, 630):
                im = im.crop((0, 0, 1200, 630))
            im.save(OG_DIR / f"{slug}.jpg", "JPEG", quality=86, optimize=True, progressive=True)
            im.resize((600, 315), Image.LANCZOS).save(OG_DIR / f"{slug}-600.webp", "WEBP", quality=82, method=6)
            print(f"[og-cards] {slug}: {card['hash']} fit={fit}")

    live = {c["slug"] for c in data}
    if args.prune:
        for f in sorted(OG_DIR.iterdir()):
            stem = f.name.replace("-600.webp", "").replace(".jpg", "").replace(".webp", "")
            if stem not in live:
                f.unlink()
                print(f"[og-cards] pruned {f.name}")

    lines = [
        "/* client/src/data/ogCardVersions.ts",
        " *",
        " * GENERATED by scripts/og-cards/generate.py. Do not edit by hand.",
        " * Hash of the text drawn on each ingredient share card (name, form, dose).",
        " * Appended to the card URLs as ?v=<hash> so a regenerated card gets a new",
        " * URL (the /images path is cached as immutable), and checked against the",
        " * ingredient data at build time by scripts/og-cards/check.ts.",
        " */",
        "export const OG_CARD_VERSIONS: Record<string, string> = {",
    ]
    for c in data:
        lines.append(f'  "{c["slug"]}": "{versions[c["slug"]]}",')
    lines.append("};")
    VERSIONS_TS.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"[og-cards] wrote {VERSIONS_TS.relative_to(ROOT)} ({len(data)} cards)")


if __name__ == "__main__":
    main()
