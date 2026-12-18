/* Umbruchprüfung für Lernpfade (Regel vom 29.11.2026):
   In Formeln darf nur direkt nach „=“ bzw. „≈“ oder nach einem Aufzählungskomma umbrochen werden; ein Folgepfeil (⇒, →) steht nie am
   Zeilenende, sondern beginnt die neue Zeile. Folgepfeile im Fließtext außerhalb von Formeln werden gemeldet.
   Aufruf: node umbrueche.js <datei.html> [profilordner]
   Mit dem Profilordner von loesungen.js werden auch alle Rückmeldungen und Lösungstexte geprüft.
   Geprüft wird in allen Designs (Umschalter .dsw-b) bei 1366 px und 390 px, in jedem Abschnitt, mit aufgeklappten Kästen,
   allen aufgedeckten Rechenschritten und geöffneten Hinweisen. Außerdem: kein waagrechtes Scrollen der Seite.
   Bei Kursen mit fünf Versionen (window.GG) wird jede Version geprüft, mit angezeigter Lösung und beiden Tipps bei jeder Aufgabe. */
const {chromium}=require('playwright'),path=require('path');
const file=process.argv[2];if(!file){console.log('Aufruf: node umbrueche.js <datei.html> [profilordner]');process.exit(1);}
(async()=>{const prof=process.argv[3]||path.join(require('os').tmpdir(),'lp-profil-u');const url='file://'+path.resolve(file);const out=[];
  for(const W of [1366,390]){const ctx=await chromium.launchPersistentContext(prof,{viewport:{width:W,height:900}});const p=ctx.pages()[0]||await ctx.newPage();
    await p.goto(url);await p.waitForTimeout(700);
    const designs=await p.evaluate(()=>[...document.querySelectorAll('.dsw-b button[data-design]')].map(b=>b.dataset.design));
    for(const d of (designs.length?designs:[''])){if(d){await p.evaluate(d=>document.querySelector(`.dsw-b button[data-design="${d}"]`).click(),d);await p.waitForTimeout(400);}
      const nSec=await p.evaluate(()=>document.querySelectorAll('#nav button[data-go]').length);
      /* Kurse mit Versionen (Leitfaden 11): jede Version einzeln, alle Aufgaben mit angezeigter Lösung und beiden Tipps */
      const vers=await p.evaluate(()=>!!window.GG)?[1,2,3,4,5]:[0];
      for(const VV of vers){if(VV)await p.evaluate(VV=>{const G=window.GG,S=G.S();for(const id of Object.keys(QZ)){if(QZ[id].ns)continue;QZ[id].qs.forEach((x,j)=>{const k=id+'.'+j,g=G.gKey(k);if(G.hasVer(g))S.ver[g]=VV;S.q[k]={t:2,sol:1,w:[]};
        if(window.LP&&/^(u|a\d)/.test(id)){LP.melden('tipp',{id:k,nr:1});LP.melden('tipp',{id:k,nr:2});}});}G.save();},VV);
      for(let s=0;s<nSec;s++){await p.evaluate(s=>document.querySelector(`#nav button[data-go="${s}"]`).click(),s);await p.waitForTimeout(150);
        await p.evaluate(()=>{document.querySelectorAll('#main details').forEach(x=>x.open=true);document.querySelectorAll('#main .st[hidden],#main .tip[hidden]').forEach(x=>x.hidden=false);dispatchEvent(new Event('toggle'));/* löst die Umbruchkorrektur fixBreaks aus */});
        await p.waitForTimeout(250);
        const r=await p.evaluate(()=>{const res=[],vis=e=>{if(!e.getClientRects().length)return false;for(let a=e;a&&a!==document.body;a=a.parentElement){const cs=getComputedStyle(a);if(cs.visibility==='hidden'||cs.display==='none')return false;}return true;};
          /* Bausteine einer Formel: KaTeX-Blöcke (.base, brechen selbst nie um) und Zeichen im Klartext */
          const atoms=m=>{const A=[];const walk=n=>{if(n.nodeType===1){if(n.classList.contains('katex-mathml'))return;if(n.classList.contains('base')){const r=n.getBoundingClientRect();if(r.width)A.push({t:n.textContent,top:r.top,bot:r.bottom});return;}[...n.childNodes].forEach(walk);}
              else if(n.nodeType===3){for(let i=0;i<n.data.length;i++){if(/\s/.test(n.data[i]))continue;const rg=document.createRange();rg.setStart(n,i);rg.setEnd(n,i+1);const r=rg.getBoundingClientRect();if(r.width)A.push({t:n.data[i],top:r.top,bot:r.bottom});}}};walk(m);return A;};
          const ok=(a,b)=>/[=≈,;]\s*$/.test(a.t)||/^\s*[⇒→]/.test(b.t);
          document.querySelectorAll('#main .m').forEach(m=>{if(m.parentElement.closest('.m')||!vis(m))return;const A=atoms(m);
            for(let i=1;i<A.length;i++){const a=A[i-1],b=A[i];if(b.top>=a.bot-2&&b.top>a.top+4){if(!ok(a,b)||/[⇒→]\s*$/.test(a.t))res.push('Umbruch nach „'+a.t.slice(-12)+'“ vor „'+b.t.slice(0,12)+'“ in: '+m.textContent.replace(/\s+/g,' ').slice(0,70));}}});
          /* Folgepfeile im Fließtext (gehören in die Formel) */
          const tw=document.createTreeWalker(document.getElementById('main'),NodeFilter.SHOW_TEXT);let n;
          while((n=tw.nextNode())){if(!/[⇒]/.test(n.data))continue;const e=n.parentElement;if(e.closest('.katex,button,canvas,script'))continue;if(vis(e))res.push('Folgepfeil im Text: „'+n.data.trim().slice(0,50)+'“');}
          if(document.documentElement.scrollWidth>innerWidth+1)res.push('waagrechtes Scrollen: '+document.documentElement.scrollWidth+' px');
          return res;});
        r.forEach(x=>out.push(`${W} px · ${d||'-'}${VV?' · Version '+VV:''} · Abschnitt ${s}: ${x}`));}}}
    await ctx.close();}
  const u=[...new Set(out)];console.log(u.length?u.join('\n'):'keine unerlaubten Umbrüche');process.exit(u.length?1:0);})();
