import re,json,gzip,base64,os
K=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f,encoding='utf8').read()
vor,br,css=rd(K+'vor.js'),rd(K+'bridge.js'),rd(K+'einheit.css')
def modul(k):
    t=rd(K+f'module/{k}.html')
    # Hülle des Artefakt-Betrachters und doppelte Schriften entfernen, Skripte bleiben unberührt
    teile=re.split(r'(<script\b[^>]*>.*?</script>)',t,flags=re.S); 
    for i in range(0,len(teile),2):
        x=re.sub(r'<!doctype[^>]*>','',teile[i],flags=re.I); x=re.sub(r'<link[^>]*fonts\.g[^>]*>','',x); x=re.sub(r'@font-face\s*\{[^}]*\}','',x)
        teile[i]=re.sub(r'<meta[^>]*>','',re.sub(r'</?(?:html|head|body)\b[^>]*>','',x))
    t=''.join(teile)
    for a,b in ERS.get(k,[]):
        assert a in t,(k,a); t=t.replace(a,b)
    title=re.search(r'<title>.*?</title>',t).group(0); t=t.replace(title,'',1)
    return ('<!DOCTYPE html><html lang="de-AT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+title+f'<script>{vor}</script></head><body>'
        +t.strip()+f'<style>{css}</style><script>{br}</script></body></html>')
ERS={'integral':[('fsel.onchange=()=>{fn=FN[fsel.value]; build();};','fsel.value=fn.key; fsel.onchange=()=>{fn=FN[fsel.value]; build();};'),('Einführung in das Integral</h2>','Integralrechnung</h2>'),('page.append(head);','page.append(head); if(RECAP[c.id]&&c.part<5) page.append(el("div",{class:"kern pg-kern"},el("span",{class:"kk",html:"Hauptaussage"}),el("p",{class:"kh",html:RECAP[c.id]})));')],
 't2':[('Teil 2 Üben','Teil 2 üben')],
 'lernzettel':[("text: 'Kernsatz'","text: 'Hauptaussage'")]}
MODS=['integral','zufall','lernzettel','huette','glockner','t2']
fonts=rd(K+'schriften.css'); ff=re.findall(r'@font-face\s*\{[^}]*\}',fonts); seen={}
for f in ff: seen[re.sub(r'url\([^)]*\)','',f)]=f
fonts=''.join(seen.values())
b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
def z(t): return base64.b64encode(gzip.compress(t.encode(),9,mtime=0)).decode()
h=rd(K+'host.html')
js=rd(K+'host.js').replace('/*INDEX*/',json.dumps(json.load(open(K+'idx.json')),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')).replace('/*POS*/',json.dumps(json.load(open(K+'ufer.json'))))
out=h.replace('/*FONTS*/',fonts).replace('/*DUNKEL*/','data:image/webp;base64,'+b64(K+'dunkel.webp')).replace('/*HELL*/','data:image/webp;base64,'+b64(K+'hell.webp'))
out=out.replace('/*MODULE*/','\n'.join(f'<script type="text/plain" id="m-{k}">{z(modul(k))}</script>' for k in MODS)).replace('/*HOST*/',js).replace('</body>\n</html>','<script src="/portal.js" defer></script>\n</body>\n</html>')
open(K+'../mathematik8.html','w',encoding='utf8').write(out); print(round(len(out.encode())/1e6,2),'MB')
