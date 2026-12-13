# Bringt fertige Kursdateien auf den aktuellen Stand der gemeinsamen Dateien, ohne die Kurse neu zu bauen.
# Ersetzt in jeder Datei nur:
#   1. den Inhalt von <style id="designs">   (Heft und Clean aus _quellen/designs/, Schriften und Buntstiftbilder bleiben)
#   2. den Inhalt von <style id="sbfix"> und das Seitenleisten-Skript   (aus _quellen/seitenleiste/)
#      sowie, falls vorhanden, <style id="lp-abzeichen"> und <script id="lp-abzeichen-js"> (Sterne, Tipps, Abzeichen)
#   3. die Stand-Zeile in der Seitenleiste   (aktuelle deutsche Zeit)
# Alles andere (Inhalte, Aufgaben, Programm) bleibt Byte für Byte gleich. Das Ergebnis ist dasselbe wie ein Neubau
# aus dem Quelltext, weil die Bau-Skripte genau diese Teile ebenfalls aus den gemeinsamen Dateien einsetzen.
#
# Aufruf im Wurzelordner des geklonten Repositorys:
#   python3 _quellen/werkzeuge/design_aktualisieren.py --alle        alle Kursdateien (erkannt an <style id="designs">)
#   python3 _quellen/werkzeuge/design_aktualisieren.py mathematik/additum-fosbos-12t/goniometrische-gleichungen.html …
# Danach: git diff --stat, Sichtprüfung (Desktop und 390 px), hochladen (Leitfaden Website).
import datetime,glob,os,re,sys,zoneinfo
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from designs import design_css,kursschluessel,abzeichen_einsetzen

def aktualisieren(p,stand):
    h=open(p,encoding='utf8').read();alt=h
    if 'data-design="petrol"' in h:sys.exit(p+': nutzt noch den alten Design-Schlüssel „petrol“. Diesen Kurs einmal neu bauen.')
    m=re.search(r'(<style id="designs">)(.*?)(</style>)',h,re.S)
    if not m:sys.exit(p+': kein <style id="designs"> gefunden.')
    h=h[:m.start(2)]+design_css(m.group(2),kursschluessel(m.group(2)))+h[m.end(2):]
    SB=os.environ.get('SEITENLEISTE',os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'seitenleiste'))
    css=open(os.path.join(SB,'sidebar_v2.css'),encoding='utf8').read();js=open(os.path.join(SB,'sidebar_v2.js'),encoding='utf8').read()
    m=re.search(r'(<style id="sbfix">)(.*?)(</style>)',h,re.S)
    if not m:sys.exit(p+': kein <style id="sbfix"> gefunden.')
    h=h[:m.start(2)]+css+h[m.end(2):]
    i=h.find('<script>/* Seitenleiste platzsparend umbauen')
    if i<0:sys.exit(p+': Seitenleisten-Skript nicht gefunden.')
    j=h.index('</script>',i);h=h[:i]+'<script>'+js.rstrip('\n')+'\n'+h[j:]
    h=abzeichen_einsetzen(h,SB)
    if h==alt:print(p,'unverändert');return
    h,n=re.subn(r'Stand: \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr','Stand: '+stand,h,count=1)
    if not n:print(p,'Achtung: keine Stand-Zeile gefunden')
    open(p,'w',encoding='utf8').write(h);print(p,'aktualisiert')

if __name__=='__main__':
    a=sys.argv[1:]
    if not a:sys.exit('Aufruf: design_aktualisieren.py <kursdatei.html> … | --alle')
    if a==['--alle']:a=[p for p in sorted(glob.glob('*/*/*.html')) if '<style id="designs">' in open(p,encoding='utf8').read()]
    stand=datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Berlin')).strftime('%d.%m.%Y, %H:%M Uhr')
    for p in a:aktualisieren(p,stand)
