# Setzt die beiden Graphen (Sinus, Kosinus) in die Zusammenfassung des Gonio-Kurses ein.
# Aufruf im Ordner dieses Skripts: python3 formelblatt_gen.py   → formelblatt.html (aus formelblatt.tpl.html)
# Danach drucken: python3 _quellen/werkzeuge/pdf.py _quellen/kurse/goniometrische-gleichungen/pdf/formelblatt.html goniometrische-gleichungen
import math
P=math.pi
def graph(kind):
    W,H=250,104;x0,x1=-0.35,2*P+0.35;y0,y1=-1.25,1.35
    X=lambda x:8+(x-x0)/(x1-x0)*(W-16);Y=lambda y:H-6-(y-y0)/(y1-y0)*(H-12)
    f=math.sin if kind=='sin' else math.cos
    c=0.55 if kind=='sin' else 0.4
    a=math.asin(c) if kind=='sin' else math.acos(c)
    b=P-a if kind=='sin' else 2*P-a
    ax=P/2 if kind=='sin' else P
    end=P if kind=='sin' else 2*P
    d='M'+' L'.join(f'{X(x0+(x1-x0)*i/200):.1f} {Y(f(x0+(x1-x0)*i/200)):.1f}' for i in range(201))
    o=[f'<svg viewBox="0 0 {W} {H}" class="g" preserveAspectRatio="xMidYMid meet">']
    o.append(f'<line x1="2" y1="{Y(0)}" x2="{W-2}" y2="{Y(0)}" class="ax"/><line x1="{X(0)}" y1="2" x2="{X(0)}" y2="{H-2}" class="ax"/>')
    for k,t in [(P,'π'),(2*P,'2π')]:
        o.append(f'<line x1="{X(k)}" y1="{Y(0)-3}" x2="{X(k)}" y2="{Y(0)+3}" class="ax"/><text x="{X(k)+2}" y="{Y(0)+12}" class="tl">{t}</text>')
    for p,q,cl in [(0,a,'sb'),(b,end,'sb')]:
        o.append(f'<rect x="{X(p):.1f}" y="2" width="{X(q)-X(p):.1f}" height="{H-4}" class="{cl}"/>')
    o.append(f'<text x="{(X(b)+X(end))/2:.1f}" y="10" class="gb" text-anchor="middle">gleich breit</text>')
    o.append(f'<path d="{d}" class="fn {kind}"/>')
    o.append(f'<line x1="2" y1="{Y(c)}" x2="{W-2}" y2="{Y(c)}" class="cl"/>')
    for p,q,cl in [(0,a,'sbb'),(b,end,'sbb')]:
        o.append(f'<rect x="{X(p):.1f}" y="{Y(0)-1.8:.1f}" width="{X(q)-X(p):.1f}" height="3.6" class="{cl}"/>')
    o.append(f'<line x1="{X(end):.1f}" y1="{Y(0)-7:.1f}" x2="{X(end):.1f}" y2="{Y(0)+1.5:.1f}" class="ep"/>')
    for x,t,cl in [(a,'x₁','p1'),(b,'x₂','p2')]:
        o.append(f'<line x1="{X(x)}" y1="{Y(c)}" x2="{X(x)}" y2="{Y(0)}" class="dr {cl}"/><circle cx="{X(x)}" cy="{Y(c)}" r="3.6" class="{cl}"/><text x="{X(x)}" y="{Y(c)-6}" class="pl" text-anchor="middle">{t}</text>')
    o.append('</svg>');return ''.join(o)
GS,GC=graph('sin'),graph('cos')
html=open('formelblatt.tpl.html',encoding='utf8').read().replace('GSIN',GS).replace('GCOS',GC)
open('formelblatt.html','w',encoding='utf8').write(html)
