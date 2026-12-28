import asyncio,sys,json
from playwright.async_api import async_playwright
U=__import__('os').environ.get('OM8','http://127.0.0.1:8793/repos/mathematik_8Kl/')+'mathematik8.html'
X=json.load(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/idx.json'))
Z=[f'glas/{n}' for n in range(1,8)]+[f'glas/n{n}' for n in range(1,6)]+['integral']+['integral/'+s[0] for s in X['integral']['S']]+['zufall']+['zufall/'+s[0] for s in X['zufall'][1:]]+['lernzettel','lernzettel/blick']+[f'lernzettel/{t[0]}-{v[0]}' for t in X['lernzettel'] for v in t[4]]
for m in('huette','glockner'): Z+=[m]+[f'{m}/k{c}{l}' for c in range(1,7) for l in 'LMXT']+[f'{m}/n{i}' for i in range(1,5)]
Z+=['huette/probe','t2']+['t2/'+a[0] for a in X['t2']]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); bad=0
        for W,H,L in ((1180,820,Z),(820,1180,Z[::3]),(390,844,Z[1::4])):
            c=await b.new_context(viewport={'width':W,'height':H},has_touch=True); pg=await c.new_page(); er=[]; cur=['']
            pg.on('pageerror',lambda e:er.append((cur[0],str(e)[:140])))
            await pg.goto(U); n=0
            for z in L:
                cur[0]=z; await pg.evaluate("z=>{location.hash=z}",z); m=z.split('/')[0]; ok=False
                for _ in range(60):
                    await pg.wait_for_timeout(60)
                    if await pg.evaluate("document.querySelector('#modul').classList.contains('da')"): break
                await pg.wait_for_timeout(140 if m!='zufall' else 500)
                fr=[f for f in pg.frames if f.url.startswith('blob:')]
                if not fr: print('KEIN MODUL',z); bad+=1; continue
                r=await fr[-1].evaluate("()=>({h:location.hash,o:document.scrollingElement.scrollWidth-innerWidth,t:document.body.innerText.length,x:[...document.querySelectorAll('header.top,.topbar,.rail,main>.top')].filter(e=>getComputedStyle(e).display!='none').length,n:/NaN|undefined|\\[object/.test(document.body.innerText)})")
                ort=await pg.evaluate("[location.hash,document.querySelector('#ort').innerText]"); sub=z.partition('/')[2]
                f=[]
                if r['o']>1: f.append('Überlauf %d'%r['o'])
                if r['t']<60: f.append('leer')
                if r['x']: f.append('alte Leiste')
                if r['n']: f.append('NaN/undefined')
                if sub and sub.split('-')[0] not in r['h']: f.append('Sprung '+r['h'])
                if sub and '·' not in ort[1] and W>700: f.append('Ort '+ort[1])
                if f: print(W,z,f); bad+=1
                n+=1
            print(W,n,'Ansichten, Skriptfehler:',er[:6],len(er),flush=True); await c.close()
        print('Befunde',bad); await b.close()
asyncio.run(main())
