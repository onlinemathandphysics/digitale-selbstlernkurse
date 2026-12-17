/* Regeltest für den Baustein „Sterne, Tipps, Abzeichen“ (abzeichen.js). Lädt den Baustein in eine leere Seite und spielt die Zählregeln
   aus Leitfaden_Didaktik_Gestaltung.md, 11.4 durch. Aufruf im Wurzelordner des Repositorys:
     node _quellen/seitenleiste/tests/abzeichen_regeln.js
   Erwartet: nur „ok“-Zeilen, am Ende „alle Regeln ok“. Nach jeder Änderung an abzeichen.js laufen lassen. */
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/npm-tools/node_modules/playwright');}
const path=require('path'),fs=require('fs');
(async()=>{const b=await pw.chromium.launch();const p=await b.newPage();const fehler=[];p.on('pageerror',e=>fehler.push(e.message));
await p.setContent('<!DOCTYPE html><html lang="de"><body></body></html>');
await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,'..','abzeichen.js'),'utf8')});
await p.evaluate(()=>LP.kurs({schluessel:'regeltest',kursAbzeichen:[{name:'K1',bedingung:'',gruppe:'spf'},{name:'K2',bedingung:'',gruppe:'g2'},{name:'K3',bedingung:'',gruppe:'g3'}]}));
const r=await p.evaluate(()=>{const out=[],A=()=>Object.keys(LP._S().abz).sort().join(','),ok=(n,c)=>out.push((c?'ok   ':'FEHLER ')+n);
 const neu=()=>{LP.zuruecksetzen();LP._leer();};const reg=(id,o={})=>LP.uebung(Object.assign({id,abschnitt:9,sterne:1,stufe:'basis',versionen:true},o));
 const zeig=(id,v=1)=>LP.melden('anzeige',{id,version:v}),rv=(id,r)=>LP.melden('versuch',{id,richtig:r});
 neu();for(let i=0;i<2;i++){reg('s'+i);zeig('s'+i);rv('s'+i,true);}reg('t');zeig('t');LP.melden('tipp',{id:'t',nr:1});rv('t',true);ok('2 auf Anhieb + 1 mit Tipp: noch keine Dreierserie',!A().includes('serie'));
 reg('s2');zeig('s2');rv('s2',true);ok('Tipp unterbricht nicht: Dreierserie nach 3. auf Anhieb',A().includes('serie'));
 neu();for(let i=0;i<2;i++){reg('w'+i);zeig('w'+i);rv('w'+i,true);}reg('wf');zeig('wf');rv('wf',false);rv('wf',true);reg('w3');zeig('w3');rv('w3',true);ok('falscher Versuch unterbricht die Serie',!A().includes('serie'));
 neu();for(let i=0;i<2;i++){reg('x'+i);zeig('x'+i);rv('x'+i,true);}reg('xl');zeig('xl');LP.melden('loesung',{id:'xl'});reg('x3');zeig('x3');rv('x3',true);ok('Lösung anzeigen unterbricht die Serie',!A().includes('serie'));
 neu();reg('l');zeig('l');LP.melden('loesung',{id:'l'});reg('m');zeig('m');rv('m',true);LP.melden('zurueck',{id:'l',version:2});rv('l',true);ok('Zweiter Anlauf nach Lösung + neue Version',A().includes('anlauf'));
 neu();reg('q');zeig('q');rv('q',true);for(let v=2;v<=5;v++){LP.melden('zurueck',{id:'q',version:v});}LP.melden('zurueck',{id:'q',version:1});rv('q',true);ok('wieder Version 1 zählt nicht als auf Anhieb',LP._S().serie===1);
 neu();reg('o',{versionen:false});zeig('o');rv('o',false);LP.melden('zurueck',{id:'o',version:1});rv('o',true);ok('ohne Versionen: nach Zurücksetzen nicht auf Anhieb',LP._S().serie===0);
 neu();reg('d');zeig('d');LP.melden('tipp',{id:'d',nr:1});LP.melden('tipp',{id:'d',nr:2});rv('d',false);rv('d',true);ok('Drangeblieben',A().includes('dran'));
 neu();reg('d2');zeig('d2');LP.melden('tipp',{id:'d2',nr:2});LP.melden('loesung',{id:'d2'});rv('d2',true);ok('Drangeblieben nicht nach Lösung anzeigen',!A().includes('dran'));
 neu();reg('g',{sterne:3});zeig('g');rv('g',true);ok('Gipfelstürmer',A().includes('sterne3'));
 neu();LP.melden('kurztest',{id:'k',prozent:80,bestanden:true});ok('80 %: kein Volltreffer',A()==='');LP.melden('kurztest',{id:'k',prozent:100,bestanden:true});ok('100 % im zweiten Versuch: Volltreffer, kein Comeback',A()==='volltreffer');
 neu();LP.melden('kurztest',{id:'k0',prozent:100,bestanden:true});ok('100 % im ersten Versuch: Volltreffer',A()==='volltreffer');
 neu();LP.melden('kurztest',{id:'k2',prozent:60,bestanden:false});LP.melden('kurztest',{id:'k2',prozent:90,bestanden:true});ok('Comeback',A()==='comeback');
 neu();reg('v1',{stufe:'vertiefung',abschnitt:7});reg('v2',{stufe:'vertiefung',abschnitt:7});zeig('v1');LP.melden('tipp',{id:'v1',nr:1});rv('v1',true);ok('Tiefgang erst wenn alle',!A().includes('tiefgang'));zeig('v2');rv('v2',false);rv('v2',true);ok('Tiefgang',A().includes('tiefgang'));
 neu();for(let i=1;i<=4;i++)reg('f'+i,{fehlersuche:true});zeig('f1');LP.melden('loesung',{id:'f1'});rv('f1',true);zeig('f2');rv('f2',true);zeig('f3');LP.melden('tipp',{id:'f3',nr:1});rv('f3',true);ok('Fehlersucher: abgetippte Lösung zählt nicht (erst zwei gelöst)',!A().includes('fehlersucher'));
 LP.melden('zurueck',{id:'f1',version:2});rv('f1',true);ok('Fehlersucher: drei von vier gelöst, auch mit Tipp',A().includes('fehlersucher'));
 neu();reg('a1');reg('a2',{stufe:'vertiefung'});LP.kurztest({id:'ta'});zeig('a1');rv('a1',true);zeig('a2');LP.melden('tipp',{id:'a2',nr:1});rv('a2',true);ok('Alles geschafft erst mit bestandenem Kurztest',!A().includes('alles'));
 LP.melden('kurztest',{id:'ta',prozent:60,bestanden:false});ok('Kurztest nicht bestanden: noch nicht',!A().includes('alles'));LP.melden('kurztest',{id:'ta',prozent:80,bestanden:true});ok('Alles geschafft',A().includes('alles'));
 neu();reg('p1',{gruppe:'spf'});reg('p2',{gruppe:'spf'});zeig('p1');rv('p1',true);zeig('p2');LP.melden('tipp',{id:'p2',nr:1});rv('p2',true);ok('kursbezogen: nicht mit Tipp',!A().includes('kurs1'));
 LP.melden('zurueck',{id:'p2',version:2});rv('p2',true);ok('kursbezogen ohne Angabe: Gruppe vollständig auf Anhieb',A().includes('kurs1'));
 /* Angabe zaehlt: 'geloest' (auch mit Tipp) bzw. 'anhieb' */
 neu();LP.kurs({schluessel:'regeltest',kursAbzeichen:[{name:'K1',gruppe:'ga',zaehlt:'geloest'},{name:'K2',gruppe:'gb',zaehlt:'anhieb'}]});
 reg('ga1',{gruppe:'ga'});reg('ga2',{gruppe:'ga'});reg('gb1',{gruppe:'gb'});zeig('ga1');LP.melden('tipp',{id:'ga1',nr:2});rv('ga1',false);rv('ga1',true);ok('zaehlt geloest: noch nicht alle',!A().includes('kurs1'));
 zeig('ga2');LP.melden('loesung',{id:'ga2'});rv('ga2',true);ok('zaehlt geloest: abgetippte Lösung zählt nicht',!A().includes('kurs1'));LP.melden('zurueck',{id:'ga2',version:2});rv('ga2',false);rv('ga2',true);ok('zaehlt geloest: Gruppe gelöst, auch mit Tipp und Fehlversuch',A().includes('kurs1'));
 zeig('gb1');LP.melden('tipp',{id:'gb1',nr:1});rv('gb1',true);ok('zaehlt anhieb: nicht mit Tipp',!A().includes('kurs2'));LP.melden('zurueck',{id:'gb1',version:2});rv('gb1',true);ok('zaehlt anhieb: auf Anhieb',A().includes('kurs2'));
 /* eigene Bedingungen des Kurses (pruefe): K2 = Gruppe gelöst, auch mit Tipp; K3 = jeder Kurztest einmal 100 % */
 const C2=[{name:'K1',gruppe:'spf'},{name:'K2',pruefe:L=>{const g=L.uebungen.filter(x=>x.abschnitt===4);return g.length&&g.every(x=>x.geloest);}},{name:'K3',pruefe:L=>L.kurztests.length&&L.kurztests.every(k=>k.bester>=100)}];
 neu();LP.kurs({schluessel:'regeltest',kursAbzeichen:C2});reg('e1',{abschnitt:4});reg('e2',{abschnitt:4,stufe:'vertiefung'});zeig('e1');LP.melden('tipp',{id:'e1',nr:1});rv('e1',true);ok('eigene Bedingung: noch nicht alle gelöst',!A().includes('kurs2'));
 zeig('e2');LP.melden('loesung',{id:'e2'});rv('e2',true);ok('eigene Bedingung: abgetippte Lösung zählt nicht',!A().includes('kurs2'));LP.melden('zurueck',{id:'e2',version:2});rv('e2',false);rv('e2',true);ok('eigene Bedingung: Gruppe gelöst, auch nicht auf Anhieb',A().includes('kurs2'));
 neu();LP.kurztest({id:'x1'});LP.kurztest({id:'x2'});LP.melden('kurztest',{id:'x1',prozent:75,bestanden:true});LP.melden('kurztest',{id:'x1',prozent:100,bestanden:true});ok('eigene Bedingung: erst ein Kurztest mit 100 %',!A().includes('kurs3'));
 LP.melden('kurztest',{id:'x2',prozent:100,bestanden:true});ok('eigene Bedingung: jeder Kurztest einmal 100 %',A().includes('kurs3'));
 neu();ok('Zurücksetzen löscht',A()==='');
 document.querySelectorAll('.lp-pop').forEach(x=>x.remove());return out;});
console.log(r.join('\n'));if(fehler.length)console.log('JS-Fehler: '+fehler.join(' | '));
const bad=r.some(x=>x.startsWith('FEHLER'))||fehler.length;console.log(bad?'Regeln verletzt':'alle Regeln ok');await b.close();process.exit(bad?1:0);})();
