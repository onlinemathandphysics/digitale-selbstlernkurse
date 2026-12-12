# Test für den Kurs „Kräfte und ihre Wirkungen“ (Playwright, Python). Waagrechtes Scrollen, Überlappungen, KaTeX-Fehler; Screenshots nach shots/.
# Aufruf: KURS=<kursdatei.html> python3 kraefte_ueberlauf.py <breite> <kennung> [abschnitte…]
import sys,os,asyncio
from playwright.async_api import async_playwright
F='file://'+os.path.abspath(os.environ.get('KURS','kraefte-und-ihre-wirkungen.html'))
async def run(w,tag,secs):
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':w,'height':900},device_scale_factor=1)
        errs=[]
        pg.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
        pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
        await pg.goto(F);import os
        if os.environ.get('DZ'):await pg.evaluate(f"localStorage.setItem('gonio-design','{os.environ['DZ']}')");await pg.reload()
        await pg.wait_for_timeout(500)
        n=await pg.evaluate('SECS.length')
        for i in (secs if secs else range(n)):
            await pg.evaluate(f'show({i})');await pg.wait_for_timeout(300)
            hgt=await pg.evaluate('document.documentElement.scrollHeight')
            await pg.set_viewport_size({'width':w,'height':min(hgt,16000)})
            await pg.evaluate('redraw()');await pg.wait_for_timeout(400)
            ov=await pg.evaluate('document.documentElement.scrollWidth-innerWidth')
            wide=await pg.evaluate('''[...document.querySelectorAll('#main *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1&&r.width>0}).slice(0,5).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().right))''')
            kerr=await pg.evaluate('document.querySelectorAll(".katex-error").length')
            print(tag,i,'h',hgt,'overflow',ov,'katexerr',kerr,wide if ov>0 or wide else '')
            await pg.screenshot(path=f'shots/{tag}_{i:02d}.png',full_page=True)
            await pg.set_viewport_size({'width':w,'height':900})
        print('ERRORS',errs[:20])
        await b.close()
secs=[int(x) for x in sys.argv[3:]] if len(sys.argv)>3 else None
asyncio.run(run(int(sys.argv[1]),sys.argv[2],secs))
