# Test für den Kurs „Mechanische Arbeit und Kraftwandler“ (übernommen aus „Kräfte und ihre Wirkungen“) (Playwright, Python). Sucht Umbrüche in Formeln (nicht nach „=“/„≈“/Komma) und Folgepfeile im Text,
# bei 390 px und 1280 px, alle Abschnitte, Schritte aufgedeckt, Lösungen eingeblendet, in allen fünf Versionen (Leitfaden 11.3).
# Aufruf: python3 arbeit_umbrueche.py <kursdatei.html> [clean|heft|classic] [Versionen, z. B. 1,2,3,4,5]
import sys,json
from playwright.sync_api import sync_playwright
JS=r"""
async()=>{const res=[];const N=SECS.length;
for(let i=0;i<N;i++){show(i);await new Promise(r=>setTimeout(r,250));document.querySelectorAll('#main details').forEach(d=>d.open=true);for(let k=0;k<12;k++)document.querySelectorAll('#main [data-step]').forEach(b=>{if(b.offsetParent)b.click();});
 if(window.SOLVE)document.querySelectorAll('#main .q').forEach(el=>{const k=el.dataset.k;if(!k)return;const st=S.q[k]||(S.q[k]={t:0});st.t=Math.max(st.t||0,2);st.sol=1;try{paint(el);}catch(e){}});
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));await new Promise(r=>setTimeout(r,120));
 for(const m of document.querySelectorAll('#main .m')){if(!m.offsetParent)continue;
  const bs=[...m.querySelectorAll('.katex-html > .base')];
  for(let j=1;j<bs.length;j++){const a=bs[j-1].getBoundingClientRect(),b=bs[j].getBoundingClientRect();
   if(b.left<a.right-2&&b.top>a.top+2){const ta=bs[j-1].textContent.replace(/\s|​/g,''),tb=bs[j].textContent.replace(/\s|​/g,'');
    const ok=/[=≈,]$/.test(ta)||/^[⇒→]/.test(tb);if(!ok)res.push({s:i,a:ta.slice(-25),b:tb.slice(0,25)});}}}
 // Pfeile im Fließtext neben Formeln
 const tw=document.createTreeWalker(document.getElementById('main'),NodeFilter.SHOW_TEXT);let n;while((n=tw.nextNode())){const t=n.nodeValue;if(!/[⇒→]/.test(t))continue;if(n.parentElement.closest('.katex,button,.btn,svg,canvas'))continue;
  const pv=n.previousSibling,nx=n.nextSibling,isM=e=>e&&e.nodeType===1&&e.classList&&e.classList.contains('m');
  if((isM(nx)&&/[⇒→][\s ]*$/.test(t))||(isM(pv)&&/^[\s |]*[⇒→]/.test(t)))res.push({s:i,txtarrow:t.trim().slice(0,30)});}
}
return res;}
"""
f=sys.argv[1]
with sync_playwright() as p:
  b=p.chromium.launch()
  for w in [390,1280]:
    pg=b.new_page(viewport={'width':w,'height':900});pg.goto('file://'+f);pg.evaluate("localStorage.clear();localStorage.setItem('gonio-design','"+(sys.argv[2] if len(sys.argv)>2 else 'clean')+"')");pg.reload();pg.wait_for_timeout(600);pg.evaluate("window.SOLVE=1")
    for v in (sys.argv[3].split(',') if len(sys.argv)>3 else '12345'):
      pg.evaluate("v=>{S.q={};Object.keys(QZ).forEach(id=>QZ[id].qs.forEach((x,j)=>{const k=id+'.'+j;S.ver[k]=hasVer(k)?v:1;}));}",int(v))
      r=pg.evaluate(JS);print(w,'v'+str(v),len(r));[print('  ',x) for x in r[:60]]
    pg.close()
