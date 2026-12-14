// Kurs Mathematik Ergänzung: Bedienung auf dem Handy (Playwright, iPhone 13 emuliert).
// Aufruf: node ergaenzung_touch.js <mathematik-ergaenzung.html>   (Bildschirmfotos ergaenzung_touch1.png und ..2.png im aktuellen Ordner)
// Erwartet: vorher readonly/inputmode [true,'none'] (Systemtastatur bleibt zu); nach Tippen Tastatur sichtbar;
// Eingabe „]−∞;−1[∪]2;∞[“ wird „richtig“; Tastatur ein: [true,'none',…] und sichtbar; aus: [false,null] und unsichtbar;
// Eingabe „ℝ\{3}“; Termtastatur enthält x. Nie dürfen Bildschirmtastatur und Systemtastatur zugleich offen sein.
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/npm-tools/node_modules/playwright');}const {chromium,devices}=pw;
const DATEI=process.argv[2];if(!DATEI){console.log('Aufruf: node '+require('path').basename(__filename)+' <mathematik-ergaenzung.html>');process.exit(1);}
const URL='file://'+require('path').resolve(DATEI);
const T1=async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(URL);await p.waitForTimeout(500);await p.evaluate(()=>{for(const g in (S.ver||{}))S.ver[g]=1;save();});/* Version 1, auf die sich die Testeingaben beziehen */
await p.evaluate(()=>show(SECS.findIndex(s=>s.n==='6.1')));await p.waitForTimeout(300);
const q=p.locator('[data-k="u51a.2"]');await q.scrollIntoViewIfNeeded();
const inp=q.locator('input');console.log('vorher readonly/inputmode:',await inp.evaluate(i=>[i.readOnly,i.getAttribute('inputmode')]));
await inp.tap();await p.waitForTimeout(200);
console.log('Tastatur sichtbar:',await q.locator('.kbd').isVisible(),' Intervallzeile sichtbar:',await q.locator('.keys').isVisible().catch(()=>'-'));
for(const k of [']','−','∞',';','−','1','[','∪',']','2',';','∞','[']){await q.locator(`.kbd [data-kk="${k}"]`).tap();}
console.log('Eingabe:',await inp.inputValue());
await q.locator('[data-check]').tap();await p.waitForTimeout(200);console.log('Rückmeldung:',(await q.locator('.fb').innerText()).slice(0,80));
// Tastatur aus- und wieder einschalten
const q2=p.locator('[data-k="u51a.0"]');await q2.scrollIntoViewIfNeeded();await q2.locator('[data-kbt]').tap();await p.waitForTimeout(200);
console.log('nach Einschalten:',await q2.locator('input').evaluate(i=>[i.readOnly,i.getAttribute('inputmode'),document.activeElement===i]),await q2.locator('.kbd').isVisible());
await q2.locator('[data-kbt]').tap();await p.waitForTimeout(200);
console.log('nach Ausschalten:',await q2.locator('input').evaluate(i=>[i.readOnly,i.getAttribute('inputmode')]),await q2.locator('.kbd').isVisible());
await q.screenshot({path:'ergaenzung_touch1.png'});await b.close();};
const T2=async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(URL);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();});await p.reload();await p.waitForTimeout(500);
await p.evaluate(()=>{show(SECS.findIndex(s=>s.n==='6.2'));document.querySelectorAll('details.more').forEach(d=>d.open=true);});await p.waitForTimeout(300);
const q=p.locator('[data-k="u51bw.0"]');await q.scrollIntoViewIfNeeded();await q.locator('input').tap();await p.waitForTimeout(200);
await q.locator('.kbd [data-kk]').filter({hasText:'ℝ\\{'}).tap();await q.locator('.kbd [data-kk="3"]').tap();
console.log('Eingabe:',await q.locator('input').inputValue());await q.screenshot({path:'ergaenzung_touch2.png'});
const t=p.locator('[data-k="u51b.0"]');await t.scrollIntoViewIfNeeded();
await p.evaluate(()=>show(SECS.findIndex(s=>s.n==='1.2')));await p.waitForTimeout(300);
const u=p.locator('[data-k="u12a.2"]');await u.scrollIntoViewIfNeeded();await u.locator('input').first().tap();await p.waitForTimeout(200);
console.log('Termtastatur:',await u.locator('.kbd [data-kk]').evaluateAll(b=>b.map(x=>x.dataset.kk).join(' ')));
await b.close();};
(async()=>{await T1();await T2();})();
