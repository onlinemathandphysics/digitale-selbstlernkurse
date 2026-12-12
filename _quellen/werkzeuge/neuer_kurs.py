# Legt einen neuen Kurs an, ausgehend vom ähnlichsten vorhandenen Kurs (Kursvorlage).
# Aufruf im Wurzelordner des Repositorys:
#   python3 _quellen/werkzeuge/neuer_kurs.py <neuer-kurs> <vorlage-kurs> <pfad/der/fertigen/datei.html> "<Titel>"
#   z. B. python3 _quellen/werkzeuge/neuer_kurs.py arbeit-und-kraftwandler kraefte-und-ihre-wirkungen \
#           naturwissenschaften/fosbos-12-nichttechnik/arbeit-und-kraftwandler.html "Arbeit und Kraftwandler"
# Ergebnis: _quellen/kurse/<neuer-kurs>/ mit kurs.json und <neuer-kurs>.src.html (Kopie des Vorlage-Quelltexts mit neuem Titel und
# neuem Speicherschlüssel). KaTeX, Schriften, Buntstiftbilder usw. holt der erste Bau aus der Datei der Vorlage ("teile_aus").
# Danach im Quelltext: Inhalte (Abschnitte, Aufgaben, Startseite) ersetzen, Leiste (Kurzname, Untertitel) anpassen, bei PDF-Zusammenfassung
# eine eigene Vorlage in pdf/ anlegen; sonst die PDF-Teile aus Quelltext und kurs.json entfernen. Tests der Vorlage nach tests/ kopieren
# und anpassen. Eintrag in index.html, Ordner-Übersicht und README beim ersten Veröffentlichen (Leitfaden Website).
import json,os,re,sys
Q=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a=sys.argv[1:]
if len(a)!=4:sys.exit(__doc__ or 'Aufruf: neuer_kurs.py <neuer-kurs> <vorlage-kurs> <pfad.html> "<Titel>"')
neu,vor,ziel,titel=a
if not re.fullmatch(r'[a-z0-9-]+',neu):sys.exit('Kursname nur aus Kleinbuchstaben, Ziffern und Bindestrichen (wie der Dateiname), z. B. arbeit-und-kraftwandler')
V=os.path.join(Q,'kurse',vor);N=os.path.join(Q,'kurse',neu)
if not os.path.isfile(os.path.join(V,'kurs.json')):sys.exit('Vorlage nicht gefunden: '+V)
if os.path.exists(N):sys.exit('Gibt es schon: '+N)
if os.path.exists(ziel):sys.exit('Die fertige Datei gibt es schon: '+ziel)
C=json.load(open(os.path.join(V,'kurs.json'),encoding='utf8'))
src=open(os.path.join(V,C['quelltext']),encoding='utf8').read()
i=src.index('<!DOCTYPE html>')
kopf=f'''<!-- Quelltext des Kurses „{titel}“. Fertige Datei: {ziel}
     Bauen (im Wurzelordner des Repositorys): python3 _quellen/werkzeuge/bauen.py {neu}
     Angelegt mit neuer_kurs.py aus „{C.get("titel",vor)}“; Inhalte noch ersetzen.
     Platzhalter in GROSSBUCHSTABEN werden beim Bauen ersetzt (siehe Kopf von _quellen/werkzeuge/bauen.py). -->
'''
src=kopf+src[i:]
src,n=re.subn(r'<title>[^<]*</title>',f'<title>Selbstlernkurs {titel}</title>',src,count=1)
src,k=re.subn(r"const KEY='[^']*'",f"const KEY='selbstlernkurs-{neu}-v1'",src,count=1)
os.makedirs(os.path.join(N,'tests'))
open(os.path.join(N,neu+'.src.html'),'w',encoding='utf8').write(src)
K={'titel':titel,'quelltext':neu+'.src.html','ausgaben':[{'datei':ziel,'teile_aus':C['ausgaben'][0]['datei']}]}
if C.get('teile'):K['teile']=C['teile']
json.dump(K,open(os.path.join(N,'kurs.json'),'w',encoding='utf8'),ensure_ascii=False,indent=1)
print('angelegt:',N);print('Titel ersetzt:',bool(n),' Speicherschlüssel ersetzt:',bool(k),'(sonst im Quelltext von Hand ändern, sonst teilen sich die Kurse den Lernstand)')
if C.get('design'):print('Hinweis: Die Vorlage hat eigene Designregeln (designs/*_'+C['design']+'.css). Werden sie gebraucht, "design" in kurs.json setzen.')
if len(C['ausgaben'])>1:print('Hinweis: Die Vorlage baut mehrere Fassungen; der neue Kurs zunächst nur eine.')
print('Erster Bau: python3 _quellen/werkzeuge/bauen.py',neu)
