# Hüttentour und Glocknerrunde: zweiter Versuch und „Deine Antwort im Bild“ (28.12.2026). Wird von build.py aufgerufen.
# Die Dateien in antwort/ sind Kopien aus uwgymkni.github.io/quellen (antwortbild*.js, antwortbild.css, deute.js, umbau/zwilling.js); dort ändern und hierher kopieren.
import os
K=os.path.dirname(os.path.abspath(__file__))+'/antwort/'
rd=lambda f:open(K+f,encoding='utf8').read()
MOTOR='''/* Zahl falsch: sagen, was vermutlich passiert ist (deute). Wahrscheinlichkeiten dürfen auch in Prozent dastehen. */
function zvDeut(old){ var F=(old.rows||[]).filter(function(o){ return o.f&&typeof o.f.r==="number"; }); if(!F.length||F.length!==old.rows.length) return "";
  var V=F.map(function(o){ var v=zvZahl(o.inp.value); return o.f.test&&o.f.r<=1&&v>1&&v<=100?v/100:v; }), R=F.map(function(o){ return o.f.r; }); return F.length>1?deute(V,R):deute(V[0],R[0]); }
function zvZahl(s){ s=String(s).trim().replace(/\\s|%/g,"").replace(/[−–]/g,"-").replace(",","."); var m=/^(-?[\\d.]+)\\/([\\d.]+)$/.exec(s); return m?+m[1]/+m[2]:/^-?[\\d.]+$/.test(s)?+s:NaN; }
/* steht ein Bild dabei, bleibt von der allgemeinen Deutung nur, was sicher dazupasst */
function dtKurz(t){ var p=/^(Eine der beiden Zahlen stimmt schon\\. |Nur eine Zahl stimmt noch nicht\\. )/.exec(t), r=p?t.slice(p[0].length):t; return (p?p[0]:"")+(/^(Beide Zahlen stimmen|Die Beträge stimmen|Der Betrag stimmt|Das ist genau)/.test(r)?r:""); }
var ZV2=false;   /* erst im zweiten Anlauf richtig: zählt für den Klettergarten noch nicht als gekonnt */
'''
def antwort(k,t):
    def e(a,b):
        nonlocal t
        assert t.count(a)==1,(k,t.count(a),a[:90]); t=t.replace(a,b)
    e('function taskCard(sp,cx){',rd('deute.js')+MOTOR+rd('zwilling.js')+rd('antwortbild.js')+rd('antwortbild2.js')+rd('antwortbild4.js')+'function taskCard(sp,cx){')
    e('right.append(acts,hints,fb);\n  card.append(post,solHost);\n  var phase=0;\n  function evaluate(){','''var bildb=h("div",{});
  /* sp.bild(V, roh): V sind die eingegebenen Zahlen, roh die Eingaben als Text */
  function zeigBild(roh,ok){ var r=null, V; if(sp.bild&&roh&&roh.length){ V=roh.map(zvZahl); try{ r=AB.el(AB.ehrlich(sp,V,roh,ok)); }catch(e){ if(window.console) console.error(cx.kind,e); } } clr(bildb); if(r){ AB.platz(bildb,left,right); bildb.append(r); } return !!r; }
  right.append(acts,hints,fb,bildb);
  card.append(post,solHost);
  var phase=0, zvB=null;
  function evaluate(force){''')
    e('''if(rd!==true){ fb.hidden=false; fb.className="fb"; fb.innerHTML=rd; return; }
    var res=R.check(); tries++;''','''if(rd!==true&&!force){ fb.hidden=false; fb.className="fb"; fb.innerHTML=rd; return; }
    /* Zweiter Versuch: erst ein Hinweis, die Lösung kommt danach */
    var zv=!force&&!tries&&zvOK(sp)?zvSnap(R):null, dt=zv&&R.rows?zvDeut(R):"";
    if(zvB&&R.rows) R.rows.forEach(function(o){ if(o.el) o.el.classList.remove("ok","no"); });
    var res; try{ res=R.check(); }catch(err){ if(!force) throw err; res={ok:false,frac:0,msg:""}; }
    if(zv&&!res.ok){ tries=1; var R0=R; R=zvBack(sp,zv); var zm=zvMsg(sp,R0,R); R0.el.replaceWith(R.el); card.api.R=R;
      var mb=zeigBild(zv.v); if(mb) dt=/Die Größe stimmt/.test(bildb.textContent)?"":dtKurz(dt); if(!dt&&!tipN&&tips.length&&!mb) tipB.click();
      fb.hidden=false; fb.className="fb zv"; fb.innerHTML="<b class='v'>Noch nicht.</b> "+(dt?dt+" ":"")+(dt&&(zm.indexOf("Eingaben")<0||/^(Eine der beiden|Nur eine Zahl)/.test(dt))?"":zm)+" "+(tipN&&!dt&&!mb?"Der Tipp hilft dir weiter. ":"")+"Du hast noch einen Versuch.";
      evB.textContent="Noch einmal auswerten"; zvB=btn("Lösung zeigen",function(){ evaluate(true); },"ghost"); evB.before(zvB); tidy(card); return; }
    if(zvB) zvB.remove(); tries++;''')
    e('var gain=cx.onDone?cx.onDone(res.ok,{tips:tipN}):0;','if(R.rows&&(!res.ok||bildb.firstChild)) zeigBild(R.rows.map(function(o){ return o.inp.value; }),res.ok);\n    ZV2=tries>1; var gain=cx.onDone?cx.onDone(res.ok,{tips:tipN||(tries>1?1:0)}):0; ZV2=false;')
    # Rückmeldung und Bild liegen am iPad oft unter dem Fensterrand: hinscrollen, aber nur nach dem Tippen auf „Auswerten“
    e('function(){ evaluate(); },"prim")','function(){ evaluate(); AB.sicht(fb,bildb); },"prim")'); e('e.preventDefault(); evaluate(); }','e.preventDefault(); evaluate(); AB.sicht(fb,bildb); }')
    e('function trainLog(kind,ok){','function trainLog(kind,ok){ if(ZV2) ok=false;')
    e('.legb b{font:700 calc(14px*var(--z))/1.2 var(--ff-ui);display:flex;align-items:center;gap:6px}','.legb b{font:700 calc(13px*var(--z))/1.2 var(--ff-ui);display:flex;align-items:center;gap:4px;margin-right:-4px}')   # „Wanderweg“ lief am iPad aus der Kachel
    j=t.index('.fb.no{'); t=t[:j]+'.fb.zv{border-color:var(--lvM,#C98A00);background:color-mix(in srgb,var(--lvM,#C98A00) 9%,var(--panel))}\n'+rd('antwortbild.css').replace('var(--ui','var(--ff-ui')+t[j:]
    def setz(fn,js,nr=1):
        """fn: Funktion (biWertOf) oder Aufgabenart (b.pk); nr: die wievielte Fassung darin"""
        nonlocal t
        if fn=='w.vier': js=js.replace('AB_','§').replace('AB.','window.__AB.').replace('§','AB')   # dort heißt eine Anzahl AB
        a='G("'+fn+'",' if '.' in fn else 'function '+fn+'('; assert t.count(a)==1,(k,fn,t.count(a)); i=t.index(a); z=min(x for x in (t.find('\nfunction ',i+5),t.find('\nG("',i+5),len(t)) if x>0); j=i
        for _ in range(nr): j=t.index('fmt:"input",',j+1); assert j<z,(k,fn,nr)
        t=t[:j]+'bild:function(V,roh){ '+js+' },'+t[j:]
    def alle(fn,js,nr=1): setz(fn,'if(!V.every(isFinite)) return null; '+js,nr)      # nur mit vollständigen Eingaben
    def falsch(fn,js,nr=1): setz(fn,'var i=AB.erste(V.map(function(v,j){ return this.fields[j].test?AB.anteil(v):v; },this),this.fields); if(i<0) return null; '+js,nr)   # i: erstes falsches Feld
    def fest(id_,js):
        nonlocal t
        a='T("'+id_+'",'; assert t.count(a)==1,(k,id_); i=t.index(a); j=t.index('fmt:"input",',i); assert t.find('\nT("',i+5)>j,id_
        t=t[:j]+'bild:function(V,roh){ var i=AB.erste(V,this.fields); if(i<0) return null; '+js+' },'+t[j:]
    if k=='huette':   # x¹ ausgeschrieben sieht seltsam aus
        i=t.index('function t12Of('); j=t.index('\n}',i); s=t[i:j]; assert s.count('x^"+(n-1)')==4; t=t[:i]+s.replace('x^"+(n-1)','x"+(n>2?"^"+(n-1):"")')+t[j:]
    huette(setz,alle,falsch,fest) if k=='huette' else glockner(setz,alle,falsch); return t
