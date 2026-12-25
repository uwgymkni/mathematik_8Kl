import asyncio,sys
from playwright.async_api import async_playwright
B='http://127.0.0.1:8794/mathematik_8Kl/mathematik8.html#schritt/summen'
CHK="""()=>{const o=[];const W=innerWidth;document.querySelectorAll('.page.st.on *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const t=[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim());if(!t||e.closest('svg'))return;if(r.right>W+1||r.left<-1)o.push('quer '+e.textContent.slice(0,30));if(e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).display!='inline')o.push('ueberlauf '+e.className+' '+e.textContent.slice(0,30))});const s=document.querySelector('.sp.on .scn-s');if(s&&s.scrollHeight>s.clientHeight+3&&innerWidth>innerHeight)o.push('Fenster rollt '+(s.scrollHeight-s.clientHeight));if(document.documentElement.scrollWidth>W+1)o.push('Seite quer');if(window.OHNEMSG)o.push('ohne Meldung');return o}"""
async def main(w,h,tag,fz,th,mode='S'):
    async with async_playwright() as p:
        b=await p.chromium.launch(); c=await b.new_context(viewport={'width':w,'height':h}); pg=await c.new_page(); pg.set_default_timeout(6000)
        await c.add_init_script(f"try{{localStorage.setItem('om-fz','{fz}');localStorage.setItem('om-theme','{th}');localStorage.setItem('om8-mode','{mode}')}}catch(e){{}}")
        pg.on('pageerror',lambda e:print('SKRIPT',str(e)[:300])); pg.on('console',lambda m:print('KONSOLE',m.text[:300]) if m.type=='error' else None)
        k=0
        async def bild(n):
            nonlocal k
            await pg.wait_for_timeout(450); r=await F().evaluate(CHK); 
            if r: print(w,h,n,list(dict.fromkeys(r))[:6])
            await pg.screenshot(path=f'/home/claude/portal/ana/{tag}{k:02d}.jpg',type='jpeg',quality=80); k+=1
        F=lambda: pg.frames[-1]
        await pg.goto(B+'/1'); await pg.wait_for_timeout(1800); await F().click('text=Los geht’s'); await pg.wait_for_timeout(600); await bild('1')
        J=lambda t: F().locator('.sp.on').get_by_role('button',name=t).first
        await F().click('.sp.on >> text=Festlegen'); await bild('1 fertig')
        for st in range(2,7):
            await F().click('.stepnav .next'); await pg.wait_for_timeout(700)
            if st in(2,4): await F().locator('.sp.on .tippq .opt').nth(1).click(); await pg.wait_for_timeout(700)
            await bild(f'{st}')
            if st==2:
                await F().evaluate("()=>{const r=document.querySelector('.sp.on input[type=range]');r.value=26;r.dispatchEvent(new Event('input',{bubbles:true}))}")
            if st==3:
                for _ in range(6):
                    if await F().locator('.sp.on .deco[data-ok]').count(): await bild('3 Entscheidung'); await F().click('.sp.on .deco[data-ok]')
                    elif await F().locator('.sp.on .steps .nx:not([hidden]):enabled').count(): await F().click('.sp.on .steps .nx')
                    await pg.wait_for_timeout(120)
            if st==4: await F().click('.sp.on >> text="fällt"')
            if st==5:
                for _ in range(8): await F().click('.sp.on >> text=Verdoppeln')
            if st==6:
                I=F().locator('.sp.on input.num'); await I.nth(0).fill('20'); await I.nth(1).fill('56'); await F().click('.sp.on >> text=Prüfen')
            await bild(f'{st} fertig')
        print('fertig:',await F().evaluate("localStorage.getItem('om8i-prog')"))
        if mode=='S':
            await F().click('text=Kurzcheck starten'); await bild('Kurzcheck')
            for q in range(3):
                if await F().locator('dialog .opts .opt').count(): await F().locator('dialog .opts .opt').first.click()
                else: await F().locator('dialog input.num').fill('1'); await F().locator('dialog .kq button:visible').first.click()
                await pg.wait_for_timeout(150); await F().locator('dialog .sft .primary').click(); await pg.wait_for_timeout(150)
            await bild('Kurzcheck Ergebnis')
            await F().locator('dialog.kc >> text=Schließen').click()
        await F().click('.stepnav .next'); await pg.wait_for_timeout(1500); print('danach:',pg.url.split('#')[1])
        await b.close()
a=sys.argv; w,h=map(int,a[1].split('x')); asyncio.run(main(w,h,a[2],a[3],a[4],*(a[5:])))
