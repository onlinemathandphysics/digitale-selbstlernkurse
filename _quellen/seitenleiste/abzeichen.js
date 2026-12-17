/* Gemeinsamer Baustein „Sterne, Tipps, Abzeichen, Wiederholung“ (Leitfaden_Didaktik_Gestaltung.md, Abschnitt 11; freigegeben 13.12.2026; Bedingungen der Abzeichen 1, 3 und 8 gelockert am 17.12.2026).
   Schnittstelle und Einbindung: Leitfaden_Technik.md, T9. Der Kurs meldet nur Ereignisse; Zählregeln, Speicherung, die neun Standard-Abzeichen,
   Fenster und Wiederholungskasten liegen hier, damit sie in allen Kursen gleich sind. Eingesetzt wird die Datei von bauen.py bzw.
   design_aktualisieren.py in <script id="lp-abzeichen-js"> des Kurses (nur wenn der Kurs dieses Element hat). Regeltest: tests/abzeichen_regeln.js */
window.LP=(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let C=null,S=null,KEY='',M={},KT={},TEST=false,WARTE=[],uid=0;

/* ---------- Abzeichen-Bild: oranges Sechseck für alle Kurse (gleich in allen Designs, 3D-Stil: Verlauf, Glanzkante, weicher Schatten, Licht von links oben).
   Kursbezogene Abzeichen: goldener Rand mit 1, 2 bzw. 3 Sternen oben. Platzhalter: graues Sechseck mit Fragezeichen. ---------- */
const ORANGE={rand:['#f39a4a','#b84d08'],flaeche:['#ffc078','#f07a1a'],schatten:'rgba(150,60,0,.35)'};
const GOLD=['#ffe08a','#b8860b'],GRAU={rand:['#d3d8e0','#9aa2b0'],flaeche:['#eef0f4','#c3c9d3'],schatten:'rgba(60,70,90,.25)'};
const SECHSECK=s=>{const r=44*s,p=[];for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-90);p.push((50+r*Math.cos(a)).toFixed(1)+' '+(50+r*Math.sin(a)).toFixed(1));}return 'M'+p.join(' L')+' Z';};
const FRAGE='<path d="M41.5 40 C41.5 29 58.5 29 58.5 40 C58.5 48 50 48 50 56" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="66" r="3.8" fill="#fff"/>';
const KSTERN=(cx,cy)=>{let p='';for(let k=0;k<10;k++){const r=k%2?2.6:5.8,a=Math.PI/180*(-90+36*k);p+=(k?'L':'M')+(cx+r*Math.cos(a)).toFixed(2)+' '+(cy+r*Math.sin(a)).toFixed(2);}return `<path d="${p}Z" fill="#fff6cc" stroke="#b8860b" stroke-width="1.1" stroke-linejoin="round"/>`;};
const KSTERNE={1:[[50,3]],2:[[43.5,4.2],[56.5,4.2]],3:[[38,6.5],[50,2.5],[62,6.5]]};
/* motiv: SVG-Inhalt im Feld 26…74 (Mitte 50|50), weiß gezeichnet; Striche erben stroke="#fff".  o.kurs = 1, 2 oder 3 (kursbezogenes Abzeichen), o.platzhalter */
/* Kursverzierung im Rand (freigegeben 13.12.2026): Der Kurs liefert eine kleine Kachel (SVG, x entlang des Randes von −5 bis 5,
   y quer dazu von −3,5 bis 3,5) und wie oft sie je Sechseckseite erscheint. Die Kachel wird eingeprägt gezeichnet; Fläche und Symbol bleiben frei. */
