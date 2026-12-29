import re,json,gzip,base64,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode=True
from antwort import antwort
K=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f,encoding='utf8').read()
vor,br,css=rd(K+'vor.js'),rd(K+'bridge.js'),rd(K+'einheit.css')
def glas():
    G=K+'glas/'; u=lambda f,t:f"data:{t};base64,"+base64.b64encode(open(G+f,'rb').read()).decode()
    sch=''.join(f"@font-face{{font-family:{n};src:url({u(f,'font/woff2')});{x}}}" for n,f,x in [('H','hanken.woff2','font-weight:100 900'),('X','stix.woff2',''),('X','stix-i.woff2','font-style:italic')])
    bil={k:{n:u(n+e+'.webp','image/webp') for n in ('leer','halb','voll')} for k,e in [('tag',''),('nacht','_nacht')]}
    js='\n'.join(rd(G+f) for f in ['motor.js','grund.js','norm-0.js','hand.js','satz.js','eigen.js']+[f'station-{n}.js' for n in range(1,8)]+[f'norm-{n}.js' for n in range(1,6)]+['check.js'])+'\nstart();'
    js=js.replace('/*PUNKTE*/',rd(G+'punkte.json')).replace('/*BILDER*/',json.dumps(bil))
    return rd(G+'seite.html').replace('/*CSS*/',sch+rd(G+'glas.css')).replace('/*JS*/',js.replace('</script','<\\/script'))
def modul(k):
    t=glas() if k=='glas' else rd(K+f'module/{k}.html')
    # Hülle des Artefakt-Betrachters und doppelte Schriften entfernen, Skripte bleiben unberührt
    teile=re.split(r'(<script\b[^>]*>.*?</script>)',t,flags=re.S); 
    for i in range(0,len(teile),2):
        x=re.sub(r'<!doctype[^>]*>','',teile[i],flags=re.I); x=re.sub(r'<link[^>]*(?:fonts\.g|/schriften/schriften\.css)[^>]*>','',x); x=x if k=='glas' else re.sub(r'@font-face\s*\{[^}]*\}','',x)
        teile[i]=re.sub(r'<meta[^>]*>','',re.sub(r'</?(?:html|head|body)\b[^>]*>','',x))
    t=''.join(teile)
    for a,b in ERS.get(k,[]):
        assert a in t,(k,a); t=t.replace(a,b)
    if k in('huette','glockner','t2'): t=antwort(k,t)
    if k=='integral': t=re.sub(r'String\((idx3\(s\.id\)|i|k)\+1\)\.padStart\(2,"0"\)',r'NR3(\1)',t); assert 'padStart(2' not in t[t.index('const S3'):]
    if k!='glas': t=t.replace('tabular-nums','normal')   # In Schibsted Grotesk bekommt sonst auch das Komma die Breite einer Ziffer („5 , 0“)
    title=re.search(r'<title>.*?</title>',t).group(0); t=t.replace(title,'',1)
    return ('<!DOCTYPE html><html lang="de-AT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+title+f'<script>{vor}</script></head><body>'
        +t.strip()+f'<style>{css}</style><script>{br}</script></body></html>')
STAT=[(s['n'],s['t'],s['d'],s['s']) for s in json.load(open(K+'stationen.json')) if not s['n']]
def nr(x): return 'NR3('+x+')'
ORD="const NR3=i=>{ const s=S3[i], L=S3.filter(x=>x.part===s.part); return PARTS3[s.part].n?PARTS3[s.part].n+(L.length>1?'.'+(L.indexOf(s)+1):''):'·'; };\n{ const Z="+json.dumps([[n,t,d,s] for n,t,d,s in STAT],ensure_ascii=False)+"; PARTS3.length=0; Z.forEach(z=>PARTS3.push({n:z[0],t:z[1],d:z[2]})); const O=Z.flatMap((z,i)=>z[3].map(id=>[id,i])); S3.forEach(c=>{ c.part=O.find(o=>o[0]===c.id)[1]; }); S3.sort((a,b)=>O.findIndex(o=>o[0]===a.id)-O.findIndex(o=>o[0]===b.id)); }\nconst RECAP={"
ERS={'integral':[('y=p.Y(0)+32; dxLine','y=p.Y(0)+27; dxLine'),('y:y+14}); dxLab','y:y+12}); dxLab'),('const RECAP={',ORD),('Teil ${P.n} · ${P.t}',"${P.n?'Station '+P.n+' · ':''}${P.t}"),('" · Teil "+PARTS3[n.part].n','PARTS3[n.part].n?" · Station "+PARTS3[n.part].n:""'),('"Zur Station "+String(i+1).padStart(2,"0")','"Zur Station "+NR3(i)'),('<span class="ov-n">${p.n}</span>','<span class="ov-n">${p.n||"·"}</span>'),('${S3.length} Stationen in sechs Teilen, jede mit einem Instrument zum Ausprobieren.','Die ausführlichen Seiten zum Nachlesen, dazu Übungen und eine Vertiefung.'),('fsel.onchange=()=>{fn=FN[fsel.value]; build();};','fsel.value=fn.key; fsel.onchange=()=>{fn=FN[fsel.value]; build();};'),('Einführung in das Integral</h2>','Integralrechnung</h2>'),('page.append(head);','page.append(head); if(RECAP[c.id]&&PARTS3[c.part].n) page.append(el("div",{class:"kern pg-kern"},el("span",{class:"kk",html:"Hauptaussage"}),el("p",{class:"kh",html:RECAP[c.id]})));')],
 't2':[('Teil 2 Üben','Teil 2 üben'),
  # Zwei Lösungen einer Gleichung (x₁, x₂): Die Reihenfolge ist gleichgültig. Vertauschte Eingaben werden umgestellt, dann gewertet
  ('var ok=true, n=0; done=true;','var ok=true, n=0, a_=rows[0], b_=rows[1], nm_=function(o){ return String(o.f.l||"").replace(/<[^>]+>|[_\\s=]|&nbsp;/g,""); }; done=true;\n      if(rows.length===2&&/^[a-z]1$/.test(nm_(a_))&&/^[a-z]2$/.test(nm_(b_))&&!judge(a_.f,a_.inp.value).ok&&judge(a_.f,b_.inp.value).ok&&judge(b_.f,a_.inp.value).ok){ var w_=a_.inp.value; a_.inp.value=b_.inp.value; b_.inp.value=w_; }')],
 'lernzettel':[("text: 'Kernsatz'","text: 'Hauptaussage'")]}
