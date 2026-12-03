#!/usr/bin/env python3
"""Собирает однофайловую версию: dist/vyrezka.html (CSS, JS и SDK Claude внутри)."""

import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
html = (ROOT / "index.html").read_text(encoding="utf-8")


def safe(js: str) -> str:
    # закрывающий тег внутри скрипта оборвал бы его — экранируем
    return js.replace("</script", "<\\/script")


import base64

fonts_css = (ROOT / "css" / "fonts.css").read_text(encoding="utf-8")
# шрифты — внутрь файла, чтобы однофайловая версия работала без интернета
fonts_css = re.sub(
    r"url\(\.\./fonts/([^)]+)\)",
    lambda m: "url(data:font/woff2;base64,"
    + base64.b64encode((ROOT / "fonts" / m.group(1)).read_bytes()).decode()
    + ")",
    fonts_css,
)
html = html.replace('<link rel="stylesheet" href="css/fonts.css">', "<style>\n" + fonts_css + "\n</style>")
css = (ROOT / "css" / "app.css").read_text(encoding="utf-8")
html = html.replace(
    '<link rel="stylesheet" href="css/app.css">', "<style>\n" + css + "\n</style>"
)


def inline(m: re.Match) -> str:
    src = (ROOT / m.group(1)).read_text(encoding="utf-8")
    return "<script>\n" + safe(src) + "\n</script>"


html = re.sub(r'<script src="(js/[a-z0-9-]+\.js)"></script>', inline, html)
sdk = (ROOT / "vendor" / "anthropic-sdk.js").read_text(encoding="utf-8")
html = html.replace(
    "</body>",
    '<script type="text/plain" id="anthropic-sdk-src">'
    + safe(sdk)
    + "</script>\n</body>",
)
assert 'src="js/' not in html, "остались внешние скрипты"
out = ROOT / "dist" / "vyrezka.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"{out} — {out.stat().st_size / 1024:.0f} КБ")