function verzierung(i,v){if(!v||!v.kachel)return '';const R=40.5,n=v.jeSeite||3,E=[];let h='';
  for(let k=0;k<6;k++){const a=Math.PI/180*(60*k-90);E.push([50+R*Math.cos(a),50+R*Math.sin(a)]);}
  for(let k=0;k<6;k++){const [x0,y0]=E[k],[x1,y1]=E[(k+1)%6],w=Math.atan2(y1-y0,x1-x0)*180/Math.PI;
    for(let j=0;j<n;j++){const t=(j+.5)/n;h+=`<use href="#${i}k" transform="translate(${(x0+(x1-x0)*t).toFixed(2)} ${(y0+(y1-y0)*t).toFixed(2)}) rotate(${w.toFixed(1)})"/>`;}}
  const ecken=E.map(([x,y])=>`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.5"/>`).join('');
  const band=SECHSECK(1.07)+' '+SECHSECK(.815);
  return `<defs><g id="${i}k" fill="none" stroke-linecap="round" stroke-linejoin="round">${v.kachel}</g><clipPath id="${i}b"><path d="${band}" clip-rule="evenodd"/></clipPath></defs>
<g clip-path="url(#${i}b)"><g transform="translate(.45 .6)" stroke="#5a2400" stroke-opacity=".28" fill="#5a2400" fill-opacity=".28" stroke-width="1.15">${h}${ecken}</g>
<g stroke="#fff" stroke-opacity=".6" fill="#fff" fill-opacity=".6" stroke-width="1.15">${h}${ecken}</g></g>`;}
function bild(motiv,o={}){
  const F=o.platzhalter?GRAU:ORANGE,i='lpg'+(++uid),rand=o.kurs&&!o.platzhalter?GOLD:F.rand,aus=SECHSECK(1),innen=SECHSECK(.8),m=o.platzhalter?FRAGE:motiv;
  return `<svg class="lp-abz-bild" viewBox="0 -5 100 111" role="img" aria-hidden="true"><defs>
<linearGradient id="${i}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${rand[0]}"/><stop offset="1" stop-color="${rand[1]}"/></linearGradient>
<linearGradient id="${i}f" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${F.flaeche[0]}"/><stop offset="1" stop-color="${F.flaeche[1]}"/></linearGradient>
<linearGradient id="${i}g" x1="0" y1="0" x2=".6" y2=".9"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="${i}s"><stop offset="0" stop-color="${F.schatten}"/><stop offset="1" stop-color="${F.schatten}" stop-opacity="0"/></radialGradient>
<clipPath id="${i}c"><path d="${innen}"/></clipPath></defs>
<ellipse cx="52" cy="99" rx="34" ry="5.5" fill="url(#${i}s)"/>
<path d="${aus}" fill="url(#${i}r)" stroke="url(#${i}r)" stroke-width="5" stroke-linejoin="round"/>
<path d="${innen}" fill="url(#${i}f)" stroke="rgba(255,255,255,.45)" stroke-width="1.3" stroke-linejoin="round"/>
<g clip-path="url(#${i}c)"><path d="M0 0 H100 V44 C70 54 34 40 0 56 Z" fill="url(#${i}g)"/></g>
${o.platzhalter?'':verzierung(i,o.verzierung!==undefined?o.verzierung:(C&&C.verzierung))}
<g transform="translate(.9 1.4)" opacity=".28" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${m.replace(/#fff\b/g,'#000')}</g>
<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${m}</g>
${o.kurs&&!o.platzhalter?(KSTERNE[o.kurs]||[]).map(([x,y])=>KSTERN(x,y)).join(''):''}</svg>`;}

