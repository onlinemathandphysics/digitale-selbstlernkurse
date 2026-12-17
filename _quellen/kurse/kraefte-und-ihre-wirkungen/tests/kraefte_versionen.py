# Test für den Kurs „Kräfte und ihre Wirkungen“: Versionen, Tipps, Abzeichen (Leitfaden 11) und Geometrie der Konstruktionsaufgaben in jeder Version.
# Aufruf: python3 kraefte_versionen.py <kursdatei.html>   Erwartet am Ende „ERR []“ und keine FAIL-Zeile.
# Prüft: fünf Versionen je Übung und Kurztestfrage (außer Zahlen im Bild), Sterne und Tipp 1/Tipp 2 je Übung, Mindestzahl ★★★ und Fehlersuche,
# Kursabzeichen-Gruppen ohne Überschneidung, Geometrie (alles im Zeichenbereich, Lösung = Summe, Kopien überlappen nicht, Startlage nicht schon richtig),
# „Lösung anzeigen“ erst nach Tipp 2 oder zwei Fehlversuchen, Neuladen behält Version, Tipps und Abzeichen, „Aufgabe neu“ und „Test zurücksetzen“ bringen die nächste Version.
import asyncio,os,sys
from playwright.async_api import async_playwright
F='file://'+os.path.abspath(sys.argv[1])
OHNE={'k3.2','k4.5','k7.2','k7.3','k7.4','u6.2','u6w.0','u7.2','u7w.2','u7w.3','u7w.6'}   # Zahlen im Bild: ohne Versionen (Entscheidung Stefan 12.12.2026)
STATIC=r"""
(OHNE)=>{const out=[],ids=Object.keys(QSEC);let s3=0,fs=0;
 for(const id of ids){QZ[id].qs.forEach((x,j)=>{const k=id+'.'+j,n=(VER[k]||[]).length;
  if(OHNE.includes(k)){if(n)out.push('FAIL '+k+': sollte ohne Versionen sein');}else if(n!==4)out.push('FAIL '+k+': '+(n+1)+' Versionen');
  if(isU(id)){const m=META[k]||{};if(!m.st)out.push('FAIL '+k+': keine Sterne');if(!m.t1)out.push('FAIL '+k+': kein Tipp 1');if(m.st===3)s3++;if(m.fs)fs++;if(/^\d|\d\s?(N|cm|kg|°)/.test(m.t1.replace(/<[^>]*>/g,'')))out.push('WARN '+k+': Tipp 1 enthält Zahlen: '+m.t1.slice(0,80));
   if(/w$/.test(id)?false:m.st===3)out.push('FAIL '+k+': ★★★ in der Basis');
   for(let v=1;v<=5;v++){S.ver[k]=v;const q=QV(k);if(!(q.t2||m.t2))out.push('FAIL '+k+' v'+v+': kein Tipp 2');}S.ver[k]=1;}});}
 out.push('★★★-Übungen: '+s3+(s3<2?'  FAIL (mindestens 2)':''));out.push('Fehlersuche: '+fs+(fs<3?'  FAIL (mindestens 3)':''));
 const g=gr=>Object.keys(META).filter(k=>META[k].gr===gr&&QSEC[k.split('.')[0]]),kp=KP().filter(k=>QSEC[k.split('.')[0]]);
 out.push('Konstruktionsmeister: '+g('konst').join(' '));out.push('Newtons Apfel: '+g('newton').join(' '));out.push('Kraftpaket: '+kp.join(' '));
 const both=g('konst').filter(k=>kp.includes(k));if(both.length)out.push('FAIL Überschneidung Abzeichen 1 und 3: '+both.join(' '));
 /* Geometrie der Zeichenaufgaben in jeder Version */
 const sd=segD,inb=(p,q,m=.25)=>p[0]>=q.x[0]+m&&p[0]<=q.x[1]-m&&p[1]>=q.y[0]+m&&p[1]<=q.y[1]-m;
 for(const id of Object.keys(QZ))QZ[id].qs.forEach((x,j)=>{const k=id+'.'+j;if(x.t!=='draw')return;for(let v=1;v<=5;v++){S.ver[k]=v;const q=QV(k),e=s=>out.push('FAIL geo '+k+' v'+v+': '+s);
  const pts=[q.st,ADD(q.st,q.A)];(q.vs||[]).forEach(a=>{pts.push(a.p,ADD(a.p,a.d));});if(q.u2)pts.push(ADD(q.st,q.u2.A));
  pts.forEach(p=>{if(!inb(p,q))e('Punkt '+p.map(z=>z.toFixed(2))+' außerhalb '+q.x+' / '+q.y);});
  if(q.mv){const sum=q.vs.reduce((a,b)=>a+b.d[0],0);if(Math.abs(sum-q.A[0])>1e-9)e('A ist nicht die Summe');}
  else if(q.wl&&!q.wls){const s=q.vs.reduce((a,b)=>ADD(a,b.d),[0,0]);if(Math.hypot(s[0]-q.A[0],s[1]-q.A[1])>1e-9)e('A ist nicht die Summe');if(q.u2&&Math.hypot(q.u2.A[0]+q.A[0],q.u2.A[1]+q.A[1])>1e-9)e('F3 ist nicht -F_r');}
  if(q.f&&q.u2&&!q.wls){const r=10*Math.hypot(...q.A);if(Math.abs(q.f[0].a-r)>1e-6)e('Betrag passt nicht zu F_r');}
  if(q.f&&q.mv){const r=10*Math.abs(q.A[0]);if(Math.abs(q.f[0].a-r)>1e-6)e('Betrag passt nicht');}
  if(q.f&&q.wls&&q.u2&&q.ul[1]==='H'){const FH=Math.hypot(...q.A)*10;if(Math.abs(q.f[0].a-FH)>1e-6)e('F_Z passt nicht zu F_H');}
  if(q.wls){const al=Math.atan2(-q.vs[0].d[1],0);}
  /* Kopien und Hilfspfeil */
  const seg=(q.vs||[]).map(a=>[a.p,ADD(a.p,a.d)]).concat([[q.st,ADD(q.st,q.A)]]);if(q.u2)seg.push([q.st,ADD(q.st,q.u2.A)]);
  (q.cpo||[]).forEach((c,i)=>{const d=q.vs[q.cp[i]].d,t=ADD(c,d);if(!inb(c,q,.3)||!inb(t,q,.3))e('Kopie '+i+' außerhalb');seg.forEach(s=>{if(sd(c,t,s[0],s[1])<.5)e('Kopie '+i+' überlappt');});});
  if(q.h0&&!inb(q.h0,q))e('Hilfspfeil außerhalb');
  /* Startlage nicht schon richtig */
  const F0=q.f0?q.f0:q.corner?[q.x[0]+1,q.y[0]+1]:q.st,T0=q.f0?ADD(F0,q.s0||[1.5,1]):q.corner?ADD(F0,[1.5,1]):ADD(q.st,q.s0||[1,1]);if(Math.hypot(T0[0]-F0[0]-q.A[0],T0[1]-F0[1]-q.A[1])<=(q.tol||.4))e('Startpfeil ist schon richtig');
  if(!inb(F0,q,.2)||!inb(T0,q,.2))e('Startpfeil außerhalb');
  if(q.u2){const f2=q.u2.f0||q.st,t2=ADD(f2,q.u2.s0);if(!inb(f2,q,.2)||!inb(t2,q,.2))e('Startpfeil 2 außerhalb');if(Math.hypot(t2[0]-f2[0]-q.u2.A[0],t2[1]-f2[1]-q.u2.A[1])<=.4)e('Startpfeil 2 ist schon richtig');}
  /* verschiebbare Wirkungslinien liegen anfangs nicht schon richtig */
  (q.wls||[]).forEach((l,i)=>{const L=Math.hypot(...l.d),dist=P_=>Math.abs((P_[0]-l.p[0])*l.d[1]-(P_[1]-l.p[1])*l.d[0])/L,tips=[ADD(q.st,q.A)].concat(q.vs.map(a=>ADD(a.p,a.d))).concat(q.u2?[ADD(q.st,q.u2.A)]:[]);
    const par=t=>Math.abs(l.d[0]*t[1]-l.d[1]*t[0])<1e-6;tips.forEach((t,ti)=>{const dir=ti===0?q.A:ti<=q.vs.length?q.vs[ti-1].d:q.u2.A;if(ti>0&&dist(t)<.3&&!par(dir))e('Linie '+i+' liegt anfangs schon an einer Spitze');});});
 }S.ver[k]=1;});
 return out;}
"""
FLOW=r"""
async()=>{const out=[],w=ms=>new Promise(r=>setTimeout(r,ms));localStorage.clear();S=fresh();verZufall();LP.zuruecksetzen();save();
 /* 1 „Lösung anzeigen“: erst nach Tipp 2 bzw. zwei falschen Versuchen */
 let i=SECS.findIndex(s=>s.n==='8');show(i);await w(50);let el=document.querySelector('[data-k="u8.0"]');const sol=()=>!el.querySelector('[data-sol]').hidden;
 if(sol())out.push('FAIL Lösung sofort sichtbar');el.querySelector('.lp-t1').click();if(sol())out.push('FAIL Lösung nach Tipp 1 sichtbar');el.querySelector('.lp-t2').click();if(!sol())out.push('FAIL Lösung nach Tipp 2 nicht sichtbar');
 el=document.querySelector('[data-k="u8.1"]');el.querySelector('input').value='999';el.querySelector('[data-check]').click();if(sol())out.push('FAIL Lösung nach 1 Fehlversuch sichtbar');
 /* 2 Lösung angezeigt: Aufgabe neu bringt die nächste Version */
 el=document.querySelector('[data-k="u8.0"]');const v0=verOf('u8.0');el.querySelector('[data-sol]').click();if(el.querySelector('[data-redo]').hidden)out.push('FAIL kein Knopf Aufgabe neu');
 el.querySelector('[data-redo]').click();await w(30);const v1=verOf('u8.0');if(v1!==v0%5+1)out.push('FAIL Version nach Aufgabe neu: '+v0+' -> '+v1);else out.push('Aufgabe neu: Version '+v0+' -> '+v1);
 const wd=document.querySelector('.lp-wdh-ort[data-wdh="8"]');out.push('Wiederholungskasten vor Kurztest 8: '+(wd&&!wd.hidden?wd.innerText.replace(/\s+/g,' ').slice(0,110):'leer'));
 /* 3 Zeichenaufgabe: Aufgabe neu nach dem Lösen */
 i=SECS.findIndex(s=>s.n==='5');show(i);document.querySelectorAll('details').forEach(d=>d.open=true);await w(50);el=document.querySelector('[data-k="u5.0"]');const q=QV('u5.0'),cv=el.querySelector('canvas');cv._f[0]=0;cv._f[1]=0;cv._v[0]=q.A[0];cv._v[1]=q.A[1];cv._moved=true;el.querySelector('[data-check]').click();
 if(!S.q['u5.0']||!S.q['u5.0'].ok)out.push('FAIL Zeichenaufgabe nicht gelöst');const vz=verOf('u5.0');el.querySelector('[data-redo]').click();await w(30);if(verOf('u5.0')!==vz%5+1)out.push('FAIL Zeichenaufgabe: keine neue Version');
 /* 4 Kurztest zurücksetzen: alle Fragen eine Version weiter */
 const kv=QZ.k5.qs.map((x,j)=>verOf('k5.'+j));document.querySelector('#qz-k5 [data-reset]').click();await w(30);const kn=QZ.k5.qs.map((x,j)=>verOf('k5.'+j));if(kn.some((v,j)=>v!==kv[j]%5+1))out.push('FAIL Kurztest: Versionen '+kv+' -> '+kn);else out.push('Kurztest 5 zurückgesetzt: '+kv+' -> '+kn);
 /* 5 Tipp genutzt, Abzeichenstand */
 i=SECS.findIndex(s=>s.n==='3');show(i);await w(30);el=document.querySelector('[data-k="u3.1"]');el.querySelector('.lp-t1').click();const q3=QV('u3.1');el.querySelector('input').value=String(q3.f[0].a);el.querySelector('[data-check]').click();
 return {out,S:JSON.stringify(S),lp:JSON.stringify(LP.stand())};}
"""
AFTER=r"""
async(prev)=>{const out=[],A=JSON.parse(prev.S),B=S,la=JSON.parse(prev.lp),lb=LP.stand();
 if(JSON.stringify(A.ver)!==JSON.stringify(B.ver))out.push('FAIL Neuladen: Versionen verändert');
 if(JSON.stringify(A.q)!==JSON.stringify(B.q))out.push('FAIL Neuladen: Aufgabenstand verändert');
 if(JSON.stringify(la.abz)!==JSON.stringify(lb.abz)||la.u['u3.1'].tipps!==lb.u['u3.1'].tipps)out.push('FAIL Neuladen: Tipps oder Abzeichen verändert');
 show(SECS.findIndex(s=>s.n==='3'));await new Promise(r=>setTimeout(r,40));const el=document.querySelector('[data-k="u3.1"]');
 if(el.querySelector('[data-t="1"]').hidden)out.push('FAIL Neuladen: Tipp 1 nicht mehr sichtbar');
 out.push('Neuladen: Versionen, Stand, Tipps und Abzeichen erhalten; Protokoll: '+LP.protokoll().uebungen.filter(x=>x.ergebnis).map(x=>x.titel+' '+x.ergebnis+' (Version '+x.version+')').join('; '));
 return out;}
"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1280,'height':2000})
        errs=[];pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(F);await pg.wait_for_timeout(500)
        for l in await pg.evaluate(STATIC,sorted(OHNE)): print(l)
        r=await pg.evaluate(FLOW)
        for l in r['out']: print(l)
        await pg.reload();await pg.wait_for_timeout(500)
        for l in await pg.evaluate(AFTER,r): print(l)
        print('ERR',errs)
        await b.close()
asyncio.run(main())
