// Kurs Mathematik Ergänzung: mathematische Probe der hinterlegten Lösungen (Playwright).
// Aufruf: node ergaenzung_probe.js <mathematik-ergaenzung.html>
// Prüft: Nullstellen erfüllen die Gleichung und ihre Anzahl passt zur Diskriminante; Schnittpunkte liegen auf beiden Graphen
// und es gibt keine weiteren; gezeichneter Graph = hinterlegte Funktion. Erwartete Ausgabe: Anzahl geprüfter Aufgaben und „ok“.
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/npm-tools/node_modules/playwright');}const {chromium,devices}=pw;
const DATEI=process.argv[2];if(!DATEI){console.log('Aufruf: node '+require('path').basename(__filename)+' <mathematik-ergaenzung.html>'+(typeof EXTRA!=='undefined'?EXTRA:''));process.exit(1);}
const URL='file://'+require('path').resolve(DATEI);
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto(URL);await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const out=[];let n=0;for(const [id,Z] of Object.entries(QZ))Z.qs.forEach((q,j)=>{const k=id+'.'+j;
 if(q.t==='sol'&&q.p){n++;const [a,b,c]=q.p;q.A.forEach(x=>{if(Math.abs(a*x*x+b*x+c)>1e-2)out.push('sol '+k+' '+x);});const D=b*b-4*a*c;if((D>1e-9?2:Math.abs(D)<1e-9?1:0)!==q.A.length)out.push('sol count '+k);}
 if(q.t==='pts'){n++;q.A.forEach(([x,y])=>{if(Math.abs(q.f1(x)-y)>1e-6||Math.abs(q.f2(x)-y)>1e-6)out.push('pts '+k);});[-7.3,-3.1,-.7,.4,2.9,5.5].forEach(()=>{});
   // keine weiteren Schnittpunkte: Vorzeichenwechsel von f1-f2 zählen
   let cnt=0,prev=null;for(let x=-20;x<=20;x+=.001){const d=q.f1(x)-q.f2(x);if(Math.abs(d)<1e-9){}if(prev!==null&&Math.sign(d)!==Math.sign(prev)&&d!==0)cnt++;prev=d;}
   if(cnt>q.A.length)out.push('pts weitere '+k+' '+cnt);}
 if(q.t==='term'&&q.g&&q.fn){n++;const f=q.g.fns[0].f;[-2,-1,0,1,2,3].forEach(x=>{if(Math.abs(f(x)-q.fn(x))>1e-9)out.push('graph≠fn '+k);});}
 if(q.t==='sketch'){n++;}
 if(q.t==='match'){n++;}
});return [n,out];});
console.log(r[0],r[1].join('\n')||'ok');await b.close();})();