def huette(setz,alle,falsch,fest):
    RE='var ys=[], al=0, j; for(j=0;j<n;j++) ys.push(f(a+(j+i)*w)); for(j=0;j<=n;j++) al+=f(a+j*w); if(AB.nah(f(a),0,1e-9)||AB.nah(f(a+n*w),0,1e-9)) al=null; var L=this.fields; if(AB.nah(V[0],L[1].r,.002)&&AB.nah(V[1],L[0].r,.002)) return AB.satz("Die beiden Werte sind vertauscht. Bei der Untersumme bleiben alle Rechtecke unter dem Graphen, sie ist die kleinere."); '
    falsch('st.wert',RE+'return AB.summe(V[i],ys,w,i,al,f,a);')
    fest('s3','var f=S3F, a=0, n=4, w=.5; '+RE+'return AB.summe(V[i],ys,w,i,al,f,a);')   # die erste Aufgabe der Station hat feste Zahlen
    falsch('s9Of','return AB.summe(V[i],i?ys.slice(1):ys.slice(0,4),w,i,ys.reduce(function(s,v){ return s+v; },0));')
    falsch('s13Of','var u=D/V[0]; return !(V[0]>0)?null:Math.round(V[0])!==V[0]?AB.satz("Streifen gibt es nur ganze. Rund auf, damit der Unterschied sicher klein genug ist."):AB.satz("Mach die Probe: Mit "+AB.D(num(V[0])+" Streifen")+" ist der Unterschied O − U = "+num(D)+" : "+num(V[0])+(AB.nah(u,+u.toFixed(3),1e-9)?" = ":" ≈ ")+num(+u.toFixed(u<.1?4:3))+". "+(u<tol-1e-12?"Das reicht, es geht aber auch schon mit weniger Streifen.":"Er soll kleiner als "+num(tol)+" sein."));')
    ST='var Q=AB.lies(roh[0],["x","C"]); if(!Q) return null; var q=function(x){ return Q({x:x,C:0}); }, f=pfn(fc), r=AB.ableitprobe(q,f); '
    setz('sfTermOf',ST+'return r;')
    setz('sfPunktOf',ST+'return r||(AB.nah(q(x0),y0,1e-6)?null:AB.satz("Die Ableitung passt. "+AB.D("Deine Funktion")+" hat an der Stelle "+num(x0)+" aber den Wert "+num(q(x0))+", es soll "+num(y0)+" sein. Dafür ist die Konstante C da."));')
    falsch('t12Of','return AB.satz(AB.nah(V[0],k)?"Leite F ab: Dabei kommt die Hochzahl "+n+" als Faktor dazu.":"Mach die Probe: Zu "+AB.D("a = "+num(V[0]))+" gehört als Stammfunktion "+num(V[0]/n)+" · x<sup>"+n+"</sup>. In F steht aber "+num(k)+" · x<sup>"+n+"</sup>.");')
    falsch('biWertOf','return a<b?AB.integral(pfn(fc),a,b,V[0],pv(F,a),pv(F,b),areaOf(fc,a,b)):null;')
    alle('biGrenzeOf','return AB.grenzeb(k,v,V[0]);')
    falsch('biKontextOf','return AB.integral(pfn(fc),0,T0,V[0],0,v);')
    falsch('i9Of','var A=numInt(function(x){ return Math.abs(f(x)); },0,b,800), r=AB.gleichgross(f,0,b,V[0]); if(AB.nah(V[0],A,.02)&&!AB.nah(A,I0,.02)) r.s="Das ist der Flächeninhalt. Beim Integral zählt aber negativ, was unter der Achse liegt."; return r;')
    falsch('i10Of','return AB.satz(AB.nah(V[0],-v)?"Die Größe stimmt. Gerechnet wird g("+num(b)+") − g("+num(a)+"), also obere minus untere Grenze.":AB.nah(V[0],g[b]+g[a])?"g("+num(a)+") wird abgezogen, du hast es addiert.":AB.nah(V[0],g[b])?"Das ist g("+num(b)+"). Davon muss noch g("+num(a)+") = "+num(g[a])+" weg.":"g ist eine Stammfunktion. Das Integral ist deshalb die Differenz zweier Werte aus der Tabelle: an der oberen und an der unteren Grenze.");')
    falsch('flWertOf','return AB.integral(pfn(fc),a,b,V[0],pv(F,a),pv(F,b));')
    falsch('flNullOf','if(AB.nah(V[0],-A,.011)) return AB.satz("Die Größe stimmt. Ein Flächeninhalt ist aber nie negativ."); var r=AB.gleichgross(function(x){ return Math.abs(x*x-c*c); },-c,c,V[0]); if(AB.nah(V[0],A/2,.011)) r.s=AB.D("Das rosa Rechteck")+" hat deinen Wert. Das ist nur die halbe Fläche, sie reicht von "+num(-c)+" bis "+num(c)+"."; if(!up) r.s="Die Fläche liegt unter der Achse, hier ist sie nach oben geklappt. "+r.s; return r;')
    falsch('flBilOf','if(i===0) return AB.integral(pfn(fc),a,b,V[0],pv(F,a),pv(F,b),A); var r=AB.gleichgross(function(x){ return Math.abs(x-r0); },a,b,V[1]); if(AB.nah(V[1],Math.abs(I0),.011)) r.s="Das ist der Betrag des Integrals. Die Stücke über und unter der Achse heben sich dabei zum Teil auf. Teil bei der Nullstelle "+num(r0)+" und rechne beide Stücke für sich."; else if(V[1]<0) r=AB.satz("Ein Flächeninhalt ist nie negativ."); else r.s="Beim Flächeninhalt zählt auch das Stück unter der Achse positiv, hier ist es nach oben geklappt. "+r.s; return r;'.replace('r0','(-fc[0])'))
    falsch('a9Of','return AB.gleichgross(f,a,b,V[0]);')
    falsch('a10Of','if(AB.nah(V[0],-A,.011)) return AB.satz("Die Größe stimmt. Du hast den oberen vom unteren Graphen abgezogen, es gehört umgekehrt."); var r=AB.gleichgross(function(x){ return F(x)-Gf(x); },lo,hi,V[0]); r.s="Im Bild ist die Differenz f(x) − g(x) zwischen den Schnittstellen gezeichnet. "+r.s; return r;')
    alle('a13Of','return AB.teilen(function(x){ return x*x; },a,b,V[0]);')
    falsch('w1Of','if(AB.nah(V[0],z0*T0)) return AB.satz("So viel wäre es, wenn die Rate die ganze Zeit "+num(z0)+" L/min bliebe. Sie nimmt aber ab."); var r=AB.gleichgross(f,0,T0,V[0]); if(AB.nah(V[0],2*(z0+z1)/2*T0)) r.s=AB.D("Das rosa Rechteck")+" hat deinen Wert und ist doppelt so groß wie die Fläche. Beim Trapez werden die beiden Seiten addiert und dann halbiert."; return r;')
    falsch('w3Of','if(AB.nah(V[0],v0*t3)) return AB.satz("So viel wäre es, wenn die Pflanze die ganze Zeit mit "+num(v0)+" cm pro Woche wachsen würde. Am Anfang und am Ende wächst sie aber langsamer."); return AB.gleichgross(f,0,t3,V[0]);')
    falsch('w4Of','if(AB.nah(V[0],v0*T0)) return AB.satz("So weit käme der Pkw in "+num(T0)+" s, wenn er gar nicht bremsen würde."); return AB.gleichgross(f,0,T0,V[0]);')
    falsch('w5Of','return AB.satz(AB.nah(V[0],2*W,.0011)?"Du hast mit der größten Kraft gerechnet. Sie ist aber nicht von Anfang an so groß, sie wächst erst von 0 an.":AB.nah(V[0],W*1e4)||AB.nah(V[0],W*100)?"Die Strecke gehört in Metern eingesetzt: "+num(s*100)+" cm sind "+num(s)+" m.":AB.nah(V[0],k*s,.0011)?"Das ist die Kraft am Ende. Die Arbeit ist die Fläche unter dem Graphen von F.":"Die Arbeit ist die Fläche unter dem Graphen von F(x) = "+num(k)+"x, hier ein Dreieck mit den Seiten "+num(s)+" und "+num(k*s)+".");')
    falsch('w6Of','var r=AB.gleichgross(f,0,t2,V[0]); if(AB.nah(V[0],pv(R,t1),.6)) r.s="So viel ist nach "+t1+" Stunden im Becken. Danach fließt aber wieder Wasser ab."; return r;')
    PI='AB.nah(V[0],%s/Math.PI,.011)?AB.satz("Der Faktor π fehlt noch."):'
    falsch('r1Of','return '+PI%'V0'.replace('V0','(Math.PI*k*k*h*h*h/3)')+'AB.nah(V[0],Math.PI*k*k*h*h*h,.02)?AB.satz("Das ist der Zylinder rundherum. In ihm hat der Kegel nur ein Drittel des Platzes."):AB.nah(V[0],Math.PI*k*h*h/2,.02)?AB.satz("Unter dem Integral steht f(x)², denn jede Scheibe ist ein Kreis mit dem Radius f(x)."):null;')
    falsch('r3Of','if(AB.nah(V[0],m*b,.011)&&b!==1) return AB.satz("Das ist das Integral. Für den Mittelwert wird noch durch die Länge "+num(b)+" des Intervalls dividiert."); if(AB.nah(V[0],f(b)/2,.011)) return AB.satz("Das ist die Mitte zwischen kleinstem und größtem Wert. Die Kurve ist aber über weite Strecken niedriger."); return AB.gleichgross(f,0,b,V[0]*b);')
    falsch('r4Of','return '+PI%'(4/3*Math.PI*r*r*r)'+'AB.nah(V[0],2/3*Math.PI*r*r*r,.02)?AB.satz("Das ist nur die halbe Kugel. Integriert wird von "+num(-r)+" bis "+num(r)+"."):AB.nah(V[0],4*Math.PI*r*r,.02)&&r!==3?AB.satz("Das ist die Oberfläche der Kugel."):null;')
    falsch('r5Of','return '+PI%'(Math.PI*h*h/(2*k))'+'AB.nah(V[0],Math.PI*h*h/k,.02)?AB.satz("Das ist der Zylinder rundherum. Das Paraboloid füllt genau die Hälfte davon."):null;')
    falsch('w12Of','return AB.satz(AB.nah(V[0],J/Vin,.011)?"Es gehört umgekehrt: Dividiert wird durch das Integral ohne a.":"Mach die Probe: Mit "+AB.D("a = "+num(V[0]))+" ist das Integral "+num(V[0]*J)+". Es soll "+num(Vin)+" sein.");')
    falsch('r7Of','return AB.satz(V[0]<0?"Der Graph liegt über der Achse, das Integral ist deshalb positiv.":AB.nah(V[0],k/n,.011)?"Beim Integrieren steigt die Hochzahl um 1. Aus −"+n+" wird −"+(n-1)+", und durch diese neue Hochzahl wird dividiert.":AB.nah(V[0],k,.011)?"Das ist der Funktionswert bei x = 1, also die Höhe der Kurve am linken Rand. Gesucht ist die Fläche rechts davon.":"Setz zur Probe statt ∞ eine große Zahl ein, zum Beispiel b = 100. Der zweite Summand ist dann schon fast 0.");')
    falsch('r6Of','var ru=/Kreis/.test(Q.t), G=numInt(function(z){ return Math.sqrt(Q.A(z)/(ru?Math.PI:1)); },Q.z[0],Q.z[1],800), r; if(AB.nah(V[0],G,.011)||ru&&AB.nah(V[0],G*Math.PI,.011)) return AB.satz("Du hast "+(ru?"den Radius":"die Seitenlänge")+" integriert. Gebraucht wird in jeder Höhe der Flächeninhalt des Querschnitts, also zuerst quadrieren."); if(ru&&AB.nah(V[0],Q.V/Math.PI,.011)) return AB.satz("Der Faktor π fehlt noch."); if(V[0]<=0) return AB.satz("Ein Volumen ist immer größer als 0."); r=AB.gleichgross(Q.A,Q.z[0],Q.z[1],V[0]); r.s="Hier ist zu jeder Höhe z der Inhalt des Querschnitts aufgetragen. Die Fläche unter der Kurve ist das Volumen. "+r.s; return r;')
    falsch('r8Of','return AB.satz(AB.nah(V[0],h-1,.011)?"So hoch steht die Flüssigkeit über dem Boden. Gemessen wird aber vom Nullpunkt aus, der Boden liegt bei y = 1.":!(V[0]>1)?"Der Boden des Glases liegt bei y = 1, die Marke muss darüber sein.":V[0]>10?"Das Glas ist nur 10 cm hoch.":"Mach die Probe: Bis zur Höhe "+AB.D(num(V[0])+" cm")+" passen "+num(Math.PI/2*(V[0]-1)*(V[0]-1),1)+" ml ins Glas. Es sollen "+num(Vml)+" ml sein.");')
