# Baut einen Kurs aus seinem Quelltext. Ein Skript für alle Kurse; was je Kurs anders ist, steht in _quellen/kurse/<kurs>/kurs.json.
#
# Aufruf im Wurzelordner des geklonten Repositorys:
#   python3 _quellen/werkzeuge/bauen.py <kurs>            z. B. kraefte-und-ihre-wirkungen
#   python3 _quellen/werkzeuge/bauen.py --liste           alle Kurse
# Die fertigen Dateien werden direkt an ihren Platz im Repository geschrieben (Pfade aus kurs.json). Danach zeigt
# „git diff --stat“, was sich geändert hat; „git checkout -- <datei>“ verwirft einen Bau.
#
# Was beim Bauen eingesetzt wird:
#   BUILD_STAND               Datum und Uhrzeit (deutsche Zeit) für die Stand-Zeile
#   <style id="sbfix">…       _quellen/seitenleiste/sidebar_v2.css
#   <script>/* Seitenleiste platzsparend umbauen …   _quellen/seitenleiste/sidebar_v2.js
#   <style id="lp-abzeichen">, <script id="lp-abzeichen-js">   _quellen/seitenleiste/abzeichen.css bzw. .js (nur wenn vorhanden)
#   DESIGN_CSS                Heft und Clean aus _quellen/designs/ (designs.py); Schriften und Buntstiftbilder aus der bisherigen Datei
#   weitere Platzhalter       große eingebettete Teile (KaTeX, pdf-lib, Handschrift, PDF, Vorschaubild); sie werden aus der zuletzt
#                             veröffentlichten Datei geholt (Marken in kurs.json → "teile"). Liegt eine Datei
#                             _quellen/kurse/<kurs>/teile/[<schlüssel>/]<PLATZHALTER> vor (z. B. neu gedruckte PDF), gilt diese.
# Alles vor „<!DOCTYPE html>“ im Quelltext (Kopfkommentar) wird weggelassen.
#
# kurs.json:
#   quelltext       Dateiname des Quelltexts im Kursordner
#   design          Kursschlüssel für designs/heft_<x>.css und clean_<x>.css (nur wenn es solche Dateien gibt), sonst weglassen
#   ausgaben        Liste: {"datei": Pfad im Repository, "schluessel": kurz (für teile/), "ersetzen": [[alt, neu], …] (vor dem Einsetzen),
#                   "teile_aus": Pfad einer anderen veröffentlichten Datei (nur für einen neuen Kurs, dessen Datei es noch nicht gibt)}
#   teile           {"PLATZHALTER": ["Marke davor", "Marke danach"], …}; KATEX_CSS und KATEX_JS sind immer dabei
import datetime,json,os,re,sys,zoneinfo
Q=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))          # Ordner _quellen
sys.path.insert(0,os.path.join(Q,'werkzeuge'))
from designs import design_css,abzeichen_einsetzen

STANDARD={'KATEX_CSS':['<style>/* KaTeX (MIT-Lizenz), Schriften eingebettet */','</style>'],
          'KATEX_JS':['<script>/* KaTeX (MIT-Lizenz) */','</script>']}
SB_SKRIPT='<script>/* Seitenleiste platzsparend umbauen'

def rd(p):return open(p,encoding='utf8').read()
def zwischen(s,a,b,wo):
    i=s.find(a)
    if i<0:sys.exit(f'{wo}: Marke „{a[:60]}“ nicht gefunden.')
    i+=len(a);j=s.find(b,i)
    if j<0:sys.exit(f'{wo}: Endmarke „{b[:60]}“ nicht gefunden.')
    return s[i:j]

def seitenleiste(h,css,js,wo):
    m=re.search(r'(<style id="sbfix">)(.*?)(</style>)',h,re.S)
    if not m:sys.exit(wo+': <style id="sbfix"> fehlt.')
    h=h[:m.start(2)]+css+h[m.end(2):]
    i=h.find(SB_SKRIPT)
    if i<0:sys.exit(wo+': Skript „Seitenleiste platzsparend umbauen“ fehlt.')
    j=h.index('</script>',i);return h[:i]+'<script>'+js.rstrip('\n')+'\n'+h[j:]

