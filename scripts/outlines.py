# Takes the letter shapes, widths and kerning out of our own (open source) fonts, so logos can be drawn as outlines.
# Run it again only when a font is added: python3 scripts/outlines.py
import json, os, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb, io
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); fonts = json.load(open(root + "/src/site/fonts.json")); out = root + "/public/outlines"; os.makedirs(out, exist_ok=True)
chars = [chr(c) for c in list(range(32, 127)) + list(range(0xA0, 0x180)) + [0x2013, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x20AC]]
letters = [c for c in map(chr, range(33, 127)) if c.isalnum() or c in ".,'-&"]
for family, files in fonts.items():
    for weight in (400, 700):
        file = min(files, key=lambda f: 0 if (lambda a: a[0] <= weight <= a[-1])([int(x) for x in str(f["weight"]).split()]) else min(abs(int(x) - weight) for x in str(f["weight"]).split()))["file"]
        f = TTFont(f"{root}/public/fonts/{file}")
        if "fvar" in f:
            lim = {a.axisTag: (min(max(weight, a.minValue), a.maxValue) if a.axisTag == "wght" else a.defaultValue) for a in f["fvar"].axes}; f = instancer.instantiateVariableFont(f, lim)
        f.flavor = None; buf = io.BytesIO(); f.save(buf); upm = f["head"].unitsPerEm; k = 1000 / upm; gs = f.getGlyphSet(); cmap = f.getBestCmap(); g = {}
        for c in chars:
            n = cmap.get(ord(c))
            if not n: continue
            pen = SVGPathPen(gs, lambda v: str(int(round(v)))); gs[n].draw(TransformPen(pen, (k, 0, 0, -k, 0, 0))); g[c] = [round(gs[n].width * k), pen.getCommands()]
        face = hb.Face(buf.getvalue()); font = hb.Font(face); kern = {}
        def w(t):
            b = hb.Buffer(); b.add_str(t); b.guess_segment_properties(); hb.shape(font, b, {"liga": False, "clig": False, "calt": False}); return sum(p.x_advance for p in b.glyph_positions)
        have = [c for c in letters if c in g]; one = {c: w(c) for c in have}
        for a in have:
            for b in have:
                d = round((w(a + b) - one[a] - one[b]) * k)
                if abs(d) >= 4: kern[a + b] = d
        os2 = f["OS/2"]; cap = round((getattr(os2, "sCapHeight", 0) or 700 * upm / 1000) * k); x = round((getattr(os2, "sxHeight", 0) or 500 * upm / 1000) * k)
        name = family.lower().replace(" ", "-") + f"-{weight}.json"; json.dump({"cap": cap, "x": x, "g": g, "k": kern}, open(f"{out}/{name}", "w"), ensure_ascii=False, separators=(",", ":"))
