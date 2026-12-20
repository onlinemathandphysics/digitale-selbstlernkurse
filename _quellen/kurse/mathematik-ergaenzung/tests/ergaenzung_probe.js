// Kurs Mathematik Ergänzung: mathematische Probe der hinterlegten Lösungen (Playwright).
// Aufruf: node ergaenzung_probe.js <mathematik-ergaenzung.html>
// Prüft: Nullstellen erfüllen die Gleichung und ihre Anzahl passt zur Diskriminante; Schnittpunkte liegen auf beiden Graphen
// und es gibt keine weiteren; gezeichneter Graph = hinterlegte Funktion; bei Versionen auch Scheitelpunkt, Umformung und Punkte; Aufgaben mit eigener Probe (chk). Läuft über alle fünf Versionen.
// Erwartete Ausgabe: Anzahl geprüfter Aufgaben und „ok“.
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/npm-tools/node_modules/playwright');}const {chromium,devices}=pw;
const DATEI=process.argv[2];if(!DATEI){console.log('Aufruf: node '+require('path').basename(__filename)+' <mathematik-ergaenzung.html>'+(typeof EXTRA!=='undefined'?EXTRA:''));process.exit(1);}
const URL='file://'+require('path').resolve(DATEI);
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto(URL);await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const out=[];let n=0;for(let VV=1;VV<=5;VV++){S.ver={};for(const id of Object.keys(QZ))QZ[id].qs.forEach((q,j)=>{const g=gKey(id+'.'+j);if(hasVer(g))S.ver[g]=VV;});
 for(const [id,Z] of Object.entries(QZ))Z.qs.forEach((x,j)=>{const k=id+'.'+j;if(VV>1&&!hasVer(k))return;const q=Q(k);
 if(q.sp){n++;const [a,b,c]=q.sp,xs=-b/(2*a);if(Math.abs(q.f[0].a-xs)>1e-9||Math.abs(q.f[1].a-(a*xs*xs+b*xs+c))>1e-9)out.push('sp '+k+' V'+VV);}
 if(q.pf&&q.fn){n++;[-2,-1,0,1,2,3].forEach(x=>{if(Math.abs(q.pf(x)-q.fn(x))>1e-9)out.push('Form≠fn '+k+' V'+VV);});if(q.sv&&Math.abs(q.fn(q.sv[0])-q.sv[1])>1e-9)out.push('sv '+k+' V'+VV);}
 if(q.pts&&q.fn){n++;q.pts.forEach(([x,y])=>{if(Math.abs(q.fn(x)-y)>1e-9)out.push('Punkt '+k+' V'+VV);});}
 if(q.t==='sol'&&q.p){n++;const [a,b,c]=q.p;q.A.forEach(x=>{if(Math.abs(a*x*x+b*x+c)>1e-2)out.push('sol '+k+' '+x);});const D=b*b-4*a*c;if((D>1e-9?2:Math.abs(D)<1e-9?1:0)!==q.A.length)out.push('sol count '+k);}
 if(q.t==='pts'){n++;q.A.forEach(([x,y])=>{if(Math.abs(q.f1(x)-y)>1e-6||Math.abs(q.f2(x)-y)>1e-6)out.push('pts '+k);});[-7.3,-3.1,-.7,.4,2.9,5.5].forEach(()=>{});
   // keine weiteren Schnittpunkte: Vorzeichenwechsel von f1-f2 zählen
   let cnt=0,prev=null;for(let x=-20;x<=20;x+=.001){const d=q.f1(x)-q.f2(x);if(Math.abs(d)<1e-9)continue;/* Rundungsrauschen an Berührpunkten ignorieren */if(prev!==null&&Math.sign(d)!==Math.sign(prev)&&d!==0)cnt++;prev=d;}
   if(cnt>q.A.length)out.push('pts weitere '+k+' '+cnt);}
 if(q.t==='term'&&q.g&&q.fn){n++;const f=q.g.fns[0].f;[-2,-1,0,1,2,3].forEach(x=>{if(Math.abs(f(x)-q.fn(x))>1e-9)out.push('graph≠fn '+k);});}
 if(q.chk){n++;if(!q.chk())out.push('chk '+k+' V'+VV);}/* eigene Probe der Vorlage (Abschnitt 7: Punktprobe, Scheitel, gemeinsame Punkte) */
 if(q.t==='sketch'){n++;}
 if(q.t==='match'){n++;}
});}S.ver={};return [n,out];});
console.log(r[0],r[1].join('\n')||'ok');await b.close();})();
