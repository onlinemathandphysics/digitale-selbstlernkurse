/* Lösungsdurchlauf für den Selbstlernkurs „Goniometrische Gleichungen“ über alle fünf Versionen (Leitfaden_Didaktik_Gestaltung.md, 9.2 H und 11).
   Aufruf: node loesungen.js <datei.html> [profilordner]
   Für jede Version (1 bis 5) und jede Aufgabe in jedem Abschnitt:
   0. mathematische Probe: jede hinterlegte Lösung erfüllt die Gleichung (q.c), bei Lösungsmengen fehlt im Intervall keine;
      Vorlagen ohne Lösungsmenge prüfen sich über q.chk (alle Reste 0); Texte ohne undefined/NaN/KaTeX-Fehler,
   1. falsch (zweimal), dabei wird – wenn hinterlegt – der Wert eines typischen Fehlers eingegeben und geprüft, ob genau dessen Hinweis erscheint;
      danach „Lösung anzeigen“,
   2. Zurücksetzen (bringt die nächste Version; der Test stellt die Version danach wieder ein) und richtig lösen; erwartet „Richtig“ und „n von n“,
   3. Übungen mit Tipps: Tipp 1, Tipp 2 (Text vorhanden), danach erscheint „Lösung anzeigen“ ohne Versuch; die Lösung wird angezeigt, „↻ Aufgabe neu“ erscheint.
   Danach: Neuladen behält Version, Tipps und Abzeichen; „↻ Aufgabe neu“ bringt die nächste Version; „Lösung anzeigen“ erst nach Tipp 2 oder zwei falschen Versuchen.
   Ergebnis: Liste der Fehler (FEHLER) und Hinweise, deren Text nicht gefunden wurde (HINWEIS?). Der Speicherstand bleibt mit allen
   Rückmeldungen und Lösungen stehen, sodass umbrueche.js im selben Browserprofil auch diese Texte prüfen kann (Version 5). */
