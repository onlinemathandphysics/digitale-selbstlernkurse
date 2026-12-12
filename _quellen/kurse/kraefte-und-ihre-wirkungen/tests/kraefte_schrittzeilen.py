# Test für den Kurs „Kräfte und ihre Wirkungen“ (Playwright, Python). Findet abgeschnittene Zeilen in Rechenschritten. Aufruf: python3 kraefte_schrittzeilen.py <kursdatei.html> …
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch()
  for f in sys.argv[1:]:
   for w in [390,1280]:
    pg=b.new_page(viewport={'width':w,'height':900})
    pg.goto('file://'+f);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600)
    r=pg.evaluate("""async()=>{const out=[];for(let i=0;i<SECS.length;i++){show(i);await new Promise(r=>setTimeout(r,250));
      for(let k=0;k<12;k++)document.querySelectorAll('#main [data-step]').forEach(b=>{if(b.offsetParent)b.click();});
      document.querySelectorAll('#main details').forEach(d=>d.open=true);
      document.querySelectorAll('#main .q').forEach(el=>{const k=el.dataset.k;if(!k)return;const st=S.q[k]||(S.q[k]={t:0});st.t=Math.max(st.t||0,2);st.sol=1;try{paint(el);}catch(e){}});
      await new Promise(r=>setTimeout(r,300));
      document.querySelectorAll('#main .st .sm').forEach(sm=>{if(sm.offsetParent&&sm.scrollWidth>sm.clientWidth+1)out.push([i,sm.textContent.replace(/\\\\s+/g,' ').slice(0,70),sm.scrollWidth-sm.clientWidth]);});}
      return out;}""")
    print(f.split('/')[-2][:12],w,len(r));[print('   ',x) for x in r[:30]];pg.close()