# Hüttentour und Glocknerrunde: In gemischten Runden zuerst „Worum geht es?“ (thema.js), wo die Angabe es offen lässt
ERS['huette']=ERS['glockner']=[('function taskCard(sp,cx){',rd(K+'thema.js')+'function taskCard(sp,cx){'),('card.append(meta,h("h2",{html:cx.title}),tbody);','var thema=cx.gemischt?themaFrage(cx.kind,cx.title):null; if(thema) stem.after(thema.el); card.append(meta,thema?"":h("h2",{html:cx.title}),tbody);'),
 ('"<span>Ausprobieren: "+hp.name+"</span>"','"<span>Ausprobieren"+(thema?"":": "+hp.name)+"</span>"'),('solved=res.ok;','solved=res.ok; if(thema) thema.auf();'),('title:g.name,count:"Klettergarten','title:g.name,gemischt:cur==="*",count:"Klettergarten'),
 # Klettergarten: weniger Vorspann. Die Aufgabenarten liegen hinter einem Knopf, damit die Aufgabe am Handy gleich zu sehen ist
 ('"Im Klettergarten übst du, so lange du willst. Wähl eine Aufgabenart oder lass mischen. Jede Aufgabe wird neu erzeugt, pro richtiger Lösung gibt es 5 hm."','"Jede Aufgabe ist neu. Üb, so lange du willst."'),
 ('  chip("*","Gemischt",null);','  chips.classList.add("zu"); chips.append(h("button",{class:"kind mehr",type:"button",onclick:function(e){ chips.classList.remove("zu"); e.currentTarget.remove(); }},"Aufgabenart wählen"));\n  chip("*","Gemischt",null);')]
# Vorspann kürzer, am Handy laufen „Wanderweg“ und „Bergweg“ im Profil nicht mehr ineinander (dieselben Wörter wie in den Reitern)
WL=('W<560?slopeTxt','W<700?slopeTxt')
SL=('return {L:"Wanderweg",M:"Bergweg",X:"Alpin"}[lv];','return LVN[lv];')
ERS['huette']=ERS['huette']+[SL,WL,('Sechs Etappen durch die Integralrechnung, von den ersten Rechtecken unter einem Graphen bis zu Anwendungen in Natur und Physik. Die letzte Etappe geht über den Maturastoff hinaus. Jede Etappe führt auf einen Gipfel: zuerst über den Wanderweg, dann über den Bergweg, am Ende über die alpine Route mit Aufgaben in den Antwortformaten der Matura. Unten bei jeder Hütte liegt ein Klettergarten, dort gibt es neue Aufgaben, so viele du willst.','Sechs Etappen, von den ersten Rechtecken bis zu Anwendungen in Natur und Physik. Jede beginnt leicht und endet mit Maturaaufgaben. Im Klettergarten kommen immer neue Aufgaben.'),
 ('Jede gelöste Aufgabe bringt Höhenmeter, und zwar umso mehr, je schwieriger sie ist. Deshalb wird das Profil zum Gipfel hin steiler. Die Steigung des Profils ist die Schwierigkeit, die Höhe ihre Summe. Wer genau hinschaut, erkennt darin den Zusammenhang zwischen einer Funktion und ihrer Stammfunktion.','Schwierige Aufgaben bringen mehr Höhenmeter. Deshalb wird das Profil zum Gipfel hin steiler.')]