def glockner(setz,alle,falsch):
    falsch('w.halb','var v=AB.anteil(V[0],r), n=function(x){ return AB.nah(v,x,.0011)&&!AB.nah(r,x,.0011); }; return v>1||v<0?AB.satz("Eine Wahrscheinlichkeit liegt immer zwischen 0 und 1."):n(a+b)?AB.satz("Du hast addiert. Der Fall, dass beides eintritt, zählt dabei doppelt."):n(a*b)?AB.satz("Das ist die Wahrscheinlichkeit, dass beides eintritt."):n((1-a)*(1-b))?AB.satz("Das ist die Wahrscheinlichkeit, dass keines der beiden Ereignisse eintritt."):n(1-r)?AB.satz("Das ist die Wahrscheinlichkeit für das Gegenteil."):n(a*(1-b))||n(b*(1-a))?AB.satz("Das ist nur einer der möglichen Fälle."):AB.satz("Es gibt vier Fälle: beides, nur das erste, nur das zweite, keines. Zusammen haben sie die Wahrscheinlichkeit 1. Such die Fälle, die hier passen.");')
    LP='var g=%s, m=%s, v=AB.anteil(V[i],g/m); return AB.satz(v>1||v<0?"Eine Wahrscheinlichkeit liegt immer zwischen 0 und 1.":AB.nah(v,g/(m-g),.0011)?"Du hast durch die ungünstigen Fälle dividiert. In den Nenner gehören alle, also "+m+".":AB.nah(v,1-g/m,.0011)?"Das ist die Wahrscheinlichkeit für das Gegenteil.":"Mach die Probe: "+AB.D(AB.pr(v))+" von "+m+" wären "+AB.z(m*v,1)+" günstige. Zähl sie noch einmal.");'
    falsch('w.laplace',LP%('[r,r+g_][i]'.replace('g_','g'),'n')); falsch('w.laplace',LP%('[ev.k.length,e2.k.length][i]','6'),2)
    falsch('w.gegen','return AB.mindestens(AB.anteil(V[0],1-Math.pow(1-c.p,n)),c.p,n);')
    falsch('w.baum','var v=AB.anteil(V[i],i?pV:pRR), e=mit?n-1:n, x=i?2*r*b/(n*e):r*(mit?r-1:r)/(n*e), y=i?pV:pRR; return AB.satz(v>1||v<0?"Eine Wahrscheinlichkeit liegt immer zwischen 0 und 1.":AB.nah(v,x,.0011)&&!AB.nah(x,y,.0011)?mit?"Du hast nach dem ersten Zug eine Kugel weniger gerechnet. Hier wird sie aber zurückgelegt.":"Du hast beide Male gleich gerechnet. Beim zweiten Zug fehlt aber schon eine Kugel.":i&&AB.nah(v,pV/2,.0011)?"Das ist erst ein Weg im Baum, zum Beispiel zuerst rot und dann blau. Es geht auch umgekehrt.":!i&&AB.nah(v,r/n,.0011)?"Das ist erst der erste Zug.":!i&&v>r/n?"Schon die erste Kugel ist nur mit "+AB.pr(r/n)+" rot. Dass beide rot sind, muss seltener sein.":"Such den Weg im Baum und multipliziere die Zahlen an seinen Ästen"+(i?". Hier gibt es zwei passende Wege, die werden addiert.":"."));')
    falsch('w.vier','var v=AB.anteil(V[i],.3); return AB.satz(i&&AB.nah(v,AB_/N,.0011)?"Gefragt ist nur die Teilgruppe „"+c.A+"“. Dividiert wird deshalb durch "+A+", nicht durch alle "+N+".":i&&AB.nah(v,AB_/(AB_+nAB),.0011)?"Du hast auf „"+c.B+"“ bezogen. Vorausgesetzt ist aber „"+c.A+"“, also die "+A+".":!i&&AB.nah(v,AB_/A,.0011)?"Hier zählen alle "+N+", du hast nur durch "+A+" dividiert.":"Such die Zahl, bei der beides zutrifft. "+(i?"Dividiert wird durch die Zahl derer mit „"+c.A+"“.":"Dividiert wird durch alle."));')
    falsch('z.fehlt','var v=AB.anteil(V[i],.3), s=1-ps[hole]; return AB.satz(i===0?"Mach die Probe: Mit "+AB.D(num(V[0]))+" wäre die Summe aller Wahrscheinlichkeiten "+num(+(s+v).toFixed(4))+". Sie muss genau 1 sein.":AB.nah(v,pge-ps[k],.0011)?"Bei ≥ gehört auch "+num(xs[k])+" selbst dazu.":AB.nah(v,1-pge,.0011)?"Das ist die Wahrscheinlichkeit für alles, was kleiner als "+num(xs[k])+" ist.":"Zähl die Wahrscheinlichkeiten aller Werte ab "+num(xs[k])+" zusammen. Die fehlende gehört dazu, wenn ihr Wert mindestens so groß ist.");')
    alle('z.ew','return AB.erste(V,this.fields)<0?null:AB.schwerpunkt(xs,ps,V[0]);')
    falsch('z.var','var w=vr(xs,ps), q=w+E*E; return i===0?AB.schwerpunkt(xs,ps,V[0]):i===1?AB.nah(V[1],q,.011)?AB.satz("Das ist der Erwartungswert von X². Davon muss noch E(X)² = "+num(+(E*E).toFixed(4))+" weg."):AB.nah(V[1],Math.sqrt(w),.011)?AB.satz("Das ist schon die Standardabweichung. Die Varianz ist ihr Quadrat."):V[1]<0?AB.satz("Eine Varianz ist nie negativ, sie besteht aus lauter Quadraten."):AB.satz("Nimm für jeden Wert den Abstand zu E(X), quadriere ihn und multipliziere mit der Wahrscheinlichkeit. Zum Schluss alles addieren."):AB.nah(V[2],w,.011)?AB.satz("Das ist die Varianz. Die Wurzel fehlt noch."):null;')
    falsch('z.spiel','if(i===0){ if(AB.nah(V[0],aus)) return AB.satz("Das ist die erwartete Auszahlung. Davon geht noch der Einsatz von "+e+" € weg."); return AB.schwerpunkt(xs,ps,V[0]); } return AB.satz(AB.nah(V[1],Math.abs(E))?"Das ist, was man pro Spiel im Schnitt "+(E<0?"verliert":"gewinnt")+". Gefragt ist der Einsatz, bei dem das 0 wird.":"Mach die Probe: Bei "+AB.D(AB.geld(V[1])+" €")+" Einsatz bleiben im Schnitt "+AB.geld(+(aus-V[1]).toFixed(3))+" € pro Spiel. Fair heißt, es bleibt genau 0.");')
    falsch('z.halb','return AB.satz("Mach die Probe: Mit "+AB.D("a = "+AB.geld(V[0])+" €")+" bekommt man im Schnitt "+w+"/"+n+" · "+AB.geld(V[0])+" € = "+AB.geld(+(V[0]*w/n).toFixed(3))+" € zurück. Der Einsatz ist "+e+" €, fair heißt gleich viel.");')
    falsch('b.koeff','var x=V[0], o=1, u=1, j; for(j=0;j<k;j++){ o*=n-j; u*=j+1; } return AB.satz(x===o?"So viele Möglichkeiten gibt es, wenn die Reihenfolge zählt. Jede Auswahl kommt dabei "+u+"-mal vor.":x===n*k?"Du hast multipliziert. Gefragt ist, auf wie viele Arten man "+k+" aus "+n+" auswählen kann.":x===Math.pow(n,k)||x===Math.pow(k,n)?"Bei einer Potenz dürfte sich jedes Mal alles wiederholen. Hier wird jede Stelle höchstens einmal gewählt.":x===Cnk(n,k-1)||x===Cnk(n,k+1)?"Das ist die Zahl daneben im Pascalschen Dreieck. Achte auf k = "+k+".":"Gefragt ist der Binomialkoeffizient „"+n+" über "+k+"“: "+n+"! dividiert durch "+k+"! und durch "+(n-k)+"!.");')
    BI=lambda a,b,i='0': 'return AB.saeulen(B.n,B.p,%s,%s,V[%s]);'%(a,b,i)
    falsch('b.pk',BI('k','k')); falsch('b.halb',BI('k','k')); falsch('a.hoechst',BI('0','k')); falsch('a.mind1',BI('1','B.n'))
    falsch('b.pfad','if(i===0) return AB.nah(V[0],all,.0011)?AB.satz("Das sind alle Wege mit "+k+" Treffern. Bei (1) steht die Reihenfolge aber fest, es ist nur ein einziger Weg."):AB.satz("Ein einziger Weg: "+k+"-mal hintereinander "+num(B.p)+", dann "+(B.n-k)+"-mal "+num(B.q)+". Multipliziere alles.");  '+BI('k','k','1'))
    falsch('b.ctx','return AB.saeulen(B.n,B.p,i?k:0,i?k:0,V[i]);')
    falsch('a.mind','return AB.saeulen(B.n,B.p,i?a:k,i?b:B.n,V[i]);')
    falsch('a.mu','return AB.satz(i===0?AB.nah(V[0],B.n*B.q)?"Das ist die erwartete Zahl der Nieten. Gefragt sind die Treffer.":"Der Erwartungswert ist n · p: Von "+B.n+" Versuchen gelingen im Schnitt "+num(B.p*100)+" %.":AB.nah(V[1],sd*sd)?"Das ist die Varianz. Die Wurzel fehlt noch.":AB.nah(V[1],Math.sqrt(mu))?"Unter der Wurzel fehlt noch der Faktor 1 − p.":"σ ist die Wurzel aus n · p · (1 − p) = "+num(+(sd*sd).toFixed(4))+".");')
    alle('a.n','return AB.erste(V,this.fields)<0?null:AB.versuche(V[0],p,t);')
    falsch('a.halb','return AB.saeulen(n,p,cap+1,n,V[0]);')
    alle('n.ablesen','return AB.glocken(mu,s,V[0],V[1]);')
    falsch('n.sigma','var v=AB.anteil(V[0],.3), j=[.6827,.9545,.9973].findIndex(function(x){ return Math.abs((out?1-x:x)-v)<.0031; }); if(j>=0&&j+1!==k) return AB.satz("Das gehört zum Bereich μ ± "+(j+1)+"σ. Hier reicht das Intervall nach jeder Seite "+(k===1?"genau ein σ":"zwei σ")+" weit."); return AB.glocke(N.mu,N.s,lo,hi,V[0],out);')
    GL=lambda a,b,i: 'AB.glocke(N.mu,N.s,%s,%s,V[%s])'%(a,b,i)
    falsch('n.flaeche','return i?'+GL('b','Infinity','1')+':'+GL('-Infinity','a','0')+';'); falsch('r.ein','return i?'+GL('b','Infinity','1')+':'+GL('-Infinity','a','0')+';'); falsch('r.zw','return '+GL('a','b','0')+';')
    falsch('n.halb','return AB.satz(i===0?!(V[0]>lo&&V[0]<hi)?"μ liegt genau in der Mitte des Intervalls. "+AB.D(num(V[0]))+" liegt gar nicht darin.":"Von "+AB.D(num(V[0]))+" sind es "+num(+(V[0]-lo).toFixed(4))+" bis zur unteren und "+num(+(hi-V[0]).toFixed(4))+" bis zur oberen Grenze. μ liegt genau in der Mitte.":AB.nah(V[1],hi-lo)?"Das ist die ganze Breite des Intervalls. σ zählt aber von der Mitte aus.":k===2&&AB.nah(V[1],2*N.s)?"Bis zum Rand sind es hier zwei σ, denn bei 95,4 % reicht der Bereich von μ − 2σ bis μ + 2σ.":"Von der Mitte bis zum Rand sind es "+num(+((hi-lo)/2).toFixed(4))+". Das sind bei "+(k===1?"68,3 % genau ein σ.":"95,4 % zwei σ."));')
    alle('r.quant','return AB.erste(V,this.fields)<0?null:AB.grenze(N.mu,N.s,V[0],p,!!c.low&&!c.q,N.u);')
    alle('r.sym','return AB.erste(V,this.fields)<0?null:AB.mitte(N.mu,N.s,V[0],V[1],g);')
    alle('r.sigma','return AB.erste(V,this.fields)<0?null:AB.streuung(N.mu,a,p,V[0],N.u);')
