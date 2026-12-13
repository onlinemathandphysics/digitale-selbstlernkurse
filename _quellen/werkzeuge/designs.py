# Gemeinsame Design-Zusammensetzung für bauen.py und design_aktualisieren.py.
# Setzt den Inhalt von <style id="designs"> zusammen (wie früher designs/mkdesigns.py):
#   Schriften + scope(Buntstiftbilder + heft.css + heft_bilder.css + heft_bausteine.css, 'heft')
#            + scope(clean.css + clean_bausteine.css, 'clean')
#            [+ Marke + scope(heft_<kurs>.css, 'heft') + scope(clean_<kurs>.css, 'clean')]   nur wenn der Kurs eigene Regeln hat
# Schriften und Buntstiftbilder (groß, ändern sich praktisch nie) werden aus einer vorhandenen Kursdatei übernommen,
# alle CSS-Regeln kommen frisch aus den gemeinsamen Dateien in _quellen/designs/ (oder Pfad in der Umgebungsvariablen DESIGNS).
import os,re,sys
PENCIL=':root[data-design=heft]{--fr-'          # erste Regel des Heft-Designs: Variablen mit den Buntstiftbildern
MARK='/* Kurs-Ergänzungen: '                     # danach der Kursschlüssel, z. B. „kraefte */“

def scope(css,name):
    """Alle Regeln auf :root[data-design=…] beschränken (wie mkdesigns.py)."""
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S);out=[];i=0;P=f':root[data-design={name}]'
    def sel(x):
        x=x.strip()
        if x.startswith(':root'):return P+x[5:]
        if x.startswith('html'):return P+x[4:]
        return P+' '+x
    while i<len(css):
        j=css.find('{',i)
        if j<0:break
        head=css[i:j].strip()
        if head.startswith('@media') or head.startswith('@supports'):
            d=1;k=j+1
            while d:
                if css[k]=='{':d+=1
                elif css[k]=='}':d-=1
                k+=1
            out.append(head+'{'+scope(css[j+1:k-1],name)+'}');i=k;continue
        k=css.index('}',j);body=css[j+1:k]
        if head.startswith('@'):out.append(head+'{'+body+'}')
        else:out.append(','.join(sel(x) for x in head.split(','))+'{'+body+'}')
        i=k+1
    return '\n'.join(out)

def _rd(p):return open(p,encoding='utf8').read()

def schriften_und_bilder(block):
    """Aus einem vorhandenen <style id="designs">-Inhalt: (Schriften, Buntstiftbilder als :root{…})."""
    i=block.index(PENCIL);j=block.index('}',i)+1
    return block[:i],':root{'+block[i+len(':root[data-design=heft]{'):j]+'\n'

def kursschluessel(block):
    """Kursschlüssel aus der Marke im Design-Block (oder None)."""
    m=re.search(re.escape(MARK)+r'(\w+) \*/',block)
    if m:return m.group(1)
    return 'kraefte' if '/* Kurs-Ergänzungen Kräfte */' in block else None   # ältere Kräfte-Dateien

def design_css(block,kurs=None,D=None):
    """Neuer Inhalt für <style id="designs">. block: bisheriger Inhalt (liefert Schriften und Buntstiftbilder)."""
    D=D or os.environ.get('DESIGNS',os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'designs'))
    need=['heft.css','heft_bilder.css','heft_bausteine.css','clean.css','clean_bausteine.css']
    miss=[n for n in need if not os.path.exists(os.path.join(D,n))]
    if miss:sys.exit('Fehlt in '+D+'/: '+', '.join(miss)+'. Repository aktuell? (git pull)')
    f=lambda n:_rd(os.path.join(D,n))
    fonts,pencil=schriften_und_bilder(block)
    css=fonts+scope(pencil+f('heft.css')+'\n'+f('heft_bilder.css')+'\n'+f('heft_bausteine.css'),'heft')+'\n'+scope(f('clean.css')+'\n'+f('clean_bausteine.css'),'clean')
    if kurs:
        h,c=os.path.join(D,f'heft_{kurs}.css'),os.path.join(D,f'clean_{kurs}.css')
        if not(os.path.exists(h) or os.path.exists(c)):sys.exit(f'Fehlt: {D}/heft_{kurs}.css bzw. clean_{kurs}.css')
        css+='\n'+MARK+kurs+' */\n'+(scope(_rd(h),'heft') if os.path.exists(h) else '')+'\n'+(scope(_rd(c),'clean') if os.path.exists(c) else '')
    return css

def abzeichen_einsetzen(h,SB=None):
    """Baustein „Sterne, Tipps, Abzeichen“ (seitenleiste/abzeichen.css und .js) in <style id="lp-abzeichen"> und
    <script id="lp-abzeichen-js"> einsetzen. Kurse ohne diese Elemente bleiben unverändert (Leitfaden_Technik.md, T9)."""
    SB=SB or os.environ.get('SEITENLEISTE',os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'seitenleiste'))
    for tag,kennung,datei in (('style','lp-abzeichen','abzeichen.css'),('script','lp-abzeichen-js','abzeichen.js')):
        m=re.search(r'(<%s id="%s">)(.*?)(</%s>)'%(tag,kennung,tag),h,re.S)
        if m:
            inhalt=open(os.path.join(SB,datei),encoding='utf8').read().strip('\n')
            h=h[:m.start(2)]+'\n'+inhalt+'\n'+h[m.end(2):]
    return h
