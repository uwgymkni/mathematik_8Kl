# Prüft alle Verweise in den Maturatrainer: Adresse vorhanden, Titel sinnvoll, Dialog und Kopfzeile passen in alle Größen
import re,subprocess,json,sys
from playwright.sync_api import sync_playwright
U=__import__('os').environ.get('OM8','http://127.0.0.1:8793/repos/mathematik_8Kl/')+'mathematik8.html'; IDX='/home/claude/portal/repos/maturatrainer/gk-index.js'
G=json.loads(subprocess.check_output(['node','-e',f'window={{}};eval(require("fs").readFileSync("{IDX}","utf8"));console.log(JSON.stringify(window.GKIDX))']))
def name(h):
    a=h.split('-'); return G[a[0]][int(a[1])-1]['t'] if len(a)>1 else ('Gebiet '+a[0] if a[0] in G else None)
F=0
with sync_playwright() as p:
    b=p.chromium.launch(); err=[]; ziele={}
    for w,h in [(1180,764),(820,1120),(390,780)]:
        for th in ('light','dark'):
            c=b.new_context(viewport={'width':w,'height':h}); pg=c.new_page(); pg.on('pageerror',lambda e:err.append(str(e)))
            pg.goto(U+'#wiederholen'); pg.wait_for_timeout(700); pg.click(f'[data-t={th}]',force=True) if pg.is_visible(f'[data-t={th}]') else pg.evaluate(f"document.querySelector('[data-t={th}]').click()")
            pg.wait_for_timeout(200); pg.screenshot(path=f'/tmp/gr-w-{w}-{th}.png'); q=pg.evaluate("[document.querySelector('#wied').scrollWidth-document.querySelector('#wied').clientWidth,[...document.querySelectorAll('a.mt')].map(a=>[a.getAttribute('href').split('#')[1],a.textContent,a.target])]")
            if q[0]>0: F+=1; print('Überlauf Wiederholen',w)
            for x in q[1]: ziele[x[0],x[1]]=x[2]
            for n in [*'1234567','n1','n2','n3','n4','n5']:
                pg.evaluate(f"location.hash='glas/{n}'"); pg.wait_for_timeout(900); f=[f for f in pg.frames if f.url.startswith('blob:')][-1]
                kopf=f.evaluate("(()=>{const r=document.querySelector('.nr').getBoundingClientRect(),g=document.querySelector('#grund').getBoundingClientRect();return [g.right-innerWidth,g.height,document.documentElement.scrollWidth-innerWidth,r.height]})()")
                if kopf[0]>0 or kopf[2]>0 or kopf[3]>60: F+=1; print('Kopfzeile',w,n,kopf)
                f.click('#grund'); pg.wait_for_timeout(120)
                r=f.evaluate("[document.querySelector('#buch').scrollHeight-document.querySelector('#buch').clientHeight,[...document.querySelectorAll('.gl')].map(a=>[a.href.split('#')[1],a.querySelector('b').textContent,a.target])]")
                if r[0]>1: print('Dialog rollt',w,n,r[0])
                for x in r[1]: ziele[x[0],x[1]]=x[2]
                if n in('4','n3'): pg.screenshot(path=f'/tmp/gr-{n}-{w}-{th}.png')
                f.click('#buch .zu')
            c.close()
    for (h,t),z in sorted(ziele.items()):
        n=name(h)
        if not n or z!='_blank': F+=1; print('FEHLT',h,t)
        print(h.ljust(6),t,'|',n)
    # ein Klick öffnet wirklich einen neuen Tab, die Station bleibt stehen
    c=b.new_context(viewport={'width':1180,'height':764}); pg=c.new_page(); pg.goto(U+'#glas/5/rueck'); pg.wait_for_timeout(1200); f=[f for f in pg.frames if f.url.startswith('blob:')][-1]; f.click('#grund')
    with c.expect_page() as neu: f.click('.gl')
    print('neuer Tab:',neu.value.url,'| Station bleibt:',pg.evaluate('location.hash')); print('Skriptfehler',err,'| Befunde',F)
