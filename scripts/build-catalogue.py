"""
Builds public/downloads/nevada-product-catalogue.pdf from content/products.ts.

SAMPLE catalogue: a plain text listing of every category and product on the website, so the
"Download Catalogue" button works. Replace it with the company's designed catalogue PDF when ready.

Run:  python scripts/build-catalogue.py
No third-party packages needed (writes a minimal PDF by hand).
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / "content" / "products.ts").read_text(encoding="utf-8")

cats = re.findall(r'slug: "([a-z-]+)",\s*tagline: "[^"]*",\s*icon: "[^"]*",\s*name: "([^"]+)",\s*description: "([^"]+)"', src)
prods = re.findall(r'name: "([^"]+)", category: "([a-z-]+)", description: "([^"]+)"', src)


def esc(t: str) -> str:
    t = t.replace("—", "-").replace("–", "-").replace("’", "'").replace("&", "&")
    return t.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def wrap(t: str, n: int) -> list[str]:
    words, lines, cur = t.split(), [], ""
    for w in words:
        if len(cur) + len(w) + 1 > n:
            lines.append(cur)
            cur = w
        else:
            cur = f"{cur} {w}".strip()
    return lines + ([cur] if cur else [])


# Build lines: (font, size, text, gap_after)
L = [("F2", 20, "Nevada Engineering Services and Supplies Ltd", 6), ("F1", 12, "Product Catalogue - Smart Engineering . Reliable Solutions", 4),
     ("F1", 9, "Bweyogerere, Kira - Wakiso, Uganda  |  +256 787 827 893  |  nevadaengineeringservices@gmail.com", 18)]
for slug, name, desc in cats:
    L.append(("F2", 14, name, 2))
    L.append(("F1", 9, desc, 8))
    for pname, pcat, pdesc in prods:
        if pcat == slug:
            L.append(("F2", 10.5, "- " + pname, 1))
            for w in wrap(pdesc, 95):
                L.append(("F1", 9.5, "   " + w, 0))
            L.append(("F1", 4, "", 4))
    L.append(("F1", 4, "", 10))
L.append(("F1", 9, "Prices on request. Request a quotation at /quote or on WhatsApp +256 787 827 893.", 0))

# Paginate (A4: 595 x 842 pt)
pages, cur, y = [], [], 800
for font, size, text, gap in L:
    h = size * 1.35 + gap
    if y - h < 50:
        pages.append(cur)
        cur, y = [], 800
    cur.append((font, size, text, y))
    y -= h
pages.append(cur)

objs: list[bytes] = []


def add(b: str | bytes) -> int:
    objs.append(b if isinstance(b, bytes) else b.encode("latin-1", "replace"))
    return len(objs)


font1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
font2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>")
pages_id = len(objs) + 1 + 2 * len(pages)  # placeholder index computed after page objects
page_ids = []
for pg in pages:
    stream = "BT\n" + "".join(f"/{f} {s} Tf 1 0 0 1 50 {y:.1f} Tm ({esc(t)}) Tj\n" for f, s, t, y in pg) + "ET"
    content = add(f"<< /Length {len(stream.encode('latin-1', 'replace'))} >>\nstream\n{stream}\nendstream")
    page_ids.append(add(f"<< /Type /Page /Parent {pages_id} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 {font1} 0 R /F2 {font2} 0 R >> >> /Contents {content} 0 R >>"))
assert len(objs) + 1 == pages_id
add(f"<< /Type /Pages /Kids [{' '.join(f'{p} 0 R' for p in page_ids)}] /Count {len(page_ids)} >>")
catalog = add(f"<< /Type /Catalog /Pages {pages_id} 0 R >>")

out = bytearray(b"%PDF-1.4\n")
offsets = []
for i, o in enumerate(objs, 1):
    offsets.append(len(out))
    out += f"{i} 0 obj\n".encode() + o + b"\nendobj\n"
xref = len(out)
out += f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode()
out += b"".join(f"{o:010d} 00000 n \n".encode() for o in offsets)
out += f"trailer\n<< /Size {len(objs) + 1} /Root {catalog} 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()

dest = ROOT / "public" / "downloads" / "nevada-product-catalogue.pdf"
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_bytes(out)
print(f"wrote {dest} — {len(cats)} categories, {len(prods)} products, {len(pages)} page(s)")
