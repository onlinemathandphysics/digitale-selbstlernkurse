# Historisch (November 2026): ursprüngliches Bau-Skript des Gonio-Kurses. Nicht mehr zum Bauen verwenden (dafür werkzeuge/bauen.py).
# Aufbewahrt, weil es zeigt, wie KaTeX (Auswahl der Schriften, als WOFF2 eingebettet), pdf-lib, Handschrift, PDF und Vorschaubild
# ursprünglich aus npm bzw. Dateien eingebettet wurden. Nur nötig, falls KaTeX oder pdf-lib einmal erneuert werden sollen.
import re,base64
K='/opt/npm-tools/node_modules/katex/dist/'
keep={'KaTeX_AMS-Regular','KaTeX_Main-Regular','KaTeX_Main-Bold','KaTeX_Main-Italic','KaTeX_Math-Italic','KaTeX_Size1-Regular','KaTeX_Size2-Regular','KaTeX_Size3-Regular','KaTeX_Size4-Regular'}
css=open(K+'katex.min.css',encoding='utf8').read()
def ff(m):
    blk=m.group(0);n=re.search(r'fonts/(KaTeX_[\w-]+)\.woff2',blk).group(1)
    if n not in keep:return ''
    d=base64.b64encode(open(K+'fonts/'+n+'.woff2','rb').read()).decode()
    return re.sub(r'src:[^}]*','src:url(data:font/woff2;base64,'+d+') format("woff2")',blk)
css=re.sub(r'@font-face\{[^}]*\}',ff,css)
assert 'url(fonts' not in css
js=open(K+'katex.min.js',encoding='utf8').read();assert '</script' not in js
s=open('lernpfad.src.html',encoding='utf8').read()
import sys;sys.path.insert(0,'designs');import mkdesigns
s=s.replace('DESIGN_CSS',mkdesigns.build())
import datetime,zoneinfo
s=s.replace('BUILD_STAND',datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Berlin')).strftime('%d.%m.%Y, %H:%M Uhr'))
s=s.replace('HAND_TTF_B64',base64.b64encode(open('../pdf/NothingYouCouldDo-Regular.ttf','rb').read()).decode())
s=s.replace('PDFLIB_SRC',open('/opt/npm-tools/node_modules/pdf-lib/dist/pdf-lib.min.js',encoding='utf8').read().replace('//# sourceMappingURL=pdf-lib.min.js.map',''))
s=s.replace('SHEET_THUMB_B64',base64.b64encode(open('../pdf/thumb.jpg','rb').read()).decode())
s=s.replace('SHEET_PDF_B64',base64.b64encode(open('../pdf/Zusammenfassung_Goniometrische_Gleichungen.pdf','rb').read()).decode())
i=s.index('<script>')
kx='<style>/* KaTeX (MIT-Lizenz), Schriften eingebettet */'+css+'</style>\n<script>/* KaTeX (MIT-Lizenz) */'+js+'</script>\n'
art=s[:i]+kx+s[i:]
open('lernpfad.html','w',encoding='utf8').write(art)
s2=art.replace('<meta name="claude:viewport-fit-sides" content="cover">\n','')
j=s2.index('</style>')+8
head=s2[:j].replace('<style>','<style>\nhtml{-webkit-text-size-adjust:100%}body{margin:0}[hidden]{display:none!important}',1)
open('/home/claude/Selbstlernkurs_Goniometrische_Gleichungen.html','w',encoding='utf8').write('<!DOCTYPE html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<meta name="robots" content="noindex, nofollow">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'+head+'\n</head>\n<body>'+s2[j:]+'\n</body>\n</html>\n')
print('size KB',len(art.encode())//1024,'title pos',art.index('<title>'))
