# Test für den Kurs „Kräfte und ihre Wirkungen“ (Playwright, Python). Spielt alle Aufgaben in allen fünf Versionen mit der hinterlegten Lösung durch
# und prüft die Rückmeldungen zu typischen Fehlern (Leitfaden 11.3: Lösungstest über alle Versionen).
# Aufruf: python3 kraefte_loesungen.py <kursdatei.html> [-v]   Erwartet am Ende „ERR []“ und keine FAIL-Zeile; -v gibt zusätzlich jede Aufgabe aus.
import asyncio,os,sys
from playwright.async_api import async_playwright
F='file://'+os.path.abspath(sys.argv[1]);VERB='-v' in sys.argv
JS=r"""
async(v)=>{const out=[];localStorage.clear();S=fresh();if(window.LP)LP.zuruecksetzen();
 Object.keys(QZ).forEach(id=>QZ[id].qs.forEach((x,j)=>{const k=id+'.'+j;S.ver[k]=hasVer(k)?v:1;}));
 const near=(a,b,t)=>Math.abs(a-b)<=t;
 for(let i=0;i<SECS.length;i++){show(i);document.querySelectorAll('details').forEach(d=>d.open=true);await new Promise(r=>setTimeout(r,40));
  for(const el of document.querySelectorAll('.q')){const k=el.dataset.k,[id,j]=k.split('.'),q=QV(k);
   /* Rückmeldungen: richtige Antwort ohne Kommentar, jede falsche mit Kommentar; Hinweiswerte dürfen nicht als richtig zählen */
   if(q.t==='mc'){q.o.forEach((o,ii)=>{if(ii===q.a&&o[1])out.push('FAIL '+k+' v'+v+': richtige Antwort mit Kommentar');if(ii!==q.a&&!o[1]&&!QZ[id].ns)out.push('FAIL '+k+' v'+v+': Antwort '+ii+' ohne Rückmeldung');});
     if(new Set(q.o.map(o=>o[0])).size!==q.o.length)out.push('FAIL '+k+' v'+v+': doppelte Antwort');}
   if(q.f)q.f.forEach(f=>{const tol=f.tol!=null?f.tol:Math.abs(f.a)*(f.rel||.01)+1e-9;(f.h||[]).forEach(h=>{if(near(h[0],f.a,tol)&&q.t!=='draw')out.push('FAIL '+k+' v'+v+': Hinweiswert '+h[0]+' liegt im Toleranzbereich von '+f.a);});});
   if(q.t==='draw')(q.h||[]).forEach(h=>{if(Math.hypot(h[0][0]-q.A[0],h[0][1]-q.A[1])<=(h[1]||.5))out.push('FAIL '+k+' v'+v+': Zeichenhinweis trifft die Lösung');});
   if(!q.e&&!QZ[id].ns&&q.t!=='pred'&&q.t!=='guess')out.push('FAIL '+k+' v'+v+': keine Lösung e');
   /* richtig lösen */
   if(q.t==='mc'||q.t==='pred'){el.querySelectorAll('.opt')[q.a].click();el.querySelector('[data-check]').click();}
   else if(q.t==='multi'){q.A.forEach(a=>el.querySelectorAll('.opt')[a].click());el.querySelector('[data-check]').click();}
   else if(q.t==='sort'&&q.check){q.items.forEach((it,ii)=>mDrop(el,el.querySelector('.mcard[data-c="'+ii+'"]'),el.querySelector('.mcol[data-col="'+((it[1]+1)%2)+'"]')));el.querySelector('[data-check]').click();if(VB)out.push('first try '+k+': '+el.querySelector('.fb').innerText.slice(0,120));q.items.forEach((it,ii)=>{const cd=el.querySelector('.mcard[data-c="'+ii+'"]');if(!cd.disabled)mDrop(el,cd,el.querySelector('.mcol[data-col="'+it[1]+'"]'));});el.querySelector('[data-check]').click();}
   else if(q.t==='sort'){q.items.forEach((it,ii)=>mDrop(el,el.querySelector('.mcard[data-c="'+ii+'"]'),el.querySelector('.mcol[data-col="'+it[1]+'"]')));}
   else if(q.t==='num'){q.f.forEach((f,ii)=>{el.querySelector('#in-'+id+'-'+j+'-'+ii).value=sg(f.a).replace('−','-');});el.querySelector('[data-check]').click();}
   else if(q.t==='draw'){const cv=el.querySelector('canvas');const sn=q.sn||.25;if(cv._f){cv._f[0]=q.st[0];cv._f[1]=q.st[1];}cv._v[0]=q.st[0]+Math.round(q.A[0]/sn)*sn;cv._v[1]=q.st[1]+Math.round(q.A[1]/sn)*sn;
     if(q.u2&&cv._v2){if(cv._f2){cv._f2[0]=q.st[0];cv._f2[1]=q.st[1];}cv._v2[0]=q.st[0]+Math.round(q.u2.A[0]/.25)*.25;cv._v2[1]=q.st[1]+Math.round(q.u2.A[1]/.25)*.25;}cv._moved=true;
     (q.f||[]).forEach((f,ii)=>{el.querySelector('#in-'+id+'-'+j+'-'+ii).value=sg(f.a).replace('−','-');});el.querySelector('[data-check]').click();}
   else if(q.t==='guess'){el.querySelector('input').value='5';el.querySelector('[data-check]').click();}
   const st=S.q[k]||{};if(!st.ok&&q.t!=='sort')out.push('FAIL '+k+' v'+v+' '+q.t+' '+(st.m||''));if(q.t==='sort'&&!q.check&&!st.ok)out.push('FAIL '+k+' v'+v+' sort');
   if(VB&&q.t==='num')out.push('num '+k+' v'+v+': '+q.f.map(f=>f.l+' '+sg(f.a)+' '+(f.u||'')).join(' | '));
   if(VB&&q.t==='draw')out.push('draw '+k+' v'+v+': A='+q.A.map(x=>x.toFixed(3)).join(','));
  }}
 show(SECS.length-1);out.push('v'+v+' sheet locked: '+document.querySelector('#sheet').classList.contains('locked')+', Abzeichen: '+(window.LP?LP.protokoll().abzeichen.join(', ').replace(/\u00ad/g,''):'–'));
 return out;}
"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1280,'height':20000})
        errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(F);await pg.wait_for_timeout(400)
        await pg.evaluate('VB=%s'%('true' if VERB else 'false'))
        for v in range(1,6):
            for l in await pg.evaluate(JS,v): print(l)
        print('ERR',errs)
        await b.close()
asyncio.run(main())
