# Spielt alle 51 Ansichten durch: zuerst falsch, dann richtig. Aufruf: python3 test-glas.py [Adresse]
import asyncio,sys
from playwright.async_api import async_playwright
B=(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8793/repos/mathematik_8Kl/')+'mathematik8.html'
JS=r'''async([n,v])=>{
const G=window.GLAS, w=ms=>new Promise(r=>setTimeout(r,ms)), ruh=async()=>{ await w(40); for(let i=0;i<200&&G.laeuft();i++) await w(30); await w(60); }, log=[], $$=s=>[...document.querySelectorAll(s)];
const tun=t=>$$('#tun button').find(b=>!b.disabled&&b.textContent.trim().startsWith(t)), kl=async t=>{ const b=tun(t); if(!b) throw Error(n+'/'+v+': Knopf fehlt: '+t+' in '+$$('#tun button').map(b=>b.textContent)); b.click(); await ruh(); };
const satz=()=>document.querySelector('#satz').textContent, muss=(c,t)=>{ if(!c) throw Error(n+'/'+v+': '+t+' | '+satz()); }, S=()=>G.S, V=()=>G.V, da=()=>((JSON.parse(localStorage.getItem('om8g-prog')||'{}')[n]||{}).d||[]).includes(v);
const wahl=async i=>{ const p=S().P.indexOf(i); $$('#tun .wahl button')[p].click(); await ruh(); };
const opt=async i=>{ $$('.blatt .opt button')[S().L[S().i].P.indexOf(i)].click(); await ruh(); };
const pad=async z=>{ String(z).replace('-','−').replace('.',',').split('').sort((a,b)=>a==='−'?1:b==='−'?-1:0).forEach(c=>$$('.pad button').find(b=>b.textContent===c).click()); $$('.pad button').find(b=>b.textContent==='Prüfen').click(); await ruh(); };
const frage=async()=>{ const f=S().L[S().i]; let k=0;
  if(f.frei){ const schreib=t=>{ const a=document.querySelector('textarea'); a.value=t; a.oninput(); }; schreib('Das ist einfach so.'); document.querySelector('.frei .los').click(); muss(!S().ok,'Unsinn angenommen'); schreib(f.frei.muster); document.querySelector('.frei .los').click(); muss(S().ok,'Mustersatz abgelehnt'); return 1; }
  if(f.o){ const r=f.r||1; for(let j=r;j<f.o.length;j++){ if(r>1&&S().wahl.length<r-1) await opt(0); await opt(j); muss(!S().ok,'falsche Option als richtig'); muss(satz().length>16,'keine Rückmeldung zu '+f.o[j]); k++; } for(let j=0;j<r;j++) if(!S().wahl.includes(j)&&!S().ok) await opt(j); }
  else if(f.reihen){ const q=()=>$$('.blatt .reihe'); for(const [j,z] of f.reihen.entries()) for(let i=0;i<z.o.length;i++) if(i!==z.r){ q()[j].querySelectorAll('button')[i].click(); await w(5); for(const [a,b] of f.reihen.entries()) if(a!==j) q()[a].querySelectorAll('button')[b.r].click(); await ruh(); muss(!S().ok,'Zeile falsch gewertet'); k++; } f.reihen.forEach((z,j)=>{ if(!S().ok) q()[j].querySelectorAll('button')[z.r].click(); }); await ruh(); }
  else { for(const x of Object.keys(f.f||{}).concat(f.n+Math.max(1.5,3*(f.tol||0)))){ await pad(x); muss(!S().ok,'falsche Zahl angenommen '+x); if((f.f||{})[x]) muss(document.querySelector('#satz').innerHTML.replace(/&lt;/g,'<').includes(f.f[x].slice(0,20)),'Hinweis fehlt '+x); k++; } await pad(f.n); }
  muss(S().ok,'richtige Antwort nicht erkannt'); return k; };
const alle=async()=>{ let k=0; for(;;){ k+=await frage(); if(S().i<S().L.length-1) await kl('Weiter'); else break; } return k; };
const wahl0=async i=>{ $$('#tun .wahl button')[i].click(); await ruh(); };
const P={
 async duell(){ for(let r=0;r<5;r++){ const e=[0,1,1,0,2][r]; await kl(['A','gleich','B'][r%2?e:(e+1)%3]); await ruh(); await w(200); await ruh(); muss(S().mB!=null,'kein Ergebnis'); const a=S().mA,b=S().mB; muss((a>b+.01?0:b>a+.01?2:1)===e,'Sieger '+a+' '+b); muss((r%2?satz().startsWith('Richtig'):/^(Nein|Knapp)/.test(satz())),'Wertung'); if(r<4) await kl('Weiter'); } },
 async rechteck(){ for(const [b,h] of [[3,3],[6,2],[4,3],[3,4]]) V().setze(b,h); await ruh(); muss(S().gef.length===3,'3 Rechtecke'); },
 async streifen(){ for(let i=0;i<4;i++) await kl('+'); muss(S().da===1,'12 Streifen'); await kl('Lücken'); await w(1500); muss(S().st===1,'Stapel'); await kl('+'); await kl('+'); },
 async zeichen(){ await w(900); await ruh(); for(const k of 'sabzd'){ document.querySelector('#formel [data-t='+k+']').click(); await w(50); muss(document.querySelector('#sinn').textContent.length>9,'Sinn '+k); } },
 async marke(){ if(n==='n4'){ for(let r=0;r<5;r++){ await kl('Hahn auf'); muss(!S().fe.ok,'Start schon richtig'); await kl('Neuer'); S().b=[500,504,508,495,503.5][r]; await kl('Hahn auf'); muss(S().fe.ok,'Marke '+r+' '+S().fe.d); if(r<4) await kl('Weiter'); } return; } const A=[[0,3.5],[0,4],[1,3],[3,5],[0,4]]; for(let r=0;r<5;r++){ await kl('Hahn auf'); muss(!S().fe.ok,'Start schon richtig'); await kl('Neuer'); Object.assign(S(),{a:A[r][0],b:A[r][1]}); await kl('Hahn auf'); muss(S().fe.ok&&Math.abs(S().fe.d)<1e-6,'Ziel '+S().fe.d); if(r<4) await kl('Weiter'); } },
 async einheit(){ for(let r=0;r<5;r++){ await wahl(1); await wahl(2); await wahl(0); muss(S().ok===2,'Einheit'); if(r<4) await kl('Weiter'); } },
 async abfluss(){ await kl('höher'); muss(satz().includes('Dein Tipp war'),'Tipp'); await kl('Flächen'); muss(document.querySelector('#formel').textContent.includes('10'),'Fläche 10'); },
 async lesen(){ for(let r=0;r<5;r++){ if([0,2].includes(r)){ await kl('Hahn auf'); muss(!S().ok,'Start falsch'); V().marke([6,0,11][r]); await kl('Hahn auf'); } else { await wahl(1); await wahl(2); await wahl(0); } muss(S().ok,'Aufgabe '+r); if(r<4) await kl('Weiter'); } },
 async tricks(){ for(let r=0;r<3;r++){ await wahl(1); await wahl(2); await wahl(0); await w(300); await ruh(); muss(S().ok,'Trick'); if(r<2) await kl('Weiter'); } },
 async kurve(){ for(let r=0;r<4;r++){ for(const k of [1,2,0]) await kl('ABC'[S().P.indexOf(k)]); muss(S().ok,'Kurve'); if(r<3) await kl('Weiter'); } },
 async anfang(){ for(let r=0;r<3;r++){ await kl('Hahn auf'); muss(!S().ok,'falsch'); V().marke([4,3,5][r]); await kl('Hahn auf'); muss(S().ok,'Anfang'); if(r<2) await kl('Weiter'); } },
 async hauptsatz(){ await wahl(1); await wahl(2); await wahl(0); muss(S().c===4,'C'); await kl('−'); V().setze('b',6); V().setze('a',4); await w(50); muss(satz().includes('−2'),'negativ'); },
 async rueck(){ const A=[[3,2],[3,3],[4,3],[1,3],[7,1],[2,2]]; for(let r=0;r<6;r++){ V().dreh(...A[r]); await ruh(); muss(S().ok,'Runde '+r); if(r<5) await kl('Weiter'); } },
 async einsetzen(){ let k=0; for(let r=0;r<4;r++){ k+=await alle(); await ruh(); if(r<3) await kl('Weiter'); } return k; },
 async paare(){ for(const s of [0,1]){ if(s) await kl('Weitere'); for(let i=0;i<6;i++){ const L=$$('.paare button'); L[2*S().P.indexOf(i)].click(); await w(10); $$('.paare button')[2*S().Q.indexOf((i+1)%6)+1].click(); await w(10); $$('.paare button')[2*S().P.indexOf(i)].click(); await w(10); $$('.paare button')[2*S().Q.indexOf(i)+1].click(); await w(10); } muss(S().weg.length===6,'Paare'); } },
 async rohre(){ for(let r=0;r<3;r++){ await kl('Beide'); muss(!S().ok,'falsch'); S().z=[3,6,1][r]; await kl('Beide'); muss(S().ok,'Rohre'); if(r<2) await kl('Weiter'); } },
 async fangen(){ await kl('Prüfen'); Object.assign(S(),{a:0,b:3}); await kl('Prüfen'); await wahl(1); await wahl(2); await wahl(0); await wahl(1); await wahl(2); await wahl(0); await w(1500); muss(S().v===-5,'verschoben'); },
 async rechnen(){ const k=await alle(); await ruh(); await kl('Weiter'); return k+await alle(); },
 async check(){ return alle(); }, async teil1(){ return alle(); }, async teil2(){ return alle(); },
 async anlage(){ await wahl0(1); for(let i=0;i<60&&S().n<3000;i++) await w(100); muss(S().n===3000,'3000 Flaschen'); muss(Math.abs(S().zone/3000-.6827)<.05,'Anteil '+S().zone/3000); await kl('−'); await kl('Glocke'); },
 async flaeche(){ const A=[[486,514],[500,514],[500,500]]; for(let r=0;r<3;r++){ await kl('Prüfen'); muss(!S().ok,'Start schon richtig'); Object.assign(S(),{a:A[r][0],b:A[r][1]}); await kl('Prüfen'); muss(S().ok,'Fläche '+V().p()); if(r<2) await kl('Weiter'); } },
 async regler(){ const A=[[506,4],[500,2],[496,6],[502,3]]; for(let r=0;r<4;r++){ V().dreh(...A[r]); await ruh(); muss(S().ok,'Regler '+r); if(r<3) await kl('Weiter'); } },
 async schaetzen(){ for(let r=0;r<4;r++){ V().marke(r*5); await kl('Hahn auf'); await ruh(); muss(S().ok,'Schätzen'); if(r<3) await kl('Weiter'); } },
 async puzzle(){ const L=[[4],[0,1,2,3,4],[6,7],[2,3,4],[0,1,2,5,6,7]]; for(let r=0;r<5;r++){ V().stueck(3,true); V().stueck(7,true); await kl('Hahn auf'); muss(!S().ok,'falsches Puzzle'); for(let i=0;i<8;i++) V().stueck(i,L[r].includes(i)); await kl('Hahn auf'); muss(S().ok,'Puzzle '+r); if(r<4) await kl('Weiter'); } },
 async selten(){ for(let r=0;r<4;r++){ await kl(['B','A','gleich','B'][r]); await ruh(); muss(satz().startsWith(r===3||r===1&&0?'Leider':'Richtig')||r===3,'Seltener '+r); muss(satz().startsWith('Richtig')===(r<3),'Wertung '+r); if(r<3) await kl('Weiter'); } },
 async text(){ const A=[[0,,506],[1,498],[2,495,503],[3,494,506],[0,,495]]; for(let r=0;r<5;r++){ await kl('Prüfen'); muss(!S().ok,'Start richtig'); V().lage(A[r][0]); await kl('Prüfen'); muss(!S().ok,'Grenze falsch gewertet'); if(A[r][1]) S().a=A[r][1]; if(A[r][2]) S().b=A[r][2]; await kl('Prüfen'); await ruh(); muss(S().ok===2,'Text '+r); if(r<4) await kl('Weiter'); } },
 async geogebra(){ for(let r=0;r<4;r++){ await wahl(1); await wahl(2); await wahl(0); await ruh(); await w(150); await ruh(); muss(S().ok===2,'Befehl '+r); await w(100); await kl('Weiter'); } const B=[['1−','Normal','500','4','496'],['Normal','500','4','506','−','Normal','500','4','498'],['InversNormal','500','4','0.05']],X=[['Normal','500','4','496'],['Normal','500','4','498','−','Normal','500','4','506'],['InversNormal','500','4','5']]; for(let r=0;r<3;r++){ for(const T of [X[r],B[r]]){ while(S().T.length) V().dazu('⌫'); T.forEach(t=>V().dazu(t)); await kl('Prüfen'); muss(!!S().ok===(T===B[r]),'Befehl bauen '+r); } if(r<2) await kl('Weiter'); } },
 async spiegel(){ return alle(); },
 async mitte(){ for(let r=0;r<3;r++){ await kl('Hahn auf'); muss(!S().fe.ok,'falsch'); await kl('Neuer'); S().d=[5,8,2.5][r]; await kl('Hahn auf'); muss(S().fe.ok,'Mitte '+r); if(r<2) await kl('Weiter'); } },
 async einstellen(){ for(let r=0;r<3;r++){ await kl('Prüfen'); muss(!S().ok,'Start'); V().stell([512,2,7][r]); await kl('Prüfen'); muss(!S().ok,'zu viel'); V().stell([508,2.5,5][r]); await kl('Prüfen'); muss(S().ok,'Einstellen '+r); if(r<2) await kl('Weiter'); } },
 async hand(){ const fahr=z=>{ S().an=1; for(let i=0;i<4000&&S().u<6&&S().an;i++){ S().zs=z(S().u); V().lauf(.01); } }; for(let r=0;r<3;r++){ fahr(()=>.6); muss(S().aus,'zu wenig angenommen'); await kl('Neuer'); fahr([()=>2,u=>u<3?5:3,()=>10/6][r]); muss(S().ok,'Hahn '+r+' '+S().l); if(r<2) await kl('Weiter'); } },
 async steuern(){ const fahr=z=>{ S().an=1; for(let i=0;i<4000&&S().u<6&&S().an;i++){ S().zs=z(S().u); V().lauf(.01); } }; for(let r=0;r<3;r++){ fahr(()=>-.4); muss(S().aus,'falsche Fahrt angenommen'); await kl('Neuer'); fahr([()=>2,u=>u<2?3:u<4?0:-2,u=>3-u][r]); muss(S().ok,'Steuern '+r+satz()); if(r<2) await kl('Weiter'); } },
 async eigen(){ for(let i=0;i<20;i++) V().dazu(3+.2*Math.sin(i*2.4)); await w(30); muss(S().zei,'Glocke'); await kl('Zweite'); for(let i=0;i<20;i++) V().dazu(3.2+.1*Math.sin(i*1.7)); await w(30); muss(satz().includes('Person 1 trifft'),'Vergleich'); },
 async satz(){ return alle(); },
 async fehler(){ for(let r=0;r<5;r++){ const R=(n==='n5'?[3,2,1,1,0]:[3,0,3,2,1])[r]; const b=i=>$$('.blatt .opt button')[i].click(); b((R+1)%4); await w(20); b(R); await w(20); muss(S().ok,'Fehler'); if(r<4) await kl('Weiter'); } } };
const k=await P[v](); await ruh(); muss(da(),'nicht als geschafft gespeichert'); return k||0; }'''
import os
W={1:'hand duell rechteck streifen check',2:'zeichen marke einheit check',3:'abfluss lesen tricks check',4:'kurve steuern anfang hauptsatz check',5:'rueck einsetzen paare check',6:'rohre fangen rechnen check',7:'teil1 teil2 fehler satz','n1':'anlage flaeche regler eigen check','n2':'schaetzen puzzle selten check','n3':'text geogebra spiegel check','n4':'marke mitte einstellen check','n5':'teil1 teil2 fehler satz'}
async def main():
    global W
    if os.environ.get('NUR'): W={k:v for k,v in W.items() if str(k) in os.environ['NUR'].split(',')}
    async with async_playwright() as p:
        b=await p.chromium.launch(); c=await b.new_context(viewport={'width':1180,'height':764},reduced_motion='reduce'); pg=await c.new_page(); er=[]; n0=0
        pg.on('pageerror',lambda e:er.append(str(e)[:300]))
        for n in W:
            for v in W[n].split():
                await pg.goto(B+f'#glas/{n}/{v}'); await pg.reload(); await pg.wait_for_timeout(900); f=pg.frames[1]
                try: k=await f.evaluate(JS,[n,v]); n0+=k; print('ok  ',n,v,f'{k} falsche Antworten geprüft' if k else '')
                except Exception as e: print('FEHL',n,v,str(e)[:300])
        await pg.goto(B); await pg.wait_for_timeout(600); print(await pg.evaluate("document.querySelector('#liste')?.innerText.slice(0,300)")); await pg.screenshot(path='/tmp/start.jpg',type='jpeg',quality=85)
        print('Skriptfehler',er,'| falsche Antworten gesamt',n0); await b.close()
asyncio.run(main())
