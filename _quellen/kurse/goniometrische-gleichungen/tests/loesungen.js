/* Lösungsdurchlauf für einen Lernpfad mit Fragenkatalog QZ (wie „Goniometrische Gleichungen“).
   Aufruf: node loesungen.js <datei.html>
   Für jede Aufgabe in jedem Abschnitt:
   1. falsch (zweimal), dabei wird – wenn hinterlegt – der Wert eines typischen Fehlers eingegeben und geprüft, ob genau dessen Hinweis erscheint;
      danach „Lösung anzeigen“ (nicht bei unbewerteten Aufträgen ohne Zurücksetzen-Knopf),
   2. Zurücksetzen und richtig lösen; erwartet wird „Richtig“ und am Ende „n von n“.
   Ergebnis: Liste der Fehler (FEHLER) und Hinweise, deren Text nicht gefunden wurde (HINWEIS?). Der Speicherstand bleibt danach mit allen
   Rückmeldungen und Lösungen stehen, sodass umbrueche.js im selben Browserprofil auch diese Texte prüfen kann. */
const {chromium}=require('playwright');
const file=process.argv[2];if(!file){console.log('Aufruf: node loesungen.js <datei.html> [profilordner]');process.exit(1);}
(async()=>{const prof=process.argv[3]||require('path').join(require('os').tmpdir(),'lp-profil');
  const ctx=await chromium.launchPersistentContext(prof,{viewport:{width:1366,height:900}});const p=ctx.pages()[0]||await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push('JS: '+e.message));
  await p.goto('file://'+require('path').resolve(file));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
  const nSec=await p.evaluate(()=>document.querySelectorAll('#nav button[data-go]').length);let rep=[],nq=0;
  for(let s=0;s<nSec;s++){await p.evaluate(s=>document.querySelector(`#nav button[data-go="${s}"]`).click(),s);await p.waitForTimeout(150);
    const r=await p.evaluate(async sec=>{const out=[],P=Math.PI,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];let n=0;
      const open=()=>$$('#main details').forEach(d=>d.open=true);open();
      const norm=t=>String(t).replace(/<[^>]*>/g,'').replace(/[\s ]+/g,' ').trim();
      /* Anfang eines Hinweises bis vor die erste Formel (Formeln werden im Text gesetzt und lesen sich dann anders) */
      const pre=t=>norm(t).split(/[\/=≈]|\S*[⁻¹₁₂π]/)[0].trim().slice(0,24);const has=(el,t)=>{const a=pre(t);return a.length<3||norm(el.textContent).includes(a);};
      const dec=v=>(+v.toFixed(6)).toString().replace('.',',');
      const lin=(fn,v)=>{const b=fn(0),m=fn(1)-fn(0);return `${(+m.toFixed(6))}*${v}+(${(+b.toFixed(6))})`;};
      const right=q=>{if(q.t==='set')return [q.A.map(a=>q.unit==='π'?(+(a/P).toFixed(6))+'pi':dec(a)).join('; ')];
        if(q.t==='fam')return q.A.map(a=>`${(+a.toFixed(6))}+k*${(+q.p.toFixed(6))}`);
        if(q.t==='guess')return ['1'];return q.f.map(f=>f.fn?lin(f.fn,f.v):dec(f.a));};
      const ids=[...new Set($$('#main .quiz[data-quiz]').map(e=>e.dataset.quiz))];
      for(const id of ids){const Z=QZ[id],where=id;
        /* Mathematische Probe der hinterlegten Lösungen: c(x) = 0 an jeder Lösung; bei Lösungsmengen im Intervall auch Vollständigkeit */
        Z.qs.forEach((q,j)=>{if(!q.c||!q.A)return;q.A.forEach(a=>{if(!(q.tol>=.01)&&Math.abs(q.c(a))>1e-6)out.push(`FEHLER ${where}.${j}: hinterlegte Lösung ${a.toFixed(4)} erfüllt die Gleichung nicht (Rest ${q.c(a).toExponential(1)})`);});
          if(q.t==='set'){const mx=Math.max(...q.A),[a0,a1]=q.iv||[0,2*P*Math.max(1,Math.ceil(mx/(2*P)-1e-9))],N=40000,R=[],f=t=>Math.abs(q.c(t));
            const tmin=(lo,hi)=>{lo=Math.max(a0,lo);hi=Math.min(a1,hi);for(let k=0;k<90;k++){const m1=lo+(hi-lo)/3,m2=hi-(hi-lo)/3;f(m1)<f(m2)?hi=m2:lo=m1;}return lo;};
            let pv=q.c(a0);for(let i=0;i<=N;i++){const x=a0+(a1-a0)*i/N,v=q.c(x),h=(a1-a0)/N;
              if(i&&pv*v<0){let lo=x-h,hi=x;for(let k=0;k<60;k++){const m=(lo+hi)/2;q.c(lo)*q.c(m)<=0?hi=m:lo=m;}if(f(lo)<1e-6)R.push(lo);}  /* Vorzeichenwechsel, aber keine Polstelle */
              else if(f(x)<1e-4){const m=tmin(x-.05,x+.05);if(f(m)<1e-9)R.push(m);}  /* Berührstelle */
              pv=v;}
            const U=[];R.sort((x,y)=>x-y).forEach(x=>{if(!U.length||x-U[U.length-1]>0.02)U.push(x);});
            U.forEach(x=>{if(!q.A.some(a=>Math.abs(a-x)<0.03))out.push(`FEHLER ${where}.${j}: Lösung ${x.toFixed(4)} im Intervall fehlt in der hinterlegten Lösungsmenge`);});}});
        const Q=j=>$(`.q[data-k="${id}.${j}"]`),fill=(el,vals)=>{const ins=$$('input[type=text]',el).filter(i=>!/-p$/.test(i.id));vals.forEach((v,i)=>{if(ins[i])ins[i].value=v;});};
        const check=el=>{const b=$('[data-check]',el);b&&b.click();};
        const st=el=>{const fb=$('.fb',el);return fb&&!fb.hidden?fb.className.replace('fb ',''):'-';};
        const mcPick=(el,i)=>{const o=$(`.opt[data-i="${i}"]`,el);o.click();if(el.closest('.quiz.test'))check(el);};
        /* 1. falsch */
        if(!Z.ns){for(let j=0;j<Z.qs.length;j++){const q=Z.qs[j],el=Q(j);if(!el){out.push(`FEHLER ${where}.${j}: Aufgabe nicht gefunden`);continue;}
            if(q.pc){const pi=$('input[id$="-p"]',el);for(let t=0;t<2;t++){pi.value='99';$('[data-pcheck]',el).click();}const fp=$('.fbp',el);if(!fp||!fp.className.includes('bad'))out.push(`FEHLER ${where}.${j}: Periodenfeld nach zwei falschen Versuchen nicht „Leider nicht richtig“`);}
            if(q.t==='mc'){const w=[0,1,2,3].filter(i=>i!==q.a&&q.o[i]);mcPick(el,w[0]);const fb=$('.fb',el);
                if(st(el)!=='warn')out.push(`FEHLER ${where}.${j}: falsche Antwort ${w[0]} gibt „${st(el)}“`);else if(q.o[w[0]][1]&&!has(fb,q.o[w[0]][1]))out.push(`HINWEIS? ${where}.${j}: Rückmeldung zu Antwort ${w[0]} nicht gefunden`);
                mcPick(el,w[1]);}
            else{const R=right(q);let hintTxt=null,vals;
              if(q.f){vals=R.slice();const k=q.f.findIndex(f=>f.h&&f.h.length);if(k>=0){const h=q.f[k].h[0];if(typeof h[0]==='function'){vals[k]=lin(h[0],q.f[k].v);hintTxt=h[1];}else{vals[k]=dec(h[0]);hintTxt=h[2];}}else vals=R.map(()=>'12345');}
              else vals=R.map(()=>'12345');
              fill(el,vals);check(el);if(st(el)!=='warn')out.push(`FEHLER ${where}.${j}: erster falscher Versuch gibt „${st(el)}“`);
              else if(hintTxt&&!has($('.fb',el),hintTxt))out.push(`HINWEIS? ${where}.${j}: Hinweis „${norm(hintTxt).slice(0,40)}…“ erscheint nicht`);
              fill(el,R.map(()=>'12345'));check(el);}
            if(st(el)!=='bad')out.push(`FEHLER ${where}.${j}: nach zwei falschen Versuchen „${st(el)}“ statt „Leider nicht richtig“`);
            const sb=$('[data-sol]',el);if(!sb||sb.hidden)out.push(`FEHLER ${where}.${j}: Knopf „Lösung anzeigen“ fehlt`);else{sb.click();if(!$('.solu',Q(j)))out.push(`FEHLER ${where}.${j}: Lösung erscheint nicht`);}}
          const rb=$(`.quiz[data-quiz="${id}"] [data-reset]`);if(!rb){out.push(`FEHLER ${where}: Zurücksetzen fehlt`);continue;}rb.click();open();}
        /* 2. richtig */
        for(let j=0;j<Z.qs.length;j++){const q=Z.qs[j],el=Q(j);if(!el)continue;n++;
          if(q.pc){$('input[id$="-p"]',el).value=dec(q.p);$('[data-pcheck]',el).click();if(!$('.fbp',el).className.includes('ok'))out.push(`FEHLER ${where}.${j}: richtige Periodenlänge nicht erkannt`);}
          if(q.t==='mc')mcPick(el,q.a);else{fill(el,right(q));check(el);}
          if(st(el)!=='ok')out.push(`FEHLER ${where}.${j}: richtige Lösung gibt „${st(el)}“ (${q.t}: ${right(q).join(' | ')}) ${norm(($('.fb',el)||{}).textContent||'').slice(0,80)}`);}
        if(!Z.ns){const res=$(`.quiz[data-quiz="${id}"] .res`);if(!res||!norm(res.textContent).includes(`${Z.qs.length} von ${Z.qs.length}`))out.push(`FEHLER ${where}: Ergebnis „${res&&norm(res.textContent)}“`);}}
      return {out,n};},s);
    rep=rep.concat(r.out);nq+=r.n;}
  console.log(`Aufgaben richtig gelöst: ${nq}`);console.log(rep.length?rep.join('\n'):'keine Auffälligkeiten');if(errs.length)console.log(errs.join('\n'));
  await ctx.close();process.exit(rep.some(x=>x.startsWith('FEHLER'))||errs.length?1:0);})();
