/* Mathematische Probe für „Kurvendiskussion trigonometrischer Funktionen“ (ohne Browser):
   node _quellen/kurse/kurvendiskussion-trigonometrie/tests/probe.js [quelltext.src.html]
   Prüft alle Aufgaben in allen Versionen: Ableitungsterme gegen die numerische Ableitung der Angabe, typische Fehler ≠ Lösung,
   gültige Auswahl- und Lösungsmengen, fünf Versionen, Tipp 1 und Tipp 2, Sterne und Fehlersuche-Aufgaben. Erwartet „Fehler 0“. */
global.katex={renderToString:t=>t};
const fs=require('fs');
const src=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'..','kurvendiskussion-trigonometrie.src.html'),'utf8');
let code=src.slice(src.indexOf('const P=Math.PI'),src.indexOf('/* ---------- Oberfläche ---------- */'));
code+=`\n;module.exports={QZ,VER,META,ev,M};`;
const tmp=require('path').join(require('os').tmpdir(),'kdt_probe.js');fs.writeFileSync(tmp,code);
const {QZ,VER,META,ev}=require(tmp);
let n=0,bad=0;
const chkQ=(k,q)=>{n++;const err=m=>{bad++;console.log('FEHLER',k,m);};
 if(q.t==='mc'){if(!(q.a>=0&&q.a<q.o.length))err('a ungültig');const labs=q.o.map(o=>o[0]);if(new Set(labs).size!==labs.length)err('doppelte Optionen '+labs.join(' | '));if(q.o[q.a][1])err('richtige Option hat Fehlertext');}
 else if(q.t==='set'){if(!q.A||!q.A.length||q.A.some(x=>!isFinite(x)))err('A leer/ungültig '+q.A);}
 else if(q.t==='num'||q.t==='zerl'){(q.f||[]).forEach((f,i)=>{if(f.fn){const ts=f.ts||[.37,1.9,-2.3];ts.forEach(t=>{const v=f.fn(t);if(!isFinite(v))err('fn nicht endlich bei '+t+' Feld '+i);});if(f.F){ts.forEach(t=>{const d=(f.F(t+1e-6)-f.F(t-1e-6))/2e-6;if(Math.abs(d-f.fn(t))>1e-4*(1+Math.abs(d)))err('Ableitung falsch bei '+t+': '+d+' vs '+f.fn(t));});}(f.h||[]).forEach(h=>{if(typeof h[0]==='function'&&ts.every(t=>Math.abs(h[0](t)-f.fn(t))<1e-6))err('Hinweis gleich richtiger Antwort: '+h[1]);});}
   else if(f.set){if(!f.A||!f.A.length)err('set-Feld leer');}else if(q.t==='num'&&!f.fn&&!isFinite(f.a))err('a ungültig Feld '+i+' '+f.a);});}
 if(!q.e)err('keine Lösung e');};
for(const id in QZ){QZ[id].qs.forEach((q,j)=>{const k=id+'.'+j;chkQ(k,q);(VER[k]||[]).forEach((v,i)=>chkQ(k+' V'+(i+2),Object.assign({},q,v)));
  if(/^u/.test(id)){const g=j;const m=META[k];if(!m||!m.t1)console.log('kein Tipp 1:',k);}
  if(/^(u|k)/.test(id)&&!(VER[k]&&VER[k].length===4))console.log('nicht 5 Versionen:',k,(VER[k]||[]).length+1);
  if(/^u/.test(id)){[q,...(VER[k]||[])].forEach((v,i)=>{if(!v.t2)console.log('kein Tipp 2:',k,'V'+(i+1));});}});}
console.log('geprüft',n,'Fehler',bad);
const st={};for(const k in META){if(META[k].st)st[META[k].st]=(st[META[k].st]||0)+1;}console.log('Sterne',st,'Fehlersuche',Object.values(META).filter(m=>m.fs).length);
console.log(Object.keys(QZ).map(id=>id+':'+QZ[id].qs.length).join(' '));
