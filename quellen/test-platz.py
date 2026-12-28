# Passt alles auf den Bildschirm? Alle Ansichten in mehreren Größen, Aufgabenblätter auch nach einer falschen Antwort (dann kommt die Skizze dazu)
import sys
from playwright.sync_api import sync_playwright
U=__import__('os').environ.get('OM8','http://127.0.0.1:8793/repos/mathematik_8Kl/')+'mathematik8.html'
G=[(1180,748,0),(1080,735,0),(1180,748,2),(820,1106,0),(590,748,0),(1440,790,0),(1920,970,0),(390,780,0)]
if len(sys.argv)>1: G=[tuple(map(int,sys.argv[1].split(',')))]
M=r'''()=>{const s=document.querySelector('#s'),b=document.querySelector('#blatt'),f=document.querySelector('footer'),t=document.querySelector('#tabs'),q=document.querySelector('#satz'),n=document.querySelector('.nr'),r=e=>e.getBoundingClientRect(),o=[];
const d=document.scrollingElement.scrollHeight-innerHeight; if(d>1)o.push('Seite rollt '+d); if(document.documentElement.scrollWidth>innerWidth+1)o.push('zu breit'); if(!b.hidden&&getComputedStyle(b).position==='absolute'&&b.scrollHeight-b.clientHeight>2)o.push('Blatt rollt '+(b.scrollHeight-b.clientHeight));
if(r(q).bottom>innerHeight+1&&d<=1)o.push('Satz unten abgeschnitten '+Math.round(r(q).bottom-innerHeight)); if([...document.querySelectorAll('#tun button')].some(k=>r(k).right>innerWidth+1||(getComputedStyle(document.querySelector('.glas')).gridRowEnd!=='3'&&innerWidth>=900&&r(k).right>r(document.querySelector('.bild')).right+14)))o.push('Knopf ragt hinaus'); if(t.scrollWidth>t.clientWidth+2||r(t).right>r(document.querySelector('header')).right+1)o.push('Reiter zu breit '+(t.scrollWidth-t.clientWidth)); if(r(n).right>innerWidth)o.push('Kopf zu breit');
if(b.hidden){const g=r(document.querySelector('#g')).height;if(g<230)o.push('Graph nur '+Math.round(g))} return o}'''
with sync_playwright() as p:
    b=p.chromium.launch(); n=0
    for w,h,fz in G:
        c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce'); pg=c.new_page(); pg.on('pageerror',lambda e:print('FEHLER',str(e)[:200])); pg.goto(U); pg.wait_for_timeout(600)
        for _ in range(fz): pg.evaluate("document.querySelector('#fp').click()")
        pg.evaluate("location.hash='glas/1/hand'"); pg.wait_for_timeout(1500); f=[f for f in pg.frames if f.url.startswith('blob:')][-1]; V=f.evaluate("Object.entries(GLAS.STATION).flatMap(([n,s])=>s.v.map(v=>[n,v.id,!!v.blatt]))"); bef=[]
        for st,v,bl in V:
            f.evaluate("([n,v])=>{location.hash='#'+n+'/'+v}",[st,v]); pg.wait_for_timeout(260); o=f.evaluate(M)
            if o: bef.append((st+'/'+v,o))
            if bl and v not in ('fehler','paare'):
                k=f.evaluate('GLAS.S.L.length')
                for i in range(k):
                    f.evaluate(r'''i=>{const S=GLAS.S;Object.assign(S,{i,ok:0,falsch:[],wahl:[],ein:'',txt:'',erst:true,rot:0});const q=S.L[i];if(q.n!=null){S.ein=String(Object.keys(q.f||{})[0]||q.n+1).replace('-','−').replace('.',',');window.dispatchEvent(new Event('resize'));GLASTEST()}else if(q.o){GLASTEST(1)}else window.dispatchEvent(new Event('resize'))}''',i) if f.evaluate("typeof GLASTEST")=='function' else None
                    pg.wait_for_timeout(50); o=f.evaluate(M)
                    if o: bef.append((f'{st}/{v} Frage {i} falsch',o))
        print(w,h,'A'+'+'*fz,len(bef),'Befunde'); [print('   ',*x) for x in bef[:14]]; n+=len(bef); c.close()