def stand():return datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Berlin')).strftime('%d.%m.%Y, %H:%M Uhr')

def bauen(kurs,ziel='.'):
    K=os.path.join(Q,'kurse',kurs)
    if not os.path.isfile(os.path.join(K,'kurs.json')):sys.exit(f'Kurs „{kurs}“ nicht gefunden ({K}/kurs.json).')
    C=json.load(open(os.path.join(K,'kurs.json'),encoding='utf8'))
    src=rd(os.path.join(K,C['quelltext']));i=src.find('<!DOCTYPE html>')
    if i<0:sys.exit('Im Quelltext fehlt <!DOCTYPE html>.')
    src=src[i:]
    sb_css=rd(os.path.join(Q,'seitenleiste','sidebar_v2.css'));sb_js=rd(os.path.join(Q,'seitenleiste','sidebar_v2.js'))
    teile=dict(STANDARD,**C.get('teile',{}));st=stand();fertig=[]
    for A in C['ausgaben']:
        datei=A['datei'];wo=f'{kurs} → {datei}'
        alt_p=os.path.join(ziel,datei) if os.path.exists(os.path.join(ziel,datei)) else A.get('teile_aus') and os.path.join(ziel,A['teile_aus'])
        if not alt_p or not os.path.exists(alt_p):sys.exit(wo+': keine veröffentlichte Datei, aus der KaTeX usw. geholt werden können ("teile_aus" in kurs.json setzen).')
        alt=rd(alt_p);h=src
        for x,y in A.get('ersetzen',[]):
            if x not in h:sys.exit(f'{wo}: zu ersetzender Text „{x[:60]}“ nicht im Quelltext.')
            h=h.replace(x,y)
        # zuerst die kleinen Platzhalter, dann die großen Teile (die könnten zufällig Platzhalter-Text enthalten)
        if h.count('BUILD_STAND')!=1:sys.exit(wo+': BUILD_STAND muss genau einmal vorkommen.')
        h=h.replace('BUILD_STAND',st)
        h=seitenleiste(h,sb_css,sb_js,wo)
        werte=[('DESIGN_CSS',design_css(zwischen(alt,'<style id="designs">','</style>',alt_p),C.get('design')))]
        for name,(a,b) in teile.items():
            eigen=[os.path.join(K,'teile',A.get('schluessel',''),name),os.path.join(K,'teile',name)]
            eigen=[p for p in eigen if os.path.isfile(p)]
            werte.append((name,rd(eigen[0]).strip() if eigen else zwischen(alt,a,b,alt_p)))
        for name,v in werte:
            if h.count(name)!=1:sys.exit(f'{wo}: Platzhalter {name} kommt {h.count(name)}-mal vor (erwartet: einmal).')
        W=dict(werte);h=re.sub('|'.join(map(re.escape,W)),lambda m:W[m.group(0)],h)   # in einem Durchgang: Eingesetztes wird nicht erneut durchsucht
        h=abzeichen_einsetzen(h)   # Sterne, Tipps, Abzeichen: nur wenn der Kurs <style id="lp-abzeichen"> und <script id="lp-abzeichen-js"> hat
        os.makedirs(os.path.dirname(os.path.join(ziel,datei)) or '.',exist_ok=True)
        open(os.path.join(ziel,datei),'w',encoding='utf8').write(h);fertig.append(f'{datei}  {len(h.encode())//1024} KB')
    print('Stand',st);print('\n'.join(fertig))

if __name__=='__main__':
    a=sys.argv[1:]
    if a==['--liste']:print('\n'.join(sorted(d for d in os.listdir(os.path.join(Q,'kurse')) if os.path.isfile(os.path.join(Q,'kurse',d,'kurs.json')))))
    elif len(a)==1:bauen(a[0])
    else:sys.exit('Aufruf (im Wurzelordner des Repositorys): python3 _quellen/werkzeuge/bauen.py <kurs> | --liste')
