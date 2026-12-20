// Kurs Mathematik Ergänzung: alle Aufgaben durchspielen (Playwright).
// Aufruf: node ergaenzung_loesungen.js <mathematik-ergaenzung.html> [Breite, Standard 1300; 390 für Handy]
// Je Aufgabe: richtig lösen (muss „richtig“ ergeben; die Lösung erscheint erst über „Lösung anzeigen“), danach zweimal falsch (zwei Versuche verbraucht, „Lösung anzeigen“ erscheint,
// Lösung wird angezeigt, keine undefined/NaN/KaTeX-Fehler). Prüft auch, dass jede Übung auf einer Seite vorkommt.
// Antworten für Termaufgaben stehen in ANS (Schlüssel = Quiz-ID, Index = Aufgabe), Intervalle mit Rundung in IVA.
// Bei neuen oder verschobenen Termaufgaben ANS anpassen (nur Version 1; die Versionen 2 bis 5 bringen ihre Testantwort im Feld ans mit).
// Läuft über alle fünf Versionen (S.ver) und prüft bei Übungen mit Tipps: Tipp 1, Tipp 2, danach „Lösung anzeigen“ (Leitfaden 11.1). Erwartete Ausgabe: „alle Lösungen ok“.
const EXTRA=' [Breite]';
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/npm-tools/node_modules/playwright');}const {chromium,devices}=pw;
const DATEI=process.argv[2];if(!DATEI){console.log('Aufruf: node '+require('path').basename(__filename)+' <mathematik-ergaenzung.html>'+(typeof EXTRA!=='undefined'?EXTRA:''));process.exit(1);}
const URL='file://'+require('path').resolve(DATEI);
const ANS={'u11b':['(x-1)^2-4','-2(x+2)^2+1','2(x-2)^2-3'],'u11bw':['-1/2(x+3)^2+2','-x^2+4','1/4(x-1)^2-2','-3(x-4)^2'],'u12a':['x^2-6x+11','-x^2-4x+1','(x-2)^2-3','2(x+1)^2-3'],'u12aw':['0,5x^2-4x+5','-3(x-2)^2+5',null,'1/2(x+2)^2-3'],'ua5':[null,null,'-3/4(x-2)^2+3','-3/4x^2+3x',null,null],'ua5w':['-3/8(x-4)^2+6',null,null,null],
 u31a:['(x-2)(x-5)','-(x+3)(x-1)','0,5x(x-4)'],u31aw:['(x-3)(x+2)','2(x-1)(x-3)',null,'-0,5(x-4)(x+2)','-1/2(x+1,5)(x-2/3)'],u32a:['(x+1)(x-3)','-x(x-4)','-0,5(x+3)(x-1)'],u32aw:['0,5(x-2)^2','-0,5(x+4)(x-2)','1/3(x+1)(x-5)'],
 u52aw:[null,'(x+3)(x-8)'],u71a:['-2(x-1)^2+3','0,5(x+2)(x-4)','-0,5(x-1)(x-5)','0,5(x+2)^2-3'],u71aw:['-4/7(x+0,5)^2+1','-4(x+3/4)(x-5/2)'],ua9:[null,null,null,'-7/25x^2+7','-7/25(x-5)^2+7','-7/25x^2','-7/25(x-6)^2+7'],
 u72a:['2x^2-3x+3','x^2+x-2',null,'0,5x^2+0,5x+1'],ua9w:['-0,025x^2+0,275x+1,05',null,'-0,4x^2+4,6x-9',null]};
