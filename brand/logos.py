"""Draws the mark and the logos as plain SVG paths. Needs fonttools and brotli."""
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
FACE='''<path d="M43 14l3.2-9.6L50 14z" fill="#e2b57c"/><path d="M45.1 7.6l1.1-3.2 1.3 3.2z" fill="#8f1504"/><path d="M42.6 13h7.8v6h-7.8z" fill="#c4260f"/><rect x="3" y="17" width="58" height="42" rx="13" fill="#ffd640"/><rect x="9" y="22.5" width="46" height="28" rx="8" fill="#16211e"/><rect x="19" y="28.5" width="7.4" height="16" rx="3.7" fill="#f4ffd6"/><circle cx="41.5" cy="36.5" r="6" fill="#f4ffd6"/><path d="M15 53v3.6M20 53v2.4M25 53v2.4M30 53v3.6M35 53v2.4M40 53v2.4M45 53v3.6M50 53v2.4" stroke="#16211e" stroke-width="1.3"/>'''
open("public/icon.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{FACE}</svg>')
open("public/brand/mark.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="1024" height="1024">{FACE}</svg>')
f=instantiateVariableFont(TTFont("public/fonts/familjen-grotesk.woff2"),{"wght":700}); gs=f.getGlyphSet(); cm=f.getBestCmap(); k=40/f["head"].unitsPerEm
def text(t,x,y):
    p=SVGPathPen(gs,lambda v:f"{v:.2f}".rstrip("0").rstrip("."))
    for c in t: g=cm[ord(c)]; gs[g].draw(TransformPen(p,(k,0,0,-k,x,y))); x+=gs[g].width*k-2
    return p.getCommands(),x
a,x1=text("not a ",76,46); b,x2=text("template",x1,46); W=round(x2+6)
for n,ink,line in(("light","#16211e","#c4260f"),("dark","#f3f7e8","#ffd640")):
    open(f"public/brand/logo-{n}.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 64" width="{W*4}" height="256" role="img" aria-label="Not A Template"><g>{FACE}</g><path fill="{ink}" d="{a}{b}"/><path fill="{line}" d="M{x1-1:.1f} 33.6h{x2-x1+1:.1f}v3.6H{x1-1:.1f}z"/></svg>')
print(W)
