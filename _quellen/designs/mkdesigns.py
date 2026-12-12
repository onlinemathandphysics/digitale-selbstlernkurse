"""Erzeugt die eingebetteten Design-Schriften (Teilmengen als WOFF) und die Buntstiftbilder (genpencil.js, runpencil.js) neu.
Nur nötig, wenn sich Schriften oder genpencil.js ändern. Für das normale Bauen nicht verwenden: bauen.py und design_aktualisieren.py
übernehmen Schriften und Buntstiftbilder aus der veröffentlichten Kursdatei und setzen die Regeln über werkzeuge/designs.py zusammen.
Werden Schriften oder Bilder neu erzeugt, muss das Ergebnis (fonts() + ':root{…}' aus pencil()) einmal in den Design-Block der Kursdateien;
Pfad zur Handschrift unten anpassen (NothingYouCouldDo-Regular.ttf)."""
import base64,io,os,re,json
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
D=os.path.dirname(os.path.abspath(__file__))
U=list(range(0x20,0x7f))+list(range(0xa0,0x180))+list(range(0x2010,0x2030))+[0x20ac,0x2122,0x2190,0x2192,0x21d2,0x2212,0x2248,0x2264,0x2265,0x2026,0x00b7,0x2022,0x2713]
def woff(path,inst=None,uni=U):
    f=TTFont(path)
    if inst:f=instancer.instantiateVariableFont(f,inst)
    o=subset.Options();o.flavor='woff';o.layout_features=['*'];s=subset.Subsetter(o);s.populate(unicodes=uni);s.subset(f)
    b=io.BytesIO();f.flavor='woff';f.save(b);return base64.b64encode(b.getvalue()).decode()
G='/usr/share/fonts/truetype/google-fonts/';C='/usr/share/fonts/truetype/crosextra/'
FONTS=[('Lora',G+'Lora-Variable.ttf',{'wght':600},'600','normal'),('Carlito',C+'Carlito-Regular.ttf',None,'400','normal'),('Carlito',C+'Carlito-Bold.ttf',None,'700','normal'),('Carlito',C+'Carlito-Italic.ttf',None,'400','italic'),
       ('Hand',os.path.join(D,'../../pdf/NothingYouCouldDo-Regular.ttf'),None,'400','normal'),
       ('Poppins',G+'Poppins-Regular.ttf',None,'400','normal'),('Poppins',G+'Poppins-Medium.ttf',None,'500 600','normal'),('Poppins',G+'Poppins-Bold.ttf',None,'700','normal'),('Poppins',G+'Poppins-Italic.ttf',None,'400','italic')]
def fonts():
    cache=os.path.join(D,'fonts.cache.css')
    if os.path.exists(cache):return open(cache,encoding='utf8').read()
    css=''.join(f"@font-face{{font-family:'{n}';src:url(data:font/woff;base64,{woff(p,i)}) format('woff');font-weight:{w};font-style:{st};font-display:swap}}\n" for n,p,i,w,st in FONTS)
    open(cache,'w',encoding='utf8').write(css);return css
def scope(css,name):
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S);out=[];i=0;P=f':root[data-design={name}]'
    def sel(s):
        s=s.strip()
        if s.startswith(':root'):return P+s[5:]
        if s.startswith('html'):return P+s[4:]
        if s.startswith('body'):return P+' '+s
        return P+' '+s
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
        k=css.index('}',j)
        body=css[j+1:k]
        if head.startswith('@'):out.append(head+'{'+body+'}')
        else:out.append(','.join(sel(x) for x in head.split(','))+'{'+body+'}')
        i=k+1
    return '\n'.join(out)
def pencil():
    """Buntstift-Bilder einmal im Browser zeichnen (genpencil.js), als WebP einbetten. Zwischenspeicher, solange genpencil.js gleich bleibt."""
    import hashlib,subprocess
    src=open(os.path.join(D,'genpencil.js'),'rb').read();h=hashlib.sha1(src).hexdigest()[:12];cache=os.path.join(D,'pencil.'+h+'.css')
    if os.path.exists(cache):return open(cache,encoding='utf8').read()
    js=os.path.join(D,'pencil_png.json');subprocess.run(['node',os.path.join(D,'runpencil.js'),js],check=True)
    from PIL import Image
    v=':root{'
    for k,val in json.load(open(js)).items():
        im=Image.open(io.BytesIO(base64.b64decode(val.split(',')[1])));b=io.BytesIO();im.save(b,'WEBP',quality=70,method=6,alpha_quality=70)
        v+=f'{k}:url(data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()});'
    v+='}\n';open(cache,'w',encoding='utf8').write(v);return v
def build():
    return fonts()+scope(pencil()+open(os.path.join(D,'heft.css'),encoding='utf8').read()+'\n'+open(os.path.join(D,'heft_bilder.css'),encoding='utf8').read(),'heft')+'\n'+scope(open(os.path.join(D,'clean.css'),encoding='utf8').read(),'clean')
if __name__=='__main__':
    c=build();print(len(c)//1024,'KB');print(c[-600:])