const {chromium}=require('playwright');
const file=process.argv[2];if(!file){console.log('Aufruf: node loesungen.js <datei.html> [profilordner]');process.exit(1);}
(async()=>{const prof=process.argv[3]||require('path').join(require('os').tmpdir(),'lp-profil');
  const ctx=await chromium.launchPersistentContext(prof,{viewport:{width:1366,height:900}});const p=ctx.pages()[0]||await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push('JS: '+e.message));
  await p.goto('file://'+require('path').resolve(file));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
  const nSec=await p.evaluate(()=>document.querySelectorAll('#nav button[data-go]').length);let rep=[],nq=0;
  for(let VV=1;VV<=5;VV++)for(let s=0;s<nSec;s++){
    const r=await p.evaluate(async([sec,VV])=>{const out=[],P=Math.PI,G=window.GG,S=G.S(),$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];let n=0;
      G.show(sec);const open=()=>$$('#main details').forEach(d=>d.open=true);open();
      const norm=t=>String(t).replace(/<[^>]*>/g,'').replace(/[\s ]+/g,' ').trim();
      /* Anfang eines Hinweises bis vor die erste Formel (Formeln werden im Text gesetzt und lesen sich dann anders) */
      const pre=t=>norm(t).split(/[\/=≈:(]|\S*[⁻¹₁₂π]|\d+\//)[0].trim().slice(0,24);const has=(el,t)=>{const a=pre(t);return a.length<3||norm(el.textContent).includes(a);};
      const dec=v=>(+v.toFixed(6)).toString().replace('.',',');
      const lin=(fn,v)=>{const b=fn(0),m=fn(1)-fn(0);return `${(+m.toFixed(10))}*${v}+(${(+b.toFixed(10))})`;};
      const right=q=>{if(q.t==='set')return [q.A.map(a=>q.unit==='π'?(+(a/P).toFixed(6))+'pi':dec(a)).join('; ')];
        if(q.t==='fam')return q.A.map(a=>`${(+a.toFixed(6))}+k*${(+q.p.toFixed(6))}`);
        if(q.t==='guess')return ['1'];return q.f.map(f=>f.fn?lin(f.fn,f.v):dec(f.a));};
      const bad=h=>h!=null&&/undefined|NaN|\[object|katex-error/.test(String(h).replace(/data:[^"')]+/g,''));
      const ids=[...new Set($$('#main .quiz[data-quiz]').map(e=>e.dataset.quiz))];
      const setV=id=>{QZ[id].qs.forEach((x,j)=>{const g=G.gKey(id+'.'+j);if(G.hasVer(g))S.ver[g]=VV;});G.save();G.rerender(id);open();};
      for(const id of ids){const Z=QZ[id],where=id+' V'+VV;if(Z.ns&&VV>1)continue;
        const rb0=$(`.quiz[data-quiz="${id}"] [data-reset]`);if(rb0)rb0.click();Object.keys(S.q).forEach(k=>{if(k.startsWith(id+'.'))delete S.q[k];});setV(id);
        /* 0. Probe und Texte */
        Z.qs.forEach((x,j)=>{const k=id+'.'+j,q=G.Q(k);
          if(q.c&&q.A){q.A.forEach(a=>{if(!(q.tol>=.01)&&Math.abs(q.c(a))>1e-6)out.push(`FEHLER ${where}.${j}: hinterlegte Lösung ${a.toFixed(4)} erfüllt die Gleichung nicht (Rest ${q.c(a).toExponential(1)})`);});
            if(q.t==='set'){const mx=Math.max(...q.A),[a0,a1]=q.iv||[0,2*P*Math.max(1,Math.ceil(mx/(2*P)-1e-9))],N=40000,R=[],f=t=>Math.abs(q.c(t));
              const tmin=(lo,hi)=>{lo=Math.max(a0,lo);hi=Math.min(a1,hi);for(let k=0;k<90;k++){const m1=lo+(hi-lo)/3,m2=hi-(hi-lo)/3;f(m1)<f(m2)?hi=m2:lo=m1;}return lo;};
              let pv=q.c(a0);if(f(a0)<1e-9)R.push(a0);for(let i=0;i<=N;i++){const x=a0+(a1-a0)*i/N,v=q.c(x),h=(a1-a0)/N;
                if(i&&pv*v<0){let lo=x-h,hi=x;for(let k=0;k<60;k++){const m=(lo+hi)/2;q.c(lo)*q.c(m)<=0?hi=m:lo=m;}if(f(lo)<1e-6)R.push(lo);}  /* Vorzeichenwechsel, aber keine Polstelle */
                else if(f(x)<1e-4){const m=tmin(x-.05,x+.05);if(f(m)<1e-9)R.push(m);}  /* Berührstelle */
                pv=v;}
              if(f(a1)<1e-9)R.push(a1);
              const U=[];R.sort((x,y)=>x-y).forEach(x=>{if(!U.length||x-U[U.length-1]>0.02)U.push(x);});
              U.forEach(x=>{if(!q.A.some(a=>Math.abs(a-x)<0.03))out.push(`FEHLER ${where}.${j}: Lösung ${x.toFixed(4)} im Intervall fehlt in der hinterlegten Lösungsmenge`);});}}
          if(q.chk)q.chk().forEach((r,i)=>{if(Math.abs(r)>1e-6)out.push(`FEHLER ${where}.${j}: Probe ${i} ergibt ${r}`);});
          if(q.t==='mc'&&(q.a==null||!q.o[q.a]||q.o[q.a][1]!==''))out.push(`FEHLER ${where}.${j}: richtige Antwort ${q.a} hat eine Rückmeldung oder fehlt`);
          if(q.t==='mc'&&q.o.some((o,i)=>i!==q.a&&!o[1]))out.push(`HINWEIS? ${where}.${j}: falsche Antwort ohne Rückmeldung`);
          if(bad(q.q)||bad(q.e)||bad(JSON.stringify(q.o||''))||bad(JSON.stringify((q.f||[]).map(f=>f.h)))||bad(q.w)||bad(q.pw)||bad(q.pe)||bad(q.t2))out.push(`FEHLER ${where}.${j}: Text mit undefined/NaN/KaTeX-Fehler`);});
        const Qe=j=>$(`.q[data-k="${id}.${j}"]`),fill=(el,vals)=>{const ins=$$('input[type=text]',el).filter(i=>!/-p$/.test(i.id));vals.forEach((v,i)=>{if(ins[i])ins[i].value=v;});};
        const check=el=>{const b=$('[data-check]',el);b&&b.click();};
        const st=el=>{const fb=$('.fb',el);return fb&&!fb.hidden?fb.className.replace('fb ',''):'-';};
        const mcPick=(el,i)=>{const o=$(`.opt[data-i="${i}"]`,el);o.click();if(el.closest('.quiz.test'))check(el);};
        /* 1. falsch */
        if(!Z.ns){for(let j=0;j<Z.qs.length;j++){const q=G.Q(id+'.'+j),el=Qe(j);if(!el){out.push(`FEHLER ${where}.${j}: Aufgabe nicht gefunden`);continue;}
            if($('.qtipz',el)){const sb0=$('[data-sol]',el);if(sb0&&!sb0.hidden)out.push(`FEHLER ${where}.${j}: „Lösung anzeigen“ vor Tipp 2 und vor zwei Versuchen sichtbar`);}
            if(q.pc){const pi=$('input[id$="-p"]',el);for(let t=0;t<2;t++){pi.value='99';$('[data-pcheck]',el).click();}const fp=$('.fbp',el);if(!fp||!fp.className.includes('bad'))out.push(`FEHLER ${where}.${j}: Periodenfeld nach zwei falschen Versuchen nicht „Leider nicht richtig“`);}
            if(q.t==='mc'){const w=q.o.map((o,i)=>i).filter(i=>i!==q.a);mcPick(el,w[0]);const fb=$('.fb',el);
                if(st(el)!=='warn')out.push(`FEHLER ${where}.${j}: falsche Antwort ${w[0]} gibt „${st(el)}“`);else if(q.o[w[0]][1]&&!has(fb,q.o[w[0]][1]))out.push(`HINWEIS? ${where}.${j}: Rückmeldung zu Antwort ${w[0]} nicht gefunden`);
                mcPick(el,w[1]);}
            else{const R=right(q);let hintTxt=null,vals;
              if(q.f){vals=R.slice();const k=q.f.findIndex(f=>f.h&&f.h.length);if(k>=0){const h=q.f[k].h[0];if(typeof h[0]==='function'){vals[k]=lin(h[0],q.f[k].v);hintTxt=h[1];}else{vals[k]=dec(h[0]);hintTxt=h[2];}}else vals=R.map(()=>'12345');}
              else vals=R.map(()=>'12345');
              fill(el,vals);check(el);if(st(el)!=='warn')out.push(`FEHLER ${where}.${j}: erster falscher Versuch gibt „${st(el)}“`);
              else if(hintTxt&&!has($('.fb',el),hintTxt))out.push(`HINWEIS? ${where}.${j}: Hinweis „${norm(hintTxt).slice(0,40)}…“ erscheint nicht`);
              fill(el,R.map(()=>'12345'));check(el);}
            if(st(el)!=='bad')out.push(`FEHLER ${where}.${j}: nach zwei falschen Versuchen „${st(el)}“ statt „Leider nicht richtig“`);
            const sb=$('[data-sol]',el);if(!sb||sb.hidden)out.push(`FEHLER ${where}.${j}: Knopf „Lösung anzeigen“ fehlt`);else{sb.click();if(!$('.solu',Qe(j)))out.push(`FEHLER ${where}.${j}: Lösung erscheint nicht`);}
            if(bad($('.fb',Qe(j)).innerHTML))out.push(`FEHLER ${where}.${j}: Rückmeldung mit undefined/NaN/KaTeX-Fehler`);}
          const rb=$(`.quiz[data-quiz="${id}"] [data-reset]`);if(!rb){out.push(`FEHLER ${where}: Zurücksetzen fehlt`);continue;}rb.click();setV(id);}
        /* 2. richtig */
        for(let j=0;j<Z.qs.length;j++){const q=G.Q(id+'.'+j),el=Qe(j);if(!el)continue;n++;
          if(q.pc){$('input[id$="-p"]',el).value=dec(q.p);$('[data-pcheck]',el).click();if(!$('.fbp',el).className.includes('ok'))out.push(`FEHLER ${where}.${j}: richtige Periodenlänge nicht erkannt`);}
          if(q.t==='mc')mcPick(el,q.a);else{fill(el,right(q));check(el);}
          if(st(el)!=='ok')out.push(`FEHLER ${where}.${j}: richtige Lösung gibt „${st(el)}“ (${q.t}: ${right(q).join(' | ')}) ${norm(($('.fb',el)||{}).textContent||'').slice(0,80)}`);
          else if(bad($('.fb',el).innerHTML))out.push(`FEHLER ${where}.${j}: Lösungstext mit undefined/NaN/KaTeX-Fehler`);}
        if(!Z.ns){const res=$(`.quiz[data-quiz="${id}"] .res`);if(!res||!norm(res.textContent).includes(`${Z.qs.length} von ${Z.qs.length}`))out.push(`FEHLER ${where}: Ergebnis „${res&&norm(res.textContent)}“`);}
        /* 3. Tipps (nur Übungen mit Tipps) */
        if($$(`.quiz[data-quiz="${id}"] .qtipz`).length){$(`.quiz[data-quiz="${id}"] [data-reset]`).click();setV(id);
          for(let j=0;j<Z.qs.length;j++){const k=id+'.'+j,el=Qe(j),tz=$('.qtipz',el);if(!tz){out.push(`FEHLER ${where}.${j}: keine Tipps`);continue;}
            const t1=$('.lp-t1',el),t2=$('.lp-t2',el);if(!t1){out.push(`FEHLER ${where}.${j}: Tipp 1 fehlt`);continue;}t1.click();if(!t2||t2.hidden){out.push(`FEHLER ${where}.${j}: Tipp 2 fehlt`);continue;}
            const sbv=$('[data-sol]',el);if(sbv&&!sbv.hidden)out.push(`FEHLER ${where}.${j}: „Lösung anzeigen“ schon nach Tipp 1`);t2.click();
            const z=$('.lp-tipz[data-t="2"]',el);if(!z||z.hidden||bad(z.innerHTML)||norm(z.textContent).length<12)out.push(`FEHLER ${where}.${j}: Tipp 2 leer oder fehlerhaft`);
            const z1=$('.lp-tipz[data-t="1"]',el);if(!z1||bad(z1.innerHTML))out.push(`FEHLER ${where}.${j}: Tipp 1 fehlerhaft`);
            const sb=$('[data-sol]',Qe(j));if(!sb||sb.hidden){out.push(`FEHLER ${where}.${j}: kein „Lösung anzeigen“ nach Tipp 2`);continue;}sb.click();
            const fb=$('.fb',Qe(j));if(!/Lösung angezeigt/.test(fb.textContent)||!$('.solu',fb))out.push(`FEHLER ${where}.${j}: Lösung nach Tipp 2 fehlt`);
            const rd=$('[data-redo]',Qe(j));if(!rd||rd.hidden)out.push(`FEHLER ${where}.${j}: „↻ Aufgabe neu“ fehlt`);}}
      }
      return {out,n};},[s,VV]);
    rep=rep.concat(r.out);nq+=r.n;}
  /* Neuladen, neue Version, Freigabe der Lösung (Leitfaden 9.2 H, Punkte 2 und 3) */
  const r2=await p.evaluate(async()=>{const out=[],G=window.GG,S=G.S(),$=(s,r=document)=>r.querySelector(s),k='u2.0';
    G.show(3);G.newVer(k);S.ver[k]=2;G.save();G.rerender('u2');
    let el=$(`.q[data-k="${k}"]`);$('.lp-t1',el).click();el=$(`.q[data-k="${k}"]`);const v0=G.verOf(k);
    el.querySelectorAll('input[type=text]').forEach(i=>i.value='12345');el.querySelector('[data-check]').click();
    if(!$('[data-sol]',el).hidden)out.push('FEHLER: „Lösung anzeigen“ nach Tipp 1 und einem falschen Versuch sichtbar');
    return {out,v0};});
  rep=rep.concat(r2.out);
  await p.reload();await p.waitForTimeout(800);
  const r3=await p.evaluate(async v0=>{const out=[],G=window.GG,$=(s,r=document)=>r.querySelector(s),k='u2.0';G.show(3);
    if(G.verOf(k)!==v0)out.push('FEHLER: Version nach Neuladen nicht behalten');const el=$(`.q[data-k="${k}"]`);
    const z1=$('.lp-tipz[data-t="1"]',el);if(!z1||z1.hidden)out.push('FEHLER: Tipp 1 nach Neuladen nicht mehr offen');
    if(!/Noch nicht richtig/.test($('.fb',el).textContent))out.push('FEHLER: Rückmeldung nach Neuladen fehlt');
    const n0=Object.keys((window.LP&&LP._S().abz)||{}).length;
    $('[data-redo]',el).hidden=false;$('[data-redo]',el).click();if(G.verOf(k)!==v0%5+1)out.push('FEHLER: „↻ Aufgabe neu“ bringt nicht die nächste Version');
    return {out,n0};},r2.v0);
  rep=rep.concat(r3.out);
  await p.reload();await p.waitForTimeout(800);
  const r4=await p.evaluate(n0=>Object.keys((window.LP&&LP._S().abz)||{}).length===n0?[]:['FEHLER: Abzeichen nach Neuladen verändert'],r3.n0);
  rep=rep.concat(r4);
  console.log(`Aufgaben richtig gelöst: ${nq} (über alle Versionen)`);console.log(rep.length?rep.join('\n'):'keine Auffälligkeiten');if(errs.length)console.log(errs.join('\n'));
  await ctx.close();process.exit(rep.some(x=>x.startsWith('FEHLER'))||errs.length?1:0);})();
