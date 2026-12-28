import asyncio
from playwright.async_api import async_playwright
U=__import__('os').environ.get('OM8','http://127.0.0.1:8793/repos/mathematik_8Kl/')+'mathematik8.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); c=await b.new_context(viewport={'width':1180,'height':820},has_touch=True); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200]))
        def ok(n,v): print('ok ' if v else 'FEHLER',n)
        w=lambda t=700: pg.wait_for_timeout(t)
        fr=lambda:[f for f in pg.frames if f.url.startswith('blob:')][-1]
        h=lambda: pg.evaluate('location.hash')
        await pg.goto(U); await w()
        await pg.click('#los'); await w(900); ok('Start -> erste Station', await h()=='#glas/1/hand')
        await fr().click('#vor'); await w(1500); ok('Nächste Station, Adresse folgt', await h()=='#glas/2/zeichen'); ok('Ort folgt','Das Zeichen' in await pg.inner_text('#ort')); await fr().click('.tabs button >> nth=2'); await w(); ok('Ansicht in der Adresse', await h()=='#glas/2/einheit')
        await pg.evaluate("location.hash='schritt/summen/3'"); await w(1200); ok('Alte Adresse führt zu Station 1', (await h()).startswith('#glas/1')); await pg.click('#ansicht [data-m=L]'); await w(1500); ok('Regie als Lehrperson', await fr().inner_text('#merk')=='Regie'); await pg.click('#ansicht [data-m=S]'); await w(1200)
        await pg.evaluate("location.hash='wiederholen'"); await w(400); ok('Wiederholen sichtbar', await pg.is_visible('#wied')); ok('Drei Themen', await pg.locator('#wl section').count()==3); await pg.click('#wl button >> nth=0'); await w(1500); ok('Wiederholen -> Tafel 1', (await h()).startswith('#lernzettel/t1')); await pg.evaluate("location.hash='integral/ein-rechteck'"); await w(1200)
        await pg.click('#quer'); await w(900); ok('Üben -> Hüttentour k1', (await h()).startswith('#huette/k1')); ok('Etappe 1 offen','Ober' in await fr().inner_text('h1'))
        await pg.click('#quer'); await w(900); ok('Erklären -> Station 1', (await h()).startswith('#glas/1')); await pg.evaluate("location.hash='integral/bestimmtes-integral'"); await w(900)
        s0=await fr().evaluate("parseFloat(getComputedStyle(document.body).fontSize)"); await pg.click('#rad'); await pg.click('#fp'); await pg.click('#fp'); await w(300); s1=await fr().evaluate("parseFloat(getComputedStyle(document.body).fontSize)"); ok(f'Schrift live {s0}->{s1}', s1>s0*1.15)
        await pg.click('[data-t=dark]'); await w(300); ok('Dunkel live', await fr().evaluate("document.documentElement.dataset.theme")=='dark'); await pg.click('[data-t=light]'); await pg.click('#fm'); await pg.click('#fm'); await pg.keyboard.press('Escape')
        await pg.click('#ansicht [data-m=L]'); await w(1200); ok('Lehrer im Integral', await fr().evaluate("document.body.classList.contains('lehrer')")); ok('Stelle bleibt', (await h())=='#integral/bestimmtes-integral'); await pg.click('#ansicht [data-m=S]'); await w(1000)
        await pg.click('#ort'); await w(300); await pg.screenshot(path='/tmp/stat.png'); await pg.fill('#sq','Wendestelle'); await w(200); n=await pg.locator('#sl button').count(); ok(f'Suche findet {n}', n>0); await pg.fill('#sq','galton'); await pg.keyboard.press('Enter'); await w(1500); ok('Suche -> Galton', (await h())=='#zufall/galton')
        await fr().click('.dock .next'); await w(800); ok('Dock -> nutzen',(await h())=='#zufall/nutzen')
        # Aufgabe lösen
        await pg.evaluate("location.hash='huette/k1L-1'"); await w(1200)
        t=await fr().evaluate("()=>{const T=OM.BY[1].L[0];return T.id}"); await fr().evaluate("()=>{const k='om-huettentour-8-v1';const o=JSON.parse(localStorage.getItem(k)||'{\"done\":{}}');for(const i of ['s1','s2','s3'])o.done[OM.BY[1].L[0].id]=1;localStorage.setItem(k,JSON.stringify(o))}")
        await pg.click('#heim'); await w(500); ok('Heim', await pg.is_visible('#start') and (await h())==''); print('   ', (await pg.inner_text('.tuer.li')).replace('\n',' | ')); print('   ',(await pg.inner_text('#los')).replace('\n',' | ')); print('   ',await pg.evaluate("[...document.querySelectorAll('.stein.hell')].map(e=>e.firstChild.data)"))
        await pg.screenshot(path='/tmp/heim.png'); await pg.evaluate('history.back()'); await w(1200); ok('Zurück öffnet Modul wieder: '+await h(), await pg.is_visible('#modul') and (await h()).startswith('#huette/k1')); await pg.evaluate('history.back()'); await w(1500); print('    noch einmal zurück:', await h(), await pg.inner_text('#ort')); await pg.evaluate('history.forward()'); await w(1200)
        await pg.reload(); await w(1500); ok('Neuladen bleibt an der Stelle', (await h()).startswith('#huette/k1'))
        await pg.click('#heim'); await w(300); await pg.click('#ansicht [data-m=L]'); await w(300); await pg.screenshot(path='/tmp/lehrer.png'); await pg.click('#ansicht [data-m=S]')
        await pg.click('#rad'); await pg.click('#loesch'); await pg.click('#loesch'); await w(400); ok('Löschen', await pg.evaluate("localStorage.getItem('om-i3-visited')===null && localStorage.getItem('om-huettentour-8-v1')===null")); ok('Startknopf zurückgesetzt','ersten Stein' in await pg.inner_text('#los'))
        print('Skriptfehler',er)
        await b.close()
asyncio.run(main())
