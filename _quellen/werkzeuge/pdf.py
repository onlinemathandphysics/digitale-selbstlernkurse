# Druckt eine PDF-Zusammenfassung (HTML-Vorlage im Kursordner, Unterordner pdf/) und legt PDF und Vorschaubild so ab,
# dass der nächste Bau sie statt der bisher eingebetteten Fassung verwendet.
# Aufruf im Wurzelordner des Repositorys:
#   python3 _quellen/werkzeuge/pdf.py <zusammenfassung.html> <kurs> [schlüssel]
#   z. B. python3 _quellen/werkzeuge/pdf.py _quellen/kurse/kraefte-und-ihre-wirkungen/pdf/zusammenfassung.html kraefte-und-ihre-wirkungen nw
# Ergebnis: _quellen/kurse/<kurs>/teile/[<schlüssel>/]SHEET_PDF_B64 und SHEET_THUMB_B64 (Base64), dazu die PDF zum Ansehen.
# Der Ordner teile/ wird nicht ins Repository hochgeladen (.gitignore): Nach Bau und Veröffentlichung steckt die PDF in der Kursdatei,
# und bauen.py holt sie beim nächsten Mal wieder von dort.
# Voraussetzungen: Playwright (Python), KaTeX unter /opt/npm-tools/node_modules/katex, die Schrift NothingYouCouldDo-Regular.ttf
# neben der HTML-Vorlage, pdftoppm (poppler) für das Vorschaubild (40 dpi).
import base64,os,subprocess,sys
from playwright.sync_api import sync_playwright
Q=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) not in(3,4):sys.exit('Aufruf: pdf.py <zusammenfassung.html> <kurs> [schlüssel]')
sheet,kurs=sys.argv[1],sys.argv[2];key=sys.argv[3] if len(sys.argv)==4 else ''
T=os.path.join(Q,'kurse',kurs,'teile',key);os.makedirs(T,exist_ok=True)
out=os.path.join(T,'zusammenfassung.pdf')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);pg=b.new_page();pg.goto('file://'+os.path.abspath(sheet))
    pg.wait_for_function('document.body.dataset.done');pg.wait_for_timeout(600)
    pg.pdf(path=out,format='A4',print_background=True,margin={'top':'0','bottom':'0','left':'0','right':'0'});b.close()
subprocess.run(['pdftoppm','-r','40','-jpeg','-singlefile',out,os.path.join(T,'vorschau')],check=True)
open(os.path.join(T,'SHEET_PDF_B64'),'w').write(base64.b64encode(open(out,'rb').read()).decode())
open(os.path.join(T,'SHEET_THUMB_B64'),'w').write(base64.b64encode(open(os.path.join(T,'vorschau.jpg'),'rb').read()).decode())
print(out,'ok; nächster Schritt: python3 _quellen/werkzeuge/bauen.py',kurs)