const IVA={ua9:[']0,42;3,58[','[1,69;6,31]']};
(async()=>{const b=await chromium.launch();const W=+process.argv[3]||1300;const ctx=await b.newContext({viewport:{width:W,height:900}});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('CONSOLE',m.type(),m.text().slice(0,200))});
await p.goto(URL);await p.waitForTimeout(700);
const res=await p.evaluate(async([ANS,IVA])=>{const out=[];const de2=v=>String(Math.round(v*1e6)/1e6).replace('.',',');
 const fill=(el,id,j,q,wrong,t)=>{const I=i=>el.querySelector('#in-'+id+'-'+j+'-'+i);
  if(q.t==='mc'){const c=wrong?[0,1,2,3].filter(i=>i!==q.a)[t]:q.a;el.querySelectorAll('.opt')[c].click();if(el.closest('.quiz.test'))el.querySelector('[data-check]').click();return;}
  if(q.t==='term'){const a=wrong?'x^2+'+(t+17):(VV>1&&q.ans?q.ans:(ANS[id]&&ANS[id][+j]));if(!a){out.push('KEIN TESTWERT '+id+'.'+j);return 'skip';}I(0).value=a;if(q.sv){I(1).value=wrong&&t?'17':de2(q.sv[0]);I(2).value=de2(q.sv[1]);}}
  else if(q.t==='sol'){I(0).value=wrong?(t?'17':'19; 23'):(q.A.length?q.A.map(de2).join('; '):'keine');}
  else if(q.t==='pts'){I(0).value=wrong?'(17|3)':(q.A.length?q.A.map(a=>'('+de2(a[0])+'|'+de2(a[1])+')').join('; '):'keine');}
  else if(q.t==='iv'){if(q.sk)el._sk=wrong?{o:q.sk.o==='up'?'down':'up',z:[5.5]}:{o:q.sk.o,z:q.sk.z.slice()};I(0).value=q.ug?(wrong?(t?q.ug+'>17':q.ug+'<-17'):q.uans):wrong?(t?'[17;19]':']20;30['):((VV===1&&IVA[id]&&IVA[id][+j])||q.L.replace(/\./g,','));}/* q.ug: Antwort als Ungleichung (Abschnitt 7.2) */
  else if(q.t==='match'){q.a.forEach((a,i)=>{I(i).value=wrong?(a==='A'?'B':'A'):a;});}
  else if(q.t==='sketch'){el._sk={o:wrong?(q.o==='up'?'down':'up'):q.o,z:wrong?[5.5]:q.z.slice()};}
  else if(q.t==='mat'){let n=0;q.rows.forEach(r=>r.c.forEach((c,ci)=>{if(c===null){I(n++).value=wrong?'99':String(r.a[ci]).replace('.',',');}}));}
  else if(q.t==='par'){q.f.forEach((f,i)=>{I(i).value=wrong?(q.v||'t')+'+'+(17+t):f.a;});}
  else{q.f.forEach((f,i)=>{I(i).value=wrong?String(f.a+7+t):de2(f.a);});}
  el.querySelector('[data-check]').click();};
 const pages=SECS.map((s,i)=>i).filter(i=>i>0&&!SECS[i].fin);let VV=1;
 for(VV=1;VV<=5;VV++){S.ver={};for(const id of Object.keys(QZ))QZ[id].qs.forEach((q,j)=>{const g=gKey(id+'.'+j);if(hasVer(g))S.ver[g]=VV;});
 for(const [id,Z] of Object.entries(QZ))Z.qs.forEach((q,j)=>delete S.q[id+'.'+j]);
 const seen=new Set();
 for(const pg of pages){show(pg);for(const el of document.querySelectorAll('.q')){const k=el.dataset.k,[id,j]=k.split('.'),q=Q(k);seen.add(id);
   if(fill(el,id,j,q,false,0)==='skip')continue;if(!(S.q[k]&&S.q[k].ok))out.push('NICHT RICHTIG (V'+VV+'): '+k+' '+(el.querySelector('.fb')||{}).textContent.slice(0,120));
   else if(q.e){const fb0=el.querySelector('.fb'),sb0=el.querySelector('[data-sol]');if(/Lösung:/.test(fb0.textContent))out.push('Lösung nach richtig ohne Knopf sichtbar: '+k);if(!sb0||sb0.hidden)out.push('kein Lösungsknopf nach richtig: '+k);else{sb0.click();if(!/Lösung:/.test(el.querySelector('.fb').textContent))out.push('Lösung nach Knopf fehlt: '+k);}}}}
 if(VV===1)Object.keys(QZ).forEach(id=>{if(!seen.has(id))out.push('NICHT AUF SEITE: '+id);});
 for(const [id,Z] of Object.entries(QZ))Z.qs.forEach((q,j)=>delete S.q[id+'.'+j]);
 for(const pg of pages){show(pg);for(const el of document.querySelectorAll('.q')){const k=el.dataset.k,[id,j]=k.split('.'),q=Q(k);
   for(let t=0;t<2;t++)fill(el,id,j,q,true,t);
   const st=S.q[k];if(!st||st.t<2||st.ok)out.push('FALSCH-TEST (V'+VV+'): '+k+' '+JSON.stringify(st));const sb=el.querySelector('[data-sol]');if(!el.closest('.quiz.test')){if(!sb||sb.hidden)out.push('kein Lösungsknopf '+k);else sb.click();}
   const fb=el.querySelector('.fb');if(!/Lösung/.test(fb.textContent))out.push('keine Lösung angezeigt '+k);
   if(/undefined|NaN|\[object|katex-error/.test(fb.innerHTML))out.push('FB-FEHLER (V'+VV+') '+k);}
   if(document.querySelector('#main .katex-error'))out.push('KATEX-FEHLER Seite '+pg+': '+[...document.querySelectorAll('#main .katex-error')].map(e=>e.title||e.textContent).slice(0,3).join(' | '));}
 for(const [id,Z] of Object.entries(QZ))Z.qs.forEach((q,j)=>delete S.q[id+'.'+j]);
 /* Tipps: Tipp 1 jederzeit, Tipp 2 danach, dann „Lösung anzeigen“ */
 for(const pg of pages){show(pg);for(const el of document.querySelectorAll('.q')){const k=el.dataset.k;if(!META[k]||!META[k].t1)continue;const t1=el.querySelector('.lp-t1'),t2=el.querySelector('.lp-t2');
   if(!t1){out.push('KEIN TIPP '+k);continue;}t1.click();if(!t2||t2.hidden){out.push('TIPP 2 FEHLT '+k);continue;}t2.click();const z=el.querySelector('.lp-tipz[data-t="2"]');if(!z||z.hidden||/katex-error|undefined|NaN/.test(z.innerHTML)||z.textContent.length<8)out.push('TIPP 2 LEER/FEHLER (V'+VV+') '+k);
   const sb=el.querySelector('[data-sol]');if(!sb||sb.hidden)out.push('kein Lösungsknopf nach Tipp 2 '+k);else{sb.click();if(!/Lösung/.test(el.querySelector('.fb').textContent))out.push('Lösung nach Tipp 2 fehlt '+k);}}}
 for(const [id,Z] of Object.entries(QZ))Z.qs.forEach((q,j)=>delete S.q[id+'.'+j]);}
 S.ver={};save();try{localStorage.removeItem('lp-abzeichen:'+KEY);}catch(e){}
 return out;},[ANS,IVA]);
console.log(res.join('\n')||'alle Lösungen ok');
await b.close();})();