/* ---------- Die neun Standard-Abzeichen (in allen Kursen gleich) ---------- */
const MOTIV={"serie": "<path d=\"M50 27 C58 37 66 44 64 56 C63 66 57 72 50 72 C42 72 36 66 36 57 C36 50 40 46 44 41 C44 48 47 51 50 52 C53 44 48 36 50 27 Z\" fill=\"#fff\" stroke=\"none\"/>", "sterne3": "<g transform=\"translate(50 52) scale(.8) translate(-50 -50)\"><path d=\"M26 71 L46 33 L55 50 L61 44 L74 71 Z\" fill=\"#fff\" stroke=\"none\"/><path d=\"M40 45 L43.5 48 L46.5 43.5 L49.5 48 L52 45\" stroke=\"rgba(0,0,0,.22)\" stroke-width=\"1.6\"/><path d=\"M46 34 V19\" stroke-width=\"3.2\"/><path d=\"M46 19 L58 23.5 L46 28 Z\" fill=\"#fff\" stroke-width=\"2\"/></g>", "volltreffer": "<circle cx=\"50\" cy=\"50\" r=\"21\" stroke-width=\"4.5\"/><circle cx=\"50\" cy=\"50\" r=\"12.5\" stroke-width=\"4.5\"/><circle cx=\"50\" cy=\"50\" r=\"4.5\" fill=\"#fff\" stroke=\"none\"/>", "dran": "<path d=\"M50 28 C40 28 35 36 35 43 C35 50 40 53 43 57 V61 H57 V57 C60 53 65 50 65 43 C65 36 60 28 50 28 Z\" stroke-width=\"4.5\"/><path d=\"M44 67 H56 M46 73 H54\" stroke-width=\"4.5\"/><path d=\"M43.5 44 L48.5 49 L57 39\" stroke-width=\"4.5\"/>", "comeback": "<g transform=\"rotate(35 50 50)\"><path d=\"M50 22 C58.5 30 61 42 58.5 59 H41.5 C39 42 41.5 30 50 22 Z M54.8 41 A4.8 4.8 0 1 0 45.2 41 A4.8 4.8 0 1 0 54.8 41 Z\" fill=\"#fff\" fill-rule=\"evenodd\" stroke=\"none\"/><path d=\"M41.6 49 L33.5 62 L41.8 60.5 Z M58.4 49 L66.5 62 L58.2 60.5 Z\" fill=\"#fff\" stroke=\"none\"/><path d=\"M44.5 63 C45.5 70 50 77 50 77 C50 77 54.5 70 55.5 63 Z\" fill=\"#fff\" fill-opacity=\".8\" stroke=\"none\"/></g>", "anlauf": "<path d=\"M66 52 A17 17 0 1 1 59 37\" stroke-width=\"5\"/><path d=\"M53 30 L60 37 L52 42\" stroke-width=\"5\"/><path d=\"M46.6 46.2 C46.6 42.6 53.4 42.6 53.4 46.2 C53.4 49.6 46.6 52 46.6 55.6 H53.8\" stroke-width=\"3.3\"/>", "tiefgang": "<circle cx=\"50\" cy=\"31\" r=\"4.5\" stroke-width=\"4\"/><path d=\"M50 36 V71 M41 43 H59\" stroke-width=\"4.5\"/><path d=\"M33 57 C35 70 65 70 67 57\" stroke-width=\"4.5\"/><path d=\"M29 61 L33 56 L38 60 M71 61 L67 56 L62 60\" stroke-width=\"4\"/>", "fehlersucher": "<circle cx=\"46\" cy=\"46\" r=\"15\" stroke-width=\"5\"/><path d=\"M57 57 L69 69\" stroke-width=\"7\"/><path d=\"M41 41 L51 51 M51 41 L41 51\" stroke-width=\"3.5\"/>", "alles": "<path d=\"M32.50 47.40 L34.51 52.23 L39.73 52.65 L35.75 56.06 L36.97 61.15 L32.50 58.42 L28.03 61.15 L29.25 56.06 L25.27 52.65 L30.49 52.23 Z M67.50 47.40 L69.51 52.23 L74.73 52.65 L70.75 56.06 L71.97 61.15 L67.50 58.42 L63.03 61.15 L64.25 56.06 L60.27 52.65 L65.49 52.23 Z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\"1.6\"/><path d=\"M50.00 32.50 L53.84 41.72 L63.79 42.52 L56.21 49.02 L58.52 58.73 L50.00 53.52 L41.48 58.73 L43.79 49.02 L36.21 42.52 L46.16 41.72 Z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\"2\"/>"};
const STANDARD=[
 ['serie','Dreier\u00adserie','Drei Übungen hintereinander auf Anhieb gelöst. Eine Übung mit Tipp zählt nicht mit, unterbricht die Serie aber nicht.'],
 ['sterne3','Gipfel\u00adstürmer','Eine ★★★-Übung auf Anhieb gelöst.'],
 ['volltreffer','Voll\u00adtreffer','Einen Kurztest zu 100 % gelöst, egal in welchem Versuch.'],
 ['dran','Drange\u00adblieben','Beide Tipps genutzt und die Übung danach selbst gelöst.'],
 ['comeback','Comeback','Einen Kurztest bestanden, der beim ersten Versuch nicht geklappt hat.'],
 ['anlauf','Zweiter Anlauf','Nach „Lösung anzeigen“ dieselbe Übung mit neuen Zahlen auf Anhieb gelöst.'],
 ['tiefgang','Tiefgang','Alle Vertiefungsübungen eines Abschnitts gelöst.'],
 ['fehlersucher','Fehler\u00adsucher','Drei Fehlersuche-Aufgaben des Kurses gelöst.'],
 ['alles','Alles geschafft','Alle Übungen des Kurses gelöst und alle Kurztests bestanden.']];

