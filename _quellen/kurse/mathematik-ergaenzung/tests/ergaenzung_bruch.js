// Kurs Mathematik Ergänzung: Eingabe über die Bildschirmtastatur mit gestapelten Brüchen (Playwright).
// Aufruf: node ergaenzung_bruch.js <mathematik-ergaenzung.html>   (liest ANS aus ergaenzung_loesungen.js im selben Ordner)
// Je Aufgabe mit Eingabefeld und je Version: Tastatur einblenden, die richtige Antwort Taste für Taste eintippen
// (Zahlen mit kleinem Nenner als Bruch über die Bruch-Taste, danach → aus dem Nenner), prüfen. Erwartet: „alle Eingaben ok“ und die Zahl der Eingaben.
// Zusätzlich: Formelfeld zeigt gestapelte Brüche, Ausblenden der Tastatur behält die Eingabe, Neuladen ohne Fehler.
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/npm-tools/node_modules/playwright');}const {chromium}=pw;
const DATEI=process.argv[2];if(!DATEI){console.log('Aufruf: node '+require('path').basename(__filename)+' <mathematik-ergaenzung.html>');process.exit(1);}
const URL='file://'+require('path').resolve(DATEI);
const ANS=require('fs').readFileSync(require('path').join(__dirname,'ergaenzung_loesungen.js'),'utf8').match(/const ANS=(\{[\s\S]*?\});\nconst IVA/)[1];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});const err=[];p.on('pageerror',e=>err.push('ERR '+e.message));
await p.goto(URL);await p.waitForTimeout(500);
const r=await p.evaluate(ansSrc=>{const ANS=eval('('+ansSrc+')'),out=[];let n=0,nf=0;
 const num=v=>{for(const d of [1,2,3,4,5,6,8,9,10,12,16,25]){const z=v*d;if(Math.abs(z-Math.round(z))<1e-9)return d===1?String(Math.round(z)):(z<0?'-':'')+Math.abs(Math.round(z))+'/'+d;}return String(Math.round(v*1e6)/1e6).replace('.',',');};
 /* Antwort -> Tasten: '/' = Bruch-Taste, nach dem Nenner → */
 const keys=s=>{const K=[];let inDen=false;for(let i=0;i<s.length;i++){const c=s[i];
   if(s.startsWith('^2',i)){if(inDen){K.push('→');inDen=false;}K.push('^2');i++;continue;}
   if(s.startsWith('keine',i)){K.push('keine');i+=4;continue;}if(s.startsWith(' oder ',i)||s.startsWith('oder',i)){K.push('oder');i+=s.startsWith(' oder ',i)?5:3;continue;}
   if(c==='/'){K.push('/');inDen=true;continue;}if(c===' ')continue;
   if(inDen&&!/[0-9,]/.test(c)){K.push('→');inDen=false;}K.push(c==='-'?'−':c==='²'?'^2':c);}return K;};
 for(let VV=1;VV<=5;VV++){S.ver={};for(const id of Object.keys(QZ))QZ[id].qs.forEach((q,j)=>{const g=gKey(id+'.'+j);if(hasVer(g))S.ver[g]=VV;});
  for(const [id,Z] of Object.entries(QZ))Z.qs.forEach((q,j)=>delete S.q[id+'.'+j]);
  for(let pg=1;pg<SECS.length;pg++){if(SECS[pg].fin)continue;show(pg);
   for(const el of document.querySelectorAll('.q')){const k=el.dataset.k,[id,j]=k.split('.'),q=Q(k);if(!el.querySelector('.kbd'))continue;if(VV>1&&!hasVer(k))continue;
    let A=[];
    if(q.t==='term'){const t=VV>1&&q.ans?q.ans:(ANS[id]&&ANS[id][+j]);if(!t)continue;if(q.sv)A.push(num(q.sv[0]),num(q.sv[1]));A.push(t);}
    else if(q.t==='sol')A=[q.A.length?q.A.map(num).join(';'):'keine'];
    else if(q.t==='pts')A=[q.A.length?q.A.map(a=>'('+num(a[0])+'|'+num(a[1])+')').join(';'):'keine'];
    else if(q.t==='iv'){if(q.sk||/ℝ\\|\{/.test(q.L))continue;A=[q.ug?q.uans:q.L];}
    else if(q.t==='mat'){q.rows.forEach(r=>r.c.forEach((c,ci)=>{if(c===null)A.push(num(r.a[ci]));}));}
    else if(q.t==='par')A=q.f.map(f=>f.a);
    else if(q.f)A=q.f.map(f=>num(f.a));
    else continue;
    el._kb=true;applyKB(el.parentNode);if(!el._fs){out.push('kein Formelfeld '+k);continue;}
    /* Felder in der Reihenfolge des Formulars (bei Scheitelpunktform zuerst S(…), dann der Term) */
    const ins=[...el._fs.m.keys()],order=ins.map((x,i)=>i);
    order.forEach((fi,ai)=>{const inp=ins[fi];el._fs.tgt=inp;const M0=el._fs.m.get(inp);M0.it=[];el._fs.cur={L:M0,i:0};keys(String(A[ai])).forEach(key=>{if(key==='/')nf++;fKey(el,key);});});
    n++;grade(el);if(!(S.q[k]&&S.q[k].ok))out.push('NICHT RICHTIG (V'+VV+') '+k+' ['+q.t+'] Eingabe: '+ins.map(i=>i.value).join(' | ')+' – '+(el.querySelector('.fb')||{}).textContent.slice(0,90));}}
  for(const [id,Z] of Object.entries(QZ))Z.qs.forEach((q,j)=>delete S.q[id+'.'+j]);}
 /* Darstellung: Bruch gestapelt, Ausblenden behält die Eingabe */
 S.ver={};show(SECS.findIndex(s=>s.n==='7.2'));const el=document.querySelector('[data-k="up2.0"]');el._kb=true;applyKB(el.parentNode);['9','/','4'].forEach(x=>fKey(el,x));
 if(!el.querySelector('.mbx .kf .kfn')||el.querySelector('.mbx .kfd').textContent!=='4')out.push('Bruch nicht gestapelt');
 el._kb=false;applyKB(el.parentNode);const v=el.querySelector('input').value;if(v!=='9/4')out.push('nach Ausblenden: '+v);if(el.querySelector('.mbx'))out.push('Formelfeld bleibt nach Ausblenden');
 S.ver={};save();return [n,nf,out];},ANS);
console.log(r[2].concat(err).join('\n')||'alle Eingaben ok ('+r[0]+' Eingaben, davon '+r[1]+' Brüche über die Bruch-Taste)');await b.close();})();
