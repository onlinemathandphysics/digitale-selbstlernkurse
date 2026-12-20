// Kurs Mathematik Ergänzung: Bildschirmtastatur passt zu den Lösungen (Playwright).
// Aufruf: node ergaenzung_tastatur.js <mathematik-ergaenzung.html>   (liest ANS aus ergaenzung_loesungen.js im selben Ordner)
// Prüft je Eingabefeld, dass jedes Zeichen der richtigen Antwort auf der eingeblendeten Tastatur vorkommt (z. B. „x“ bei Termen), über alle fünf Versionen.
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/npm-tools/node_modules/playwright');}const {chromium,devices}=pw;
const DATEI=process.argv[2];if(!DATEI){console.log('Aufruf: node '+require('path').basename(__filename)+' <mathematik-ergaenzung.html>');process.exit(1);}
const URL='file://'+require('path').resolve(DATEI);
const ANS=require('fs').readFileSync(require('path').join(__dirname,'ergaenzung_loesungen.js'),'utf8').match(/const ANS=(\{[\s\S]*?\});\nconst IVA/)[1];
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto(URL);await p.waitForTimeout(500);
const r=await p.evaluate(ansSrc=>{const ANS=eval('('+ansSrc+')');const out=[];const de2=v=>String(Math.round(v*1e6)/1e6).replace('.',',');
 for(let VV=1;VV<=5;VV++){S.ver={};for(const id of Object.keys(QZ))QZ[id].qs.forEach((q,j)=>{const g=gKey(id+'.'+j);if(hasVer(g))S.ver[g]=VV;});
 for(let pg=0;pg<SECS.length;pg++){show(pg);document.querySelectorAll('.q').forEach(el=>{const kb=el.querySelector('.kbd');if(!kb)return;const [id,j]=el.dataset.k.split('.'),q=Q(el.dataset.k);if(VV>1&&!hasVer(el.dataset.k))return;
  const keys=[...kb.querySelectorAll('[data-kk]')].map(b=>b.dataset.kk);let chars=new Set();keys.forEach(k=>{if(k==='^2')chars.add('²');else if(k==='−')chars.add('-');else if(k==='keine')'keine'.split('').forEach(c=>chars.add(c));else [...k].forEach(c=>chars.add(c));});/* Mehrzeichentasten wie „ℝ\{ }“ liefern alle ihre Zeichen */
  let need=[];
  if(q.t==='term'){if(VV>1&&q.ans)need.push(q.ans.replace(/\^2/g,'²'));else if(ANS[id]&&ANS[id][+j])need.push(ANS[id][+j].replace(/\^2/g,'²'));else need.push('(fehlt)');if(q.sv)need.push(de2(q.sv[0]),de2(q.sv[1]));}
  else if(q.t==='sol')need.push(q.A.length?q.A.map(v=>frac(v,'-')).join('; '):'keine');
  else if(q.t==='pts')need.push(q.A.length?q.A.map(a=>'('+de2(a[0])+'|'+de2(a[1])+')').join('; '):'keine');
  else if(q.t==='iv')need.push(q.ug?q.uans:q.L);
  else if(q.t==='mat')q.rows.forEach(r=>r.c.forEach((c,ci)=>{if(c===null)need.push(String(r.a[ci]).replace('.',','));}));
  else if(q.f)q.f.forEach(f=>need.push(typeof f.a==='number'?de2(f.a):String(f.a)));
  const s=need.join(' ').replace(/<[^>]+>/g,'').replace(/−/g,'-').replace(/\u0002/g,'/').replace(/[\u0000-\u001f]/g,'')/* Bruchmarken aus frac(): Zähler \u0001…\u0002 Nenner \u0003, eingegeben als a/b */.replace(/\s/g,'').replace(/\./g,',');/* Leerzeichen egal; intern gespeicherte Dezimalpunkte gibt man als Komma ein */const miss=[...new Set([...s].filter(c=>!chars.has(c)))];
  if(miss.length)out.push(el.dataset.k+' V'+VV+' ['+q.t+'] fehlt: '+miss.map(c=>c.trim()?c:'U+'+c.codePointAt(0).toString(16)).join(' ')+'  ⟵ '+s.slice(0,60)+'  | Tasten: '+keys.join(''));});}
 }S.ver={};return out;},ANS);
console.log(r.join('\n')||'alles eingebbar');await b.close();})();