/* ---------- Sterne ---------- */
const STERN='M12 2.6l2.85 5.95 6.55.75-4.85 4.5 1.3 6.5L12 17.1l-5.85 3.2 1.3-6.5L2.6 9.3l6.55-.75z';
const STERN_HAND='M12.1 2.9C13 4.8 13.9 6.8 14.9 8.7L21.2 9.3 16.4 13.7 17.8 20.2 12 17 6.3 20.3 7.6 13.8 2.8 9.4 9.3 8.6C10.2 6.6 11.1 4.7 12.1 2.9Z';
function sterne(n){n=Math.max(1,Math.min(3,n|0));let h='';
  for(let i=1;i<=3;i++)h+=`<svg class="lp-st-s ${i<=n?'voll':'leer'}" viewBox="0 0 24 24" aria-hidden="true"><path class="p-norm" d="${STERN}"/><path class="p-hand" d="${STERN_HAND}"/><path class="p-hand2" d="${STERN_HAND}" transform="translate(.5 .35) rotate(1.5 12 12)"/></svg>`;
  return `<span class="lp-st" role="img" aria-label="Schwierigkeit ${n} von 3" title="Schwierigkeit ${n} von 3">${h}</span>`;}
function defs(){if($('#lp-defs'))return;const d=document.createElement('div');d.id='lp-defs';d.setAttribute('aria-hidden','true');
  d.innerHTML='<svg width="0" height="0" style="position:absolute"><defs><pattern id="lp-schraffur" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-62)"><rect width="3.2" height="3.2" fill="rgba(232,180,0,.28)"/><line x1="0" y1="0" x2="0" y2="3.2" stroke="#e2b200" stroke-width="1.6"/></pattern></defs></svg>';document.body.appendChild(d);}

