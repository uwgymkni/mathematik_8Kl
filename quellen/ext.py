import asyncio,json
from playwright.async_api import async_playwright
J={'zufall':"STATIONS.map(s=>[s.id,s.nr||0,s.t,s.part||'',s.q||''])",
'integral':"({P:PARTS3.map(p=>[p.n,p.t,p.d]),S:S3.map(s=>[s.id,s.part,s.t,s.short,s.lead])})",
'lernzettel':"TAFELN.map(t=>[t.id,t.nr,t.title,t.kick,t.views.map(v=>[v.k,v.t])])",
'huette':"({K:OM.KNOTEN.map(k=>[k.id,k.title,k.sub,k.lines,k.parts.length]),T:Object.keys(OM.BY).map(c=>['L','M','X'].map(l=>(OM.BY[c][l]||[]).length)),n:document.querySelectorAll('.line h2').length,h:[...document.querySelectorAll('.line')].map(l=>[l.querySelector('h2').textContent,l.querySelector('.sub').textContent]),z:!!OM.setZ,I:Object.keys(OM.BY).map(c=>OM.TASKS.filter(t=>t.ch==c).map(t=>t.id)),P:OM.KNOTEN.map(k=>k.parts.map((p,i)=>k.id+'abcdefghij'[i]))})",
't2':"OM.AUFG.map(a=>[a.id,a.nr,a.titel,a.thema,a.blatt,a.teile.map(t=>t.id)])"}
J['glockner']=J['huette']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); o={}
        for k,j in J.items():
            pg=await b.new_page(viewport={'width':1180,'height':820}); await pg.goto(f'file:///home/claude/portal/mod/{k}.html'); await pg.wait_for_timeout(1500)
            try: o[k]=await pg.evaluate(j)
            except Exception as e: print(k,'ERR',str(e)[:200])
        json.dump(o,open('src/idx.json','w'),ensure_ascii=False,indent=0); print(json.dumps(o,ensure_ascii=False))
        await b.close()
asyncio.run(main())
