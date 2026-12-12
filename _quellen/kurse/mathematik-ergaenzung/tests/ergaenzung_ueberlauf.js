// Kurs Mathematik Ergänzung: waagrechtes Scrollen und Seitenleiste (Playwright).
// Aufruf: node ergaenzung_ueberlauf.js <mathematik-ergaenzung.html>
// Alle Abschnitte, alle Kästen aufgeklappt, Designs Clean, Heft, Classic, Breite 1300 und 390 px: Seite darf nicht breiter als das Fenster sein.
// Dazu: Abschnittstitel in der Leiste (Klasse „einzeilig“) dürfen nicht abgeschnitten sein. Erwartet: nur „ok“-Zeilen.
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/npm-tools/node_modules/playwright');}const {chromium,devices}=pw;
const DATEI=process.argv[2];if(!DATEI){console.log('Aufruf: node '+require('path').basename(__filename)+' <mathematik-ergaenzung.html>'+(typeof EXTRA!=='undefined'?EXTRA:''));process.exit(1);}
const URL='file://'+require('path').resolve(DATEI);
(async()=>{const b=await chromium.launch();const out=[];for(const W of [1300,390])for(const d of ['clean','heft','classic']){const p=await b.newPage({viewport:{width:W,height:900}});p.on('pageerror',e=>out.push('ERR '+e.message));await p.goto(URL);await p.waitForTimeout(400);
const r=await p.evaluate(async d=>{setDesign(d);const o=[];for(let i=0;i<SECS.length;i++){show(i);document.querySelectorAll('details').forEach(x=>x.open=true);await new Promise(r=>setTimeout(r,60));if(document.documentElement.scrollWidth>innerWidth+1)o.push(i+' '+SECS[i].n+' '+document.documentElement.scrollWidth);}return o;},d);out.push(W+' '+d+': '+(r.join(', ')||'ok'));
 if(W===1300){const nv=await p.evaluate(()=>{show(1);return [...document.querySelectorAll('#nav button .nt')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent);});out.push('Leiste '+d+': '+(nv.length?'abgeschnitten: '+nv.join(' | '):'ok'));}await p.close();}console.log(out.join('\n'));await b.close();})();