/* ---------- Symbole ---------- */
const IC={abz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14.5" r="6"/><path d="M8.6 9.6 6.2 2.8h3.9l1.9 3.9 1.9-3.9h3.9l-2.4 6.8"/><path d="m12 11.6.95 1.95 2.1.3-1.5 1.5.35 2.1L12 16.45l-1.9 1 .35-2.1-1.5-1.5 2.1-.3z" fill="currentColor" stroke-width="1"/></svg>',
  tipp:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg>'};

/* ---------- Speicherung (eigener Schlüssel je Kurs, neben dem Lernstand des Kurses) ---------- */
const frisch=()=>({v:1,u:{},serie:0,kt:{},abz:{}});
function laden(){try{S=JSON.parse(localStorage.getItem(KEY))||frisch();}catch(e){S=frisch();}if(!S.u)S=frisch();}
function sichern(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
const U=id=>S.u[id]||(S.u[id]={ver:1,runde:0,gesehen:[],neu:true,vers:0,falsch:0,tipps:0,loes:false,geloest:false,je:false,jeAnhieb:false,offen:false,offenRunde:-1,erg:''});

/* ---------- Zählregeln (Abschnitt 11.4) ---------- */
function verdient(id){if(S.abz[id])return;S.abz[id]=Date.now();WARTE.push(id);}
function pruefeSammlungen(){
  const m=Object.values(M),ab={},hat=i=>S.u[i]&&S.u[i].je;
  m.filter(x=>x.stufe==='vertiefung').forEach(x=>{(ab[x.abschnitt]=ab[x.abschnitt]||[]).push(x.id);});
  if(Object.values(ab).some(l=>l.length&&l.every(hat)))verdient('tiefgang');
  if(m.filter(x=>x.fehlersuche&&hat(x.id)).length>=3)verdient('fehlersucher');   /* drei gelöste Fehlersuche-Aufgaben (17.12.2026) */
  const t=Object.keys(KT);if(m.length&&m.every(x=>hat(x.id))&&t.every(k=>S.kt[k]&&S.kt[k].bestanden))verdient('alles');
  /* Kursbezogene Abzeichen: eigene Bedingung des Kurses (pruefe) oder jede Übung der Gruppe einmal gelöst (zaehlt:'geloest', auch mit Tipp)
     bzw. einmal auf Anhieb (zaehlt:'anhieb'; gilt auch ohne Angabe, damit bestehende Kurse sich nicht ändern) */
  (C.kursAbzeichen||[]).slice(0,3).forEach((a,n)=>{if(S.abz['kurs'+(n+1)])return;
    if(typeof a.pruefe==='function'){let w=false;try{w=!!a.pruefe(lage());}catch(e){}if(w)verdient('kurs'+(n+1));return;}
    const g=m.filter(x=>x.gruppe===a.gruppe),ok=a.zaehlt==='geloest'?x=>hat(x.id):x=>S.u[x.id]&&S.u[x.id].jeAnhieb;
    if(a.gruppe&&g.length&&g.every(ok))verdient('kurs'+(n+1));});}
/* Lernstand für eigene Bedingungen der Kurse (nur lesen) */
const lage=()=>({uebungen:Object.values(M).map(x=>{const u=S.u[x.id]||{};return {id:x.id,abschnitt:x.abschnitt,stufe:x.stufe,gruppe:x.gruppe,sterne:x.sterne,fehlersuche:!!x.fehlersuche,geloest:!!u.je,anhieb:!!u.jeAnhieb};}),
  kurztests:Object.values(KT).map(k=>{const t=S.kt[k.id]||{};return {id:k.id,abschnitt:k.abschnitt,versuche:t.n||0,bestanden:!!t.bestanden,bester:t.bester||0};})});
function melden(typ,d){if(!S)return;d=d||{};const m=M[d.id]||{},u=d.id?U(d.id):null;
  switch(typ){
  case 'anzeige':case 'zurueck':{                       /* Aufgabe (neu) angezeigt bzw. zurückgesetzt, d.version = aktuelle Version */
    const v=d.version||1;
    if(typ==='zurueck'){u.runde++;u.vers=0;u.falsch=0;u.tipps=0;u.loes=false;u.geloest=false;u.erg='';}
    if(typ==='anzeige'&&u.gesehen.length&&u.ver===v)break;   /* Neuladen: Zustand bleibt */
    u.ver=v;
    if(m.versionen===false)u.neu=u.runde===0;               /* ohne Versionen zählt nur der erste Durchgang */
    else u.neu=!u.gesehen.includes(v);
    if(!u.gesehen.includes(v))u.gesehen.push(v);break;}
  case 'tipp':u.tipps=Math.max(u.tipps,d.nr|0);break;
  case 'loesung':u.loes=true;u.erg='loesung';S.serie=0;u.offen=true;u.offenRunde=u.runde;break;
  case 'versuch':{
    const erster=u.vers===0;u.vers++;
    if(!d.richtig){u.falsch++;S.serie=0;break;}
    if(u.geloest)break;u.geloest=true;if(!u.loes)u.je=true;   /* abgetippte Lösung zählt nicht als gelöst */
    const anhieb=erster&&u.tipps===0&&u.neu&&!u.loes;
    if(!u.loes)u.erg=u.tipps?'tipp':'ohne';
    if(anhieb){u.jeAnhieb=true;S.serie++;if(S.serie>=3)verdient('serie');if(m.sterne===3)verdient('sterne3');
      if(u.offen&&m.versionen!==false&&u.runde>u.offenRunde)verdient('anlauf');}
    if(u.tipps>=2&&!u.loes)verdient('dran');
    if(u.offen&&u.runde>u.offenRunde&&!u.loes)u.offen=false;
    pruefeSammlungen();break;}
  case 'kurztest':{                                      /* nach der Auswertung: d.prozent, d.bestanden */
    const k=S.kt[d.id]||(S.kt[d.id]={n:0,erstBestanden:false});k.n++;k.bester=Math.max(k.bester||0,+d.prozent||0);
    if(d.prozent>=100)verdient('volltreffer');                /* jeder Versuch zählt (17.12.2026) */
    if(k.n===1)k.erstBestanden=!!d.bestanden;
    else if(d.bestanden&&!k.erstBestanden)verdient('comeback');
    if(d.bestanden)k.bestanden=true;pruefeSammlungen();break;}
  }
  sichern();if(!TEST)zeigeNeue();knopf();}
function kurztestLaeuft(an){TEST=!!an;if(!TEST)zeigeNeue();}

/* ---------- Abzeichen-Liste: neun Standard-Abzeichen, dann die drei kursbezogenen ---------- */
const liste=()=>STANDARD.map(([id,name,bedingung])=>({id,name,bedingung,bild:bild(MOTIV[id])}))
  .concat((C.kursAbzeichen||[]).slice(0,3).map((a,n)=>({id:'kurs'+(n+1),kurs:n+1,name:a.name,bedingung:a.bedingung,bild:bild(a.motiv||'',{kurs:n+1})})));
const platz=()=>bild('',{platzhalter:true});

/* ---------- Knopf in der Seitenleiste (zwischen „Laden“ und Zahnrad) und Abzeichen-Fenster ---------- */
let K=null,P=null;
function knopf(){if(!K)return;const n=Object.keys(S.abz).length,t=`Abzeichen (${n} von ${9+Math.min(3,(C.kursAbzeichen||[]).length)})`;K.title=t;K.setAttribute('aria-label',t);K.querySelector('.lp-n').textContent=n||'';}
function baueKnopf(){const l=$('#sb-load'),sb=$('.side-btns');if(!sb||K)return;
  K=document.createElement('button');K.type='button';K.id='sb-abz';K.className='icb';K.innerHTML=IC.abz+'<span class="lp-n" aria-hidden="true"></span><span class="sr">Abzeichen</span>';
  K.setAttribute('aria-expanded','false');K.setAttribute('aria-controls','abzmenu');
  if(l&&l.parentNode===sb)l.after(K);else sb.prepend(K);
  P=document.createElement('div');P.className='setmenu abzmenu';P.id='abzmenu';P.hidden=true;P.setAttribute('role','dialog');P.setAttribute('aria-label','Abzeichen');sb.appendChild(P);
  const auf=v=>{if(v)fuelle();P.hidden=!v;K.setAttribute('aria-expanded',v?'true':'false');if(v){const s=$('#setmenu');if(s&&!s.hidden)$('#sb-set').click();}};
  K.addEventListener('click',e=>{e.stopPropagation();auf(P.hidden);});
  document.addEventListener('click',e=>{if(!P.hidden&&!P.contains(e.target)&&!K.contains(e.target))auf(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!P.hidden){auf(false);K.focus();}});
  const g=$('#sb-set');if(g)g.addEventListener('click',()=>auf(false));
  knopf();}
function fuelle(){const L=liste(),n=L.filter(a=>S.abz[a.id]).length;
  const zelle=a=>{const e=!!S.abz[a.id];return `<button type="button" class="lp-zelle ${e?'erreicht':'offen'}" data-abz="${a.id}" aria-describedby="lp-info">${e?a.bild:platz()}<span class="lp-zn">${e?esc(a.name):'noch offen'}</span></button>`;};
  const std=L.filter(a=>!a.kurs),kb=L.filter(a=>a.kurs);
  P.innerHTML=`<div class="mt">Abzeichen · ${n} von ${L.length}</div><div class="lp-gitter">${std.map(zelle).join('')}</div>
  ${kb.length?`<div class="lp-kursgr" role="group" aria-label="Abzeichen dieses Kurses"><div class="lp-kursk">Nur in diesem Kurs</div><div class="lp-gitter">${kb.map(zelle).join('')}</div></div>`:''}
  <div class="lp-info" id="lp-info" aria-live="polite"><span class="lp-ih">Tippe ein Abzeichen an.</span><span class="lp-ib">Auf Anhieb heißt: im ersten Versuch, ohne Tipp, mit Zahlen, die du noch nicht kanntest.</span></div>`;
  const info=$('.lp-info',P),zeig=b=>{const a=L.find(x=>x.id===b.dataset.abz),e=!!S.abz[a.id];
    P.querySelectorAll('.lp-zelle.an').forEach(x=>x.classList.remove('an'));b.classList.add('an');
    info.innerHTML=`<span class="lp-ih">${e?esc(a.name):'Noch offen'}${e?' <span class="lp-ok">erreicht</span>':''}</span><span class="lp-ib">${esc(a.bedingung)}</span>`;};
  P.querySelectorAll('.lp-zelle').forEach(b=>{['mouseenter','focus','click'].forEach(ev=>b.addEventListener(ev,()=>zeig(b)));});}

/* ---------- Fenster beim Verdienen ---------- */
function zeigeNeue(){if(!WARTE.length||!C)return;const ids=WARTE.splice(0),L=liste().filter(a=>ids.includes(a.id));if(!L.length)return;
  const o=document.createElement('div');o.className='lp-pop';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Neues Abzeichen');
  o.innerHTML=`<div class="mbox lp-popbox ${L.length>1?'mehr':''}"><div class="lp-pk">${L.length>1?'Neue Abzeichen':'Neues Abzeichen'}</div>
   ${L.map(a=>`<div class="lp-pe">${a.bild}<div><div class="lp-pn">${esc(a.name)}</div><div class="lp-pb">${esc(a.bedingung)}</div></div></div>`).join('')}
   <button type="button" class="btn lp-zu">Weiter</button></div>`;
  const zu=()=>{o.remove();document.removeEventListener('keydown',kd);},kd=e=>{if(e.key==='Escape')zu();};
  o.addEventListener('click',e=>{if(e.target===o)zu();});o.querySelector('.lp-zu').addEventListener('click',zu);document.addEventListener('keydown',kd);
  document.body.appendChild(o);o.querySelector('.lp-zu').focus({preventScroll:true});}

/* ---------- Gestufte Tipps (Abschnitt 11.1) ---------- */
function tipps(el,id,t){if(!el)return;const u=U(id),frei=()=>u.tipps>=2||u.falsch>=2;
  const w=document.createElement('div');w.className='lp-tipps';
  w.innerHTML=`<div class="lp-tk"><button type="button" class="btn sec sm lp-t1">${IC.tipp}<span>Tipp 1</span></button><button type="button" class="btn sec sm lp-t2" hidden>${IC.tipp}<span>Tipp 2</span></button></div>
   <div class="lp-tipz" data-t="1" hidden><b>Tipp 1</b> <span>${t.t1}</span></div><div class="lp-tipz" data-t="2" hidden><b>Tipp 2</b> <span>${t.t2}</span></div>`;
  el.appendChild(w);
  const b1=$('.lp-t1',w),b2=$('.lp-t2',w),z1=$('[data-t="1"]',w),z2=$('[data-t="2"]',w);
  const malen=()=>{z1.hidden=u.tipps<1;b2.hidden=u.tipps<1;z2.hidden=u.tipps<2;b1.disabled=u.tipps>=1;b2.disabled=u.tipps>=2;if(frei()&&t.frei)t.frei();};
  b1.onclick=()=>{melden('tipp',{id,nr:1});malen();};b2.onclick=()=>{melden('tipp',{id,nr:2});malen();};malen();return {malen,frei};}
const loesungFrei=id=>{const u=U(id);return u.tipps>=2||u.falsch>=2;};

/* ---------- Wiederholungskasten vor dem Kurztest (Abschnitt 11.5) ---------- */
function wiederholung(el,abschnitt){if(!el)return;const l=Object.values(M).filter(m=>m.abschnitt===abschnitt&&S.u[m.id]&&S.u[m.id].offen);
  el.innerHTML='';el.hidden=!l.length;if(!l.length)return;el.classList.add('lp-wdh');
  el.innerHTML=`<div class="lp-wh">Diese Aufgaben solltest du dir vor dem Kurztest noch einmal ansehen</div><ul>${l.map(m=>`<li><span class="lp-wt">${esc(m.titel||m.id)}</span>${m.sterne?sterne(m.sterne):''}<span class="lp-wk">
    <button type="button" class="btn sec sm" data-lp-sprung="${m.id}">zur Aufgabe</button><button type="button" class="btn sm" data-lp-neu="${m.id}">${m.versionen===false?'noch einmal üben':'mit neuen Zahlen üben'}</button></span></li>`).join('')}</ul>`;
  el.querySelectorAll('[data-lp-sprung]').forEach(b=>b.onclick=()=>C.springe&&C.springe(b.dataset.lpSprung));
  el.querySelectorAll('[data-lp-neu]').forEach(b=>b.onclick=()=>C.neueVersion&&C.neueVersion(b.dataset.lpNeu));}

/* ---------- Protokoll, Sichern/Laden, Zurücksetzen ---------- */
const ERG={ohne:'ohne Hilfe',tipp:'mit Tipp',loesung:'Lösung angezeigt'};
const protokoll=()=>({uebungen:Object.values(M).map(m=>{const u=S.u[m.id]||{};return {id:m.id,titel:m.titel||m.id,ergebnis:ERG[u.erg]||'',version:u.ver||1};}),
  abzeichen:liste().filter(a=>S.abz[a.id]).map(a=>a.name)});
function stand(neu){if(neu===undefined)return JSON.parse(JSON.stringify(S));S=neu&&neu.u?neu:frisch();sichern();knopf();}
function zuruecksetzen(){S=frisch();sichern();knopf();if(P&&!P.hidden)fuelle();}

/* ---------- Anmelden ---------- */
function kurs(cfg){C=cfg;KEY='lp-abzeichen:'+cfg.schluessel;laden();defs();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',baueKnopf);else baueKnopf();}
function uebung(m){M[m.id]=m;U(m.id);}
function kurztest(k){KT[k.id]=k;}

return {kurs,uebung,kurztest,melden,kurztestLaeuft,sterne,tipps,loesungFrei,wiederholung,protokoll,stand,zuruecksetzen,bild,
  /* nur für Tests und Übersichten */_motiv:k=>MOTIV[k],_S:()=>S,_liste:()=>liste(),_leer:()=>{for(const k in M)delete M[k];for(const k in KT)delete KT[k];}};
})();
