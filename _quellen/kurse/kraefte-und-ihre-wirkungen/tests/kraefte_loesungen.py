# Test für den Kurs „Kräfte und ihre Wirkungen“ (Playwright, Python). Spielt alle Aufgaben mit der hinterlegten Lösung durch und gibt Rückmeldungen aus.
# Aufruf: python3 kraefte_loesungen.py <kursdatei.html>   Erwartet am Ende „ERR []“ und keine FAIL-Zeile.
import asyncio,os,sys
from playwright.async_api import async_playwright
F='file://'+os.path.abspath(sys.argv[1])
JS=r"""
async()=>{const out=[];localStorage.clear();S=fresh();
for(let i=0;i<SECS.length;i++){show(i);await new Promise(r=>setTimeout(r,50));
 for(const el of document.querySelectorAll('.q')){const k=el.dataset.k,[id,j]=k.split('.'),q=QZ[id].qs[+j];
  if(q.t==='mc'||q.t==='pred'){el.querySelectorAll('.opt')[q.a].click();el.querySelector('[data-check]').click();}
  else if(q.t==='multi'){q.A.forEach(a=>el.querySelectorAll('.opt')[a].click());el.querySelector('[data-check]').click();}
  else if(q.t==='sort'&&q.check){q.items.forEach((it,ii)=>mDrop(el,el.querySelector('.mcard[data-c="'+ii+'"]'),el.querySelector('.mcol[data-col="'+((it[1]+1)%2)+'"]')));el.querySelector('[data-check]').click();out.push('first try '+k+': '+el.querySelector('.fb').innerText.slice(0,160));q.items.forEach((it,ii)=>{const cd=el.querySelector('.mcard[data-c="'+ii+'"]');if(!cd.disabled)mDrop(el,cd,el.querySelector('.mcol[data-col="'+it[1]+'"]'));});el.querySelector('[data-check]').click();}
  else if(q.t==='sort'){const it0=q.items[0];mDrop(el,el.querySelector('.mcard[data-c="0"]'),el.querySelector('.mcol[data-col="'+((it0[1]+1)%q.cats.length)+'"]'));out.push('wrongmsg '+k+': '+el.querySelector('.fb').innerText);q.items.forEach((it,ii)=>mDrop(el,el.querySelector('.mcard[data-c="'+ii+'"]'),el.querySelector('.mcol[data-col="'+it[1]+'"]')));}
  else if(q.t==='num'){q.f.forEach((f,ii)=>{el.querySelector('#in-'+id+'-'+j+'-'+ii).value=sg(f.a).replace('−','-');});el.querySelector('[data-check]').click();}
  else if(q.t==='draw'){const cv=el.querySelector('canvas');const sn=q.sn||.25;if(cv._f){cv._f[0]=q.st[0];cv._f[1]=q.st[1];}cv._v[0]=q.st[0]+Math.round(q.A[0]/sn)*sn;cv._v[1]=q.st[1]+Math.round(q.A[1]/sn)*sn;if(q.u2&&cv._v2){if(cv._f2){cv._f2[0]=q.st[0];cv._f2[1]=q.st[1];}cv._v2[0]=q.st[0]+q.u2.A[0];cv._v2[1]=q.st[1]+q.u2.A[1];}cv._moved=true;(q.f||[]).forEach((f,ii)=>{el.querySelector('#in-'+id+'-'+j+'-'+ii).value=sg(f.a).replace('−','-');});el.querySelector('[data-check]').click();}
  const st=S.q[k]||{};if(!st.ok)out.push('FAIL '+k+' '+q.t+' '+(st.m||''));
  if(q.t==='num')out.push('num '+k+': '+q.f.map(f=>f.l+' '+sg(f.a)+' '+(f.u||'')).join(' | '));
  if(q.t==='draw')out.push('draw '+k+': A='+q.A.map(v=>v.toFixed(3)).join(','));
 }}
show(SECS.length-1);out.push('sheet locked: '+document.querySelector('#sheet').classList.contains('locked'));
return out;}
"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1280,'height':20000})
        errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(F);await pg.wait_for_timeout(400)
        for l in await pg.evaluate(JS): print(l)
        print('ERR',errs)
        await b.close()
asyncio.run(main())
