"""Kök dizindeki siteden Apps Script kopyasını (index, styles, script) üretir.

Çalıştırma: python gas/build.py
Apps Script dosya barındırmadığı için görseller ve yazı tipi jsDelivr üzerinden
bu GitHub deposunun main dalından yüklenir.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CDN = "https://cdn.jsdelivr.net/gh/mrtengn-arch/rknpro-web@main/assets/"


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def write(name, text):
    (ROOT / "gas" / name).write_text(text, encoding="utf-8", newline="\n")


html = read("index.html").replace('"assets/', f'"{CDN}')
html = html.replace('<link rel="stylesheet" href="styles.css" />', "<?!= include('styles'); ?>")
html = html.replace('<script src="script.js"></script>', "<?!= include('script'); ?>")
write("index.html", html)
write("styles.html", "<style>\n" + read("styles.css").replace("url(assets/", f"url({CDN}") + "</style>\n")
write("script.html", "<script>\n" + read("script.js") + "</script>\n")