ERS['glockner']=ERS['glockner']+[SL,WL,('Sechs Etappen durch die Stochastik der 8. Klasse. Am Anfang steht eine Wiederholung: Wahrscheinlichkeiten, Baumdiagramme, Zufallsgrößen. Dann geht es über die Binomialverteilung hinauf zur Normalverteilung, deren Glockenkurve dem ganzen Weg den Namen gibt. Jede Etappe führt auf einen Gipfel: zuerst über den Wanderweg, dann über den Bergweg, am Ende über die alpine Route mit Aufgaben in den Antwortformaten der Matura. Unten bei jeder Hütte liegt ein Klettergarten, dort gibt es neue Aufgaben, so viele du willst.','Sechs Etappen: zuerst Wahrscheinlichkeit und Binomialverteilung zum Wiederholen, dann die Normalverteilung. Jede beginnt leicht und endet mit Maturaaufgaben. Im Klettergarten kommen immer neue Aufgaben.'),
 ('Jede gelöste Aufgabe bringt Höhenmeter, und zwar umso mehr, je schwieriger sie ist. Deshalb wird das Profil zum Gipfel hin steiler. Der Großglockner ist mit 3 798 m der höchste Berg Österreichs, und seine Glocke steckt auch im Namen der Kurve, um die es am Ende geht: der Gaußschen Glockenkurve.','Schwierige Aufgaben bringen mehr Höhenmeter. Deshalb wird das Profil zum Gipfel hin steiler.')]
# Probeschularbeit: Zeichenleiste nur unsichtbar statt weg, sonst springt der Knopf unter dem Finger davon; eigener Punkt nicht doppelt beschriftet; offene Antwort vor der Selbstkontrolle nicht „Nicht richtig“
ERS['huette']=ERS['huette']+[('.px-fields:not(:focus-within) .px-keys{display:none}','.px-fields:not(:focus-within) .px-keys{visibility:hidden}'),
 ('(t.sol.pts||[]).concat(P)','(t.sol.pts||[]).concat(P.filter(function(p){ return !(t.sol.pts||[]).some(function(s){ return Math.abs(s.x-p.x)<1e-6&&Math.abs(s.y-p.y)<1e-6; }); }))'),
 ('    fbHost.append(fbEl(sc.pts>=P.pts-1e-9,sc.pts,P.pts,txt)); }','    fbHost.append(P.offen&&!P.fields&&!(a.ck||[]).some(Boolean)?h("div",{class:"px-fb part"},h("b",{class:"v"},"Noch nicht bewertet"),h("span",{class:"tx",html:" Vergleich deine Antwort mit der Musterantwort und hak ab, was sie enthält."})):fbEl(sc.pts>=P.pts-1e-9,sc.pts,P.pts,txt)); }')]
# Probeschularbeit: Falsches gezielt üben, Rahmen um die aktive Nummer nicht abschneiden
ERS['huette']=ERS['huette']+[('/* ── Ergebnis ── */',rd(K+'probe.js')+'/* ── Ergebnis ── */'),('S.hist=S.hist.slice(0,8); c.hid=c.t1;\n','S.hist=S.hist.slice(0,8); c.hid=c.t1; pMerken(EX,c);\n'),
 ('var acts=h("div",{class:"px-acts big"},btn("Neue Probeschularbeit"','var ueb=pUeben(EX,c), acts=h("div",{class:"px-acts big"},ueb?btn("Genau das üben",function(){ ueb.scrollIntoView({block:"start",behavior:"smooth"}); },"prim"):null,btn("Neue Probeschularbeit"'),
 ('startExam(newSeed()); },"prim"),btn("Dieselben Aufgaben nochmal"','startExam(newSeed()); },ueb?"":"prim"),btn("Dieselben Aufgaben nochmal"'),('ROOT.append(head,acts,areas,','ROOT.append(head,acts,areas,ueb||"",'),
 ('overflow-x:auto;padding:2px 0 1px;scrollbar-width:none','overflow-x:auto;padding:6px 6px 5px;scrollbar-width:none')]
MODS=['glas','integral','zufall','lernzettel','huette','glockner','t2']
fonts=rd(K+'schriften.css'); ff=re.findall(r'@font-face\s*\{[^}]*\}',fonts); seen={}
for f in ff: seen[re.sub(r'url\([^)]*\)','',f)]=f
fonts=''.join(seen.values())
b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
def z(t): return base64.b64encode(gzip.compress(t.encode(),9,mtime=0)).decode()
h=rd(K+'host.html')
js=rd(K+'host.js').replace('/*INDEX*/',json.dumps({**json.load(open(K+'idx.json')),'st':json.load(open(K+'stationen.json'))},ensure_ascii=False,separators=(',',':')).replace('</','<\\/')).replace('/*POS*/',json.dumps(json.load(open(K+'ufer.json'))))
out=h.replace('/*SCHUTZ*/',rd(K+'schutz.js')).replace('/*FONTS*/',fonts).replace('/*DUNKEL*/','data:image/webp;base64,'+b64(K+'dunkel.webp')).replace('/*HELL*/','data:image/webp;base64,'+b64(K+'hell.webp'))
out=out.replace('/*MODULE*/','\n'.join(f'<script type="text/plain" id="m-{k}">{z(modul(k))}</script>' for k in MODS)).replace('/*HOST*/',js).replace('</body>\n</html>','<script src="/portal.js" defer></script>\n</body>\n</html>')
open(K+'../mathematik8.html','w',encoding='utf8').write(out); print(round(len(out.encode())/1e6,2),'MB')
