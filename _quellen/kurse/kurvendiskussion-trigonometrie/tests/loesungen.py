# Lösungstest für „Kurvendiskussion trigonometrischer Funktionen“ (Aufruf im Wurzelordner):
#   python3 _quellen/kurse/kurvendiskussion-trigonometrie/tests/loesungen.py mathematik/additum-fosbos-12t/kurvendiskussion-trigonometrie.html [1366|390]
# Jede Übung und jede Kurztestfrage in allen fünf Versionen: erst falsch (mit hinterlegtem typischem Fehler, Rückmeldung prüfen), dann richtig.
# Für Terme setzt der Test über window.__GGTEST die hinterlegte Lösung ein ('#ok' bzw. '#h0'); die Mathematik der Terme prüft probe.js.
# Erwartet: „Probleme 0“ bis auf Meldungen „Hinweis fehlt“, die nur am geschützten Leerzeichen vor „=“ liegen.
import asyncio,json,sys,os
from playwright.async_api import async_playwright
U='file://'+os.path.abspath(sys.argv[1])
JS_KEYS="""Object.keys(GG.QZ).flatMap(id=>GG.QZ[id].qs.map((q,j)=>id+'.'+j)).filter(k=>/^(u|k)\\d/.test(k))"""
async def m(w):
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':w,'height':900})
        err=[];pg.on('pageerror',lambda e: err.append(str(e)))
        await pg.add_init_script("window.__GGTEST=1")
        await pg.goto(U);await pg.wait_for_timeout(500)
        keys=await pg.evaluate(JS_KEYS)
        secs=await pg.evaluate("GG.SECS.map(s=>s.h().match(/data-quiz=\"([a-z0-9]+)\"/g)||[]).map(L=>L.map(x=>x.slice(11,-1)))")
        secOf={}
        for i,L in enumerate(secs):
            for id in L: secOf[id]=i
        prob=[];n=0
        cur=None
        for k in keys:
            id,j=k.split('.');j=int(j)
            if cur!=secOf[id]:
                await pg.evaluate(f"GG.show({secOf[id]});document.querySelectorAll('details').forEach(d=>d.open=true)");cur=secOf[id]
            for v in range(1,6):
                n+=1
                r=await pg.evaluate("""([k,v])=>{const S=GG.S(),g=GG.gKey(k);S.ver[g]=v;Object.keys(S.q).forEach(x=>{if(GG.gKey(x)===g)delete S.q[x];});if(S.ktr)delete S.ktr[k.split('.')[0]];GG.save();GG.rerender(k.split('.')[0]);
                  const el=document.querySelector(`[data-k="${k}"]`),q=GG.Q(k),id=k.split('.')[0],j=k.split('.')[1],T=/^k/.test(id),out={};
                  const inp=i=>document.getElementById('in-'+id+'-'+j+'-'+i);const chk=()=>el.querySelector('[data-check]').click();
                  const fb=()=>el.querySelector('.fb');
                  /* falsch */
                  if(q.t==='mc'){const w=(q.a+1)%q.o.length;const b=el.querySelector(`.opt[data-i="${w}"]`);b.click();if(T)chk();out.w1=fb().className;out.m1=fb().textContent.slice(0,160);out.hint=q.o[w][1];}
                  else if(q.t==='set'){inp(0).value='0,123';chk();out.w1=fb().className;out.m1=fb().textContent.slice(0,120);}
                  else if(q.t==='zerl'){inp(0).value='x';inp(1).value='x';chk();out.w1=fb().className;out.m1=fb().textContent.slice(0,120);}
                  else{q.f.forEach((f,i)=>{inp(i).value=f.fn?((f.h||[]).length?'#h0':'x+1234'):f.set?'0,123':String(f.a+1.3).replace('.',',');});chk();out.w1=fb().className;out.m1=fb().textContent.slice(0,200);out.hint=q.f.map(f=>f.fn&&f.h&&f.h[0]?f.h[0][1]:'').filter(Boolean)[0]||'';}
                  /* richtig */
                  if(q.t==='mc'){el.querySelector(`.opt[data-i="${q.a}"]`).click();if(T)chk();}
                  else if(q.t==='set'){inp(0).value=q.A.map(a=>String(a).replace('.',',')).join('; ');chk();}
                  else if(q.t==='zerl'){inp(0).value='#ok';chk();}
                  else{q.f.forEach((f,i)=>{inp(i).value=f.fn?'#ok':f.set?f.A.map(a=>String(a).replace('.',',')).join('; '):String(f.a).replace('.',',');});chk();}
                  out.w2=fb().className;out.m2=fb().textContent.slice(0,120);out.kerr=el.querySelectorAll('.katex-error').length;
                  out.tex=(el.innerHTML.match(/\\\\text\\{[^}]*\\}|\\\\(fcolorbox|tfrac|lim)/g)||[]).slice(0,3);
                  return out;}""",[k,v])
                bad=[]
                if 'warn' not in r['w1'] and 'bad' not in r['w1']: bad.append('falsch nicht erkannt '+r['w1'])
                if r.get('hint') and r['hint'][:25].replace(' = ','\xa0= ') not in r['m1'].replace(' = ','\xa0= ') and not k.startswith('k'): bad.append('Hinweis fehlt: '+r['hint'][:40]+' | '+r['m1'][:80])
                if 'ok' not in r['w2']: bad.append('richtig nicht erkannt: '+r['w2']+' '+r['m2'])
                if r['kerr']: bad.append('KaTeX-Fehler')
                if r['tex']: bad.append('Roher TeX: '+str(r['tex']))
                if bad: prob.append((k,v,bad))
        print(w,'Durchläufe',n,'Probleme',len(prob),'Seitenfehler',err[:5])
        for x in prob[:40]: print(x)
        await b.close()
asyncio.run(m(int(sys.argv[2]) if len(sys.argv)>2 else 1366))
