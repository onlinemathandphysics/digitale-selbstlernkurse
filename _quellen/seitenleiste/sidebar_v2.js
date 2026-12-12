/* Seitenleiste platzsparend umbauen (nur Anordnung, alle Funktionen bleiben).
   Titelzeile ohne „Selbstlernkurs“, Fortschritt als „0/8 Tests“ neben dem Balken, Speichern/Laden als Symbol,
   Zahnrad mit Design und Zurücksetzen, unten Lernbereich sowie „Rechtliches“ und Stand in Kurzform. */
(function(){const a=document.querySelector('#app>aside');if(!a)return;const $q=s=>a.querySelector(s);
  const IC={save:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8V3"/><rect x="7" y="13" width="10" height="6" rx="1"/></svg>',
    load:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 10v6M9 13l3-3 3 3"/></svg>',
    gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'};
  /* Titelzeile */
  const sub=$q('.brand small:not(.stand)');if(sub)sub.textContent=sub.textContent.replace(/^Selbstlernkurs\s*·\s*/,'');
  const st=$q('.brand small.stand'),m=st&&/(\d\d)\.(\d\d)\.\d\d(\d\d),\s*(\d\d:\d\d)/.exec(st.textContent),stand=m?`Stand ${m[1]}.${m[2]}.${m[3]} ${m[4]}`:'';
  /* Fortschritt: Balken mit „0/8 Tests“ */
  const bar=$q('.progress-bar'),pt=$q('#ptxt');if(bar&&pt){const row=document.createElement('div');row.className='pg-row';bar.parentNode.insertBefore(row,bar);row.appendChild(bar);
    const n=document.createElement('small');n.className='pg-n';row.appendChild(n);
    const upd=()=>{const r=/(\d+)\s+von\s+(\d+)/.exec(pt.textContent);n.textContent=r?r[1]+'/'+r[2]+' Tests':pt.textContent;};upd();new MutationObserver(upd).observe(pt,{childList:true,characterData:true,subtree:true});}
  /* Knöpfe: Speichern, Laden, Zahnrad */
  const sb=$q('.side-btns'),bs=$q('#sb-save'),bl=$q('#sb-load'),br=$q('#sb-reset');
  const ic=(b,k,l)=>{b.classList.add('icb');b.innerHTML=IC[k]+'<span class="sr">'+l+'</span>';b.title=l;b.setAttribute('aria-label',l);};
  ic(bs,'save','Speichern');ic(bl,'load','Laden');
  const gap=document.createElement('span');gap.className='gap';sb.appendChild(gap);
  const g=document.createElement('button');g.type='button';g.id='sb-set';ic(g,'gear','Einstellungen');g.setAttribute('aria-expanded','false');g.setAttribute('aria-controls','setmenu');sb.appendChild(g);
  const menu=document.createElement('div');menu.className='setmenu';menu.id='setmenu';menu.hidden=true;menu.setAttribute('role','dialog');menu.setAttribute('aria-label','Einstellungen');
  const dsw=$q('.dsw');if(dsw)menu.appendChild(dsw);
  if(br){br.innerHTML='<span class="ico">🗑️</span> Lernpfad zurücksetzen';menu.appendChild(br);}
  sb.appendChild(menu);
  const open=v=>{menu.hidden=!v;g.setAttribute('aria-expanded',v?'true':'false');};
  g.addEventListener('click',e=>{e.stopPropagation();open(menu.hidden);});
  document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)&&e.target!==g)open(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')open(false);});
  if(br)br.addEventListener('click',()=>open(false));
  menu.querySelectorAll('.dsw-b button').forEach(b=>b.addEventListener('click',()=>open(false)));
  /* Fußzeile: Lernbereich, darunter Rechtliches und Stand */
  const sn=$q('.side-note');if(sn){const t=sn.textContent.trim(),i=t.indexOf('. ');sn.textContent=(i>0?t.slice(0,i+1):t).replace(/^Lernbereich\s+/,'LB ');
    const imp=$q('.sb-imp'),f=document.createElement('div');f.className='sb-foot';
    f.innerHTML=(imp?'<a href="'+imp.getAttribute('href')+'" target="_blank" rel="noopener noreferrer">Rechtliches</a>':'')+(stand?' · '+stand:'');sn.appendChild(f);}
})();

/* Scrollleiste der Seitenleiste nur zeigen, solange gescrollt wird */
(function(){const a=document.querySelector('#app>aside');if(!a)return;let t=0;
  a.addEventListener('scroll',()=>{a.classList.add('scrolling');clearTimeout(t);t=setTimeout(()=>a.classList.remove('scrolling'),900);},{passive:true});})();
