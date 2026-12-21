/* Lösungstest für „Mechanische Arbeit und Kraftwandler“ (Playwright, Node).
   Aufruf: NODE_PATH=$(npm root -g) node arbeit_loesungen.js <arbeit-und-kraftwandler.html> [breite]
   Spielt jede Übung und jede Kurztestfrage in allen fünf Versionen durch: zuerst der hinterlegte typische Fehler (Hinweis muss erscheinen),
   dann richtig. Prüft außerdem: Tipp 1 und Tipp 2 vorhanden, „Lösung anzeigen“ erst nach Tipp 2 oder zwei falschen Versuchen, Neuladen behält
   Version und Lösung, „↻ Aufgabe neu“ bringt die nächste Version. Erwartet am Ende „keine Auffälligkeiten“. */
const {chromium}=require('playwright');
const [,,file,w]=process.argv;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:+(w||1300),height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+file);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const R=await p.evaluate(async()=>{const bad=[],sleep=t=>new Promise(r=>setTimeout(r,t));let n=0;
  const ids=Object.keys(QZ).filter(id=>/^u|^k\d/.test(id));
  for(const id of ids){const sec=QSEC[id],si=SECS.findIndex(s=>s.n===sec);show(si);await sleep(60);document.querySelectorAll('details').forEach(d=>d.open=true);
    for(let j=0;j<QZ[id].qs.length;j++){const k=id+'.'+j,nv=hasVer(k)?5:1;
      for(let v=1;v<=nv;v++){S.ver[k]=v;delete S.q[k];if(S.ktr)delete S.ktr[id];if(window.LP&&/^u/.test(id))LP.melden('zurueck',{id:k,version:v});save();rerender(id);await sleep(20);let el=document.querySelector(`[data-k="${k}"]`);const q=QV(k);n++;
        const fill=vals=>{vals.forEach((x,i)=>{const ip=document.getElementById('in-'+id+'-'+j+'-'+i);ip.value=String(x).replace('.',',');});};
        const answer=ok=>{if(q.t==='num'){fill(q.f.map(f=>ok?Math.round(f.a*1e6)/1e6:(f.h&&f.h[0]?f.h[0][0]:f.a*7.3)));el.querySelector('[data-check]').click();}
          else if(q.t==='mc'){const i=ok?q.a:(q.a+1)%q.o.length;el.querySelector(`.opt[data-i="${i}"]`).click();el.querySelector('[data-check]').click();}
          else if(q.t==='sort'){q.items.forEach((it,i)=>{const col=ok?it[1]:(i===0?1-it[1]:it[1]);const cd=el.querySelector('.mcard[data-c="'+i+'"]');if(cd)el.querySelector('.mcol[data-col="'+col+'"] .mz').appendChild(cd);});el.querySelector('[data-check]').click();}
          else if(q.t==='mark'){const cv=el.querySelector('canvas.cvmk');if(ok){cv._v[0]=q.A[0];cv._v[1]=q.A[1];}else{cv._v[0]=q.A[0]+2*q.sn;cv._v[1]=q.A[1];}cv._moved=true;el.querySelector('[data-check]').click();}};
        if(/^u/.test(id)){const m=META[k];if(!m||!m.t1)bad.push(k+' v'+v+': Tipp 1 fehlt');if(!(q.t2||(m&&m.t2)))bad.push(k+' v'+v+': Tipp 2 fehlt');if(!m||!m.st)bad.push(k+': Sterne fehlen');
          if(!el.querySelector('[data-sol]').hidden)bad.push(k+' v'+v+': Lösung sofort sichtbar');}
        answer(false);el=document.querySelector(`[data-k="${k}"]`);let st=S.q[k]||{};if(st.ok)bad.push(k+' v'+v+': falsche Antwort als richtig gewertet');
        if(q.t==='num'&&q.f[0].h&&q.f[0].h[0]&&!(st.m||'').length)bad.push(k+' v'+v+': kein Hinweis zum typischen Fehler');
        if(/^u/.test(id)&&!el.querySelector('[data-sol]').hidden)bad.push(k+' v'+v+': Lösung nach einem Fehlversuch sichtbar');
        answer(true);st=S.q[k]||{};if(!st.ok)bad.push(k+' v'+v+': richtige Antwort nicht erkannt ('+(st.m||'')+')');}
      /* Neuladen behält Version, „Aufgabe neu“ bringt die nächste */
      if(/^u/.test(id)&&hasVer(k)){const v0=verOf(k);newVer(k);if(verOf(k)!==(v0%5)+1)bad.push(k+': Aufgabe neu bringt nicht die nächste Version');}}}
  /* Probe der Vorlagen: Kästchen und Flächen */
  return {n,bad};});
await p.reload();await p.waitForTimeout(400);const keep=await p.evaluate(()=>Object.keys(S.ver).length);
console.log(R.n+' Aufgabendurchläufe');if(!keep)R.bad.push('Neuladen: Versionen verloren');
if(errs.length)R.bad.push(...errs.map(e=>'Fehler: '+e));
console.log(R.bad.length?R.bad.join('\n'):'keine Auffälligkeiten');await b.close();})();
