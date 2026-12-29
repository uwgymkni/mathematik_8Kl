# Hüttentour, Glocknerrunde und Teil 2: zweiter Versuch und „Deine Antwort im Bild“ (28.12.2026). Wird von build.py aufgerufen.
# Die Dateien in antwort/ sind Kopien aus uwgymkni.github.io/quellen (antwortbild*.js, antwortbild.css, deute.js, umbau/zwilling.js); dort ändern und hierher kopieren.
import os
K=os.path.dirname(os.path.abspath(__file__))+'/antwort/'
rd=lambda f:open(K+f,encoding='utf8').read()
M2=open(os.path.dirname(K[:-1])+'/teil2.js',encoding='utf8').read()
def flick(t,L):
    for a,b in L:
        assert t.count(a)==1,(t.count(a),a[:90]); t=t.replace(a,b)
    return t
# Was in der 8. Klasse nichts verloren hat: verrät nur die Zahl oder rät einen Fehler, den es hier nicht gibt
DEUTE=flick(rd('deute.js'),[("  if (g(v, 2 * r)) return 'Das ist genau doppelt so viel.';\n  if (g(v, r / 2)) return 'Das ist genau die Hälfte.';\n",""),
    ("  if (b !== 1 && r > 0 && g(v, r * r) && !g(r, 2)) return 'Zum Schluss fehlt noch die Wurzel.';\n  if (b !== 1 && v > 0 && r > 0 && g(v * v, r)) return 'Eine Wurzel zu viel, oder ein Quadrat ist vergessen.';\n",""),
    ("  if (b < 3 && b % 1 && g(v, r - 1)) return 'Genau 1 daneben. Änderungsfaktor und relative Änderung unterscheiden sich um 1.';\n  if (b < 1 && g(v, r + 1)) return 'Genau 1 daneben. Änderungsfaktor und relative Änderung unterscheiden sich um 1.';\n",""),
    ("  if (!g(b, 1) && g(v, 1 / r)) return 'Das ist der Kehrwert. Zähler und Nenner sind vertauscht.';\n",""),
    ("  if (r > 1 && r < 100 && g(v, 100 - r) && !g(r, 50)) return 'Das ist der Rest auf 100. Ist das Gegenteil gefragt?';\n",""),
    ("if (g(v, r, .02)) return","if (g(v, r, .02) && (v % 1 || r % 1)) return")])
# Sätze und Farben in den gemeinsamen Bildern. Die Dateien in antwort/ bleiben Kopien, hier wird nur für die 8. Klasse nachgezogen
# Nach „Auswerten“ nur so weit rollen, dass das Eingabefeld sichtbar bleibt
BILD1=flick(rd('antwortbild.js'),[('if(!r.height||r.bottom<=innerHeight-8) return; try{ e.scrollIntoView({block:r.height>innerHeight-140?"start":"nearest",behavior:','if(!r.height||r.bottom<=innerHeight-8) return; var a=fb.parentNode&&fb.parentNode.querySelector(".ans"), o=a?a.getBoundingClientRect().top-14:1e9; try{ scrollBy({top:Math.max(0,Math.min(r.bottom-innerHeight+18,o)),behavior:')])
BILD4=flick(rd('antwortbild4.js'),[
    # Passt das Rechteck nicht ins Bild, steht dabei, wie weit es wirklich reicht
    ('var tief=w[0]<-sp*.2; F.text([a,0]','var raus=abs(m-h)>1e-9; if(raus) F.text([(a+b)/2,m],(h>m?"↑":"↓")+" bis "+z(+h.toFixed(2)),"dein",0,h>m?22:-10); var tief=w[0]<-sp*.2; F.text([a,0]'),
    ('return {b:F.svg,s:nah(v,r,.011)','return {b:F.svg,raus:raus,s:nah(v,r,.011)'),
    ('D("Das rosa Rechteck")+" hat genau deinen Wert. So "','D("Das rosa Rechteck")+(raus?" reicht weit über das Bild hinaus. So ":" ist so groß wie dein Ergebnis. So ")'),
    ('D("Das rosa Rechteck")+" hat genau deinen Wert. Es ist "','D("Das rosa Rechteck")+" ist so groß wie dein Ergebnis. Es ist "'),
    ('nah(v,r,.011)?"Rechteck und Fläche sind gleich groß."','nah(v,r,.011)?"Dein Ergebnis liegt ganz knapp daneben. Rechne noch einmal genau nach."'),
    # Gold bleibt gold: Rosa nur dort, wo es nicht gefragt ist, dazu ein rosa Balken unter der Achse über den ganzen Bereich der Antwort
    ('if(M) M.forEach(function(k){ F.fl(k[0],k[1],"dein",.34); });','if(M) M.forEach(function(k){ (aussen?[[max(k[0],A),min(k[1],B)]]:[[k[0],min(k[1],A)],[max(k[0],B),k[1]]]).forEach(function(q){ F.fl(q[0],q[1],"dein",.34); }); var u=F.kl(k[0]), o=F.kl(k[1]), y=F.Y(0)+5; if(o>u) E("path",{class:"ab-l ab-dein","stroke-width":5,d:"M"+(F.X(u)+4).toFixed(1)+" "+y+"H"+(F.X(o)-4).toFixed(1)},F.svg); });'),
    ('F.zahl=function(x,c,dx){ if(x>F.x0&&x<F.x1){ F.strecke([x,0],[x,F.f(x)],c||"st",2.2); F.text([x,0],z(x),c||"ink",dx||0,24); } };','F.zahl=function(x,c,dx){ if(x>F.x0&&x<F.x1){ F.strecke([x,0],[x,F.f(x)],c||"st",2.2); F.text([x,0],z(x),c||"ink",dx||0,28); } };'),
    ('F.merk(F.Y(0)+26,4)','F.merk(F.Y(0)+31,4)'),
    ('txt=D("Dein Wert")+" gehört zu "+nm(M[0][0],M[0][1])+". Gefragt ist die goldene Fläche."','txt=D("Dein Wert")+" gehört zu "+nm(M[0][0],M[0][1])+", das ist der Bereich über dem rosa Balken. Gefragt ist die goldene Fläche."'),
    # Einzahl, Rundung auf 100 % und „passt“ nur, wenn es wirklich passt
    ('Es gibt aber viele Wege mit genau "+A+" Treffern."','Es gibt aber viele Wege mit genau "+(A===1?"einem Treffer.":A+" Treffern.")'),
    ('if(!geg&&!W&&A===B){ s=','if(!geg&&!W&&A===B&&C>1){ s='),
    ('"Das sind nur die "+A+" Treffer. Die übrigen','(A===1?"Das ist nur der eine Treffer":"Das sind nur die "+A+" Treffer")+". Die übrigen'),
    ('"Treffer und Nieten sind vertauscht. Die Wahrscheinlichkeit "+z(p)+" gehört zu den "+A+" Treffern."','"Treffer und Nieten sind vertauscht. Die Wahrscheinlichkeit "+z(p)+" gehört zu einem Treffer, "+z(1-p)+" zu einer Niete."'),
    ('if(Math.round(v)!==v) return S("Gesucht ist eine ganze Zahl. Bei "+z(v)+" Versuchen musst du aufrunden."); var w=1-Math.pow(1-p,v)','var g=Math.ceil(v), q=function(n){ return 1-Math.pow(1-p,n); }, pr=function(w){ return w<1&&w>.9995?"mehr als 99,9 %":AB.pr(w); }; if(g!==v) return S(q(g)>=t&&q(g-1)<t?"Gesucht ist eine ganze Zahl. Bei "+z(v)+" Versuchen musst du aufrunden.":"Gesucht ist eine ganze Zahl. Auch gerundet passt dein Wert aber noch nicht."); var w=1-Math.pow(1-p,v)'),
    ('"Mach die Probe: Bei "+D(z(v)+" Versuchen")','"Mach die Probe: Bei "+D(z(v)+(v===1?" Versuch":" Versuchen"))'),
    ('eng(q,p,.003)?"Der Anteil passt."','eng(q,p,.003)?"Ganz knapp daneben. Rechne mit genauen Werten und runde erst am Schluss."'),
    ('eng(q,p,.002)?"Der Anteil passt."','eng(q,p,.002)?"Ganz knapp daneben. Rechne mit genauen Werten und runde erst am Schluss."'),
    ('sy&&eng(q,g,.004)?"Der Bereich passt."','sy&&eng(q,g,.004)?"Ganz knapp daneben. Rechne mit genauen Werten und runde erst am Schluss."'),
    ('"Gefragt ist die goldene Fläche. Die ganze Fläche unter der Kurve ist 1, "+(v>r?"dein Wert ist dafür zu groß.":"dein Wert ist dafür zu klein.")','"Gefragt ist die goldene Fläche. Schätz am Bild, welcher Teil von 100 % golden ist: Dein Wert ist "+(v>r?"zu groß.":"zu klein.")')])
MOTOR='''/* Zahl falsch: sagen, was vermutlich passiert ist (deute). Wahrscheinlichkeiten dürfen auch in Prozent dastehen. */
function zvDeut(old){ var F=(old.rows||[]).filter(function(o){ return o.f&&typeof o.f.r==="number"; }); if(!F.length||F.length!==old.rows.length) return "";
  var V=F.map(function(o){ var v=zvZahl(o.inp.value,o.f); return o.f.test&&o.f.r<=1&&v>1&&v<=100?v/100:v; }), R=F.map(function(o){ return o.f.r; }); var t=F.length>1?deute(V,R):deute(V[0],R[0]);
  /* Prozent und Gegenteil gibt es nur bei Wahrscheinlichkeiten (Felder mit test) */
  return F.every(function(o){ return o.f.test; })?t:t.replace(/Das ist der Rest auf 1, also das Gegenteil von dem, was gefragt ist\\./,"").replace("Die Ziffern stimmen. Hast du Prozent und Dezimalzahl verwechselt?","Die Ziffern stimmen, das Komma sitzt falsch.").trim(); }
function zvZahl(s,f){ if(f&&f.test&&/%/.test(s)) return zvZahl(String(s).replace(/%/g,""))/100; s=String(s).trim().replace(/\\s|%/g,"").replace(/[−–]/g,"-").replace(",","."); var m=/^(-?[\\d.]+)\\/([\\d.]+)$/.exec(s); return m?+m[1]/+m[2]:/^-?[\\d.]+$/.test(s)?+s:NaN; }
/* steht ein Bild dabei, bleibt von der allgemeinen Deutung nur, was sicher dazupasst */
function dtKurz(t){ var p=/^(Eine der beiden Zahlen stimmt schon\\. |Nur eine Zahl stimmt noch nicht\\. )/.exec(t), r=p?t.slice(p[0].length):t; return (p?p[0]:"")+(/^(Beide Zahlen stimmen|Die Beträge stimmen|Der Betrag stimmt)/.test(r)?r:""); }
var ZV2=false;   /* erst im zweiten Anlauf richtig: zählt für den Klettergarten noch nicht als gekonnt */
'''
def antwort(k,t):
    def e(a,b):
        nonlocal t
        assert t.count(a)==1,(k,t.count(a),a[:90]); t=t.replace(a,b)
    # Leere Felder heißen leer. Ein Prozentzeichen zählt: 0,59 % ist nicht 0,59
    e('function judge(f,raw){','function judge(f,raw){\n    if(!String(raw).trim()) return {ok:false,note:"Hier steht nichts. "};')
    e('if(f.test) return {ok:!!f.test(v),note:f.testNote&&!f.test(v)?f.testNote(v):""};','var pz=/%/.test(raw); if(pz&&!f.test&&!/%/.test((f.l||"")+(f.u||""))&&!/in Prozent|viele? Prozent|Prozentsatz/i.test(sp.q||"")) return {ok:false,note:"Gefragt ist hier keine Prozentzahl. Lass das Zeichen % weg. "};\n    if(f.test) return {ok:!!f.test(v,pz),note:f.testNote&&!f.test(v,pz)?f.testNote(v,pz):""};')
    e('function taskCard(sp,cx){',DEUTE+MOTOR+rd('zwilling.js')+BILD1+rd('antwortbild2.js')+BILD4+(INTEGRAL if k=='huette' else '')+'function taskCard(sp,cx){')
    e('right.append(acts,hints,fb);\n  card.append(post,solHost);\n  var phase=0;\n  function evaluate(){','''var bildb=h("div",{});
  /* sp.bild(V, roh): V sind die eingegebenen Zahlen, roh die Eingaben als Text */
  function zeigBild(roh,ok){ var r=null, V; if(sp.bild&&roh&&roh.length){ V=roh.map(function(s,i){ return zvZahl(s,(sp.fields||[])[i]); }); try{ r=AB.el(AB.ehrlich(sp,V,roh,ok)); }catch(e){ if(window.console) console.error(cx.kind,e); } } clr(bildb); if(r){ AB.platz(bildb,left,right); bildb.append(r); } return !!r; }
  right.append(acts,hints,fb,bildb);
  card.append(post,solHost);
  var phase=0, zvB=null, zvS='';
  function evaluate(force){''')
    e('''if(rd!==true){ fb.hidden=false; fb.className="fb"; fb.innerHTML=rd; return; }
    var res=R.check(); tries++;''','''if(rd!==true&&!force){ fb.hidden=false; fb.className="fb"; fb.innerHTML=rd; return; }
    /* Zweimal getippt oder nichts geändert: Der zweite Versuch bleibt erhalten */
    if(zvB&&!force&&JSON.stringify(zvSnap(R))===zvS){ if(!fb.querySelector(".zvg")) fb.insertAdjacentHTML("beforeend"," <span class='zvg'>Das ist noch dieselbe Antwort. Ändere sie oder tipp auf „Lösung zeigen“.</span>"); return; }
    /* Zweiter Versuch: erst ein Hinweis, die Lösung kommt danach */
    var zv=!force&&!tries&&zvOK(sp)?zvSnap(R):null, dt=zv&&R.rows?zvDeut(R):"";
    if(zvB&&R.rows) R.rows.forEach(function(o){ if(o.el) o.el.classList.remove("ok","no"); });
    var res; try{ res=R.check(); }catch(err){ if(!force) throw err; res={ok:false,frac:0,msg:""}; }
    if(zv&&!res.ok){ tries=1; var R0=R; R=zvBack(sp,zv); var zm=zvMsg(sp,R0,R); R0.el.replaceWith(R.el); card.api.R=R; zvS=JSON.stringify(zvSnap(R));
      var mb=zeigBild(zv.v); if(mb) dt=/Die Größe stimmt/.test(bildb.textContent)?"":dtKurz(dt); if(!dt&&!tipN&&tips.length&&!mb) tipB.click();
      fb.hidden=false; fb.className="fb zv"; fb.innerHTML="<b class='v'>Noch nicht.</b> "+(dt?dt+" ":"")+(dt&&(zm.indexOf("Eingaben")<0||/^(Eine der beiden|Nur eine Zahl)/.test(dt))?"":zm)+" "+(tipN&&!dt&&!mb?"Der Tipp hilft dir weiter. ":"")+"Du hast noch einen Versuch.";
      evB.textContent="Noch einmal auswerten"; zvB=btn("Lösung zeigen",function(){ evaluate(true); },"ghost"); evB.before(zvB); tidy(card); return; }
    if(zvB) zvB.remove(); tries++;''')
    # Nach dem letzten Versuch ist es vorbei: nicht mehr „Noch nicht“, sondern die Lösung ankündigen
    e('(res.ok?pick(PRAISE):"Noch nicht.")+"</b> "+(res.msg||"")','(res.ok?pick(PRAISE):R.twoStep?"Noch nicht vollständig.":"So geht es:")+"</b> "+(res.msg||(res.ok||R.twoStep?"":sp.fmt==="input"?"Die richtigen Werte stehen bei den Feldern.":"Die richtige Lösung ist markiert."))')
    e('var gain=cx.onDone?cx.onDone(res.ok,{tips:tipN}):0;','if(R.rows&&(!res.ok||bildb.firstChild)) zeigBild(R.rows.map(function(o){ return o.inp.value; }),res.ok);\n    ZV2=tries>1; var gain=cx.onDone?cx.onDone(res.ok,{tips:tipN||(tries>1?1:0)}):0; ZV2=false;')
    # Rückmeldung und Bild liegen am iPad oft unter dem Fensterrand: hinscrollen, aber nur nach dem Tippen auf „Auswerten“
    e('function(){ evaluate(); },"prim")','function(){ evaluate(); AB.sicht(fb,bildb); },"prim")'); e('e.preventDefault(); evaluate(); }','e.preventDefault(); evaluate(); AB.sicht(fb,bildb); }')
    if(k!='t2'): e('function trainLog(kind,ok){','function trainLog(kind,ok){ if(ZV2) ok=false;')
    if(k!='t2'): e('.legb b{font:700 calc(14px*var(--z))/1.2 var(--ff-ui);display:flex;align-items:center;gap:6px}','.legb b{font:700 calc(13px*var(--z))/1.2 var(--ff-ui);display:flex;align-items:center;gap:4px;margin-right:-4px}')   # „Wanderweg“ lief am iPad aus der Kachel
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
    if k in('huette','glockner'): e('say.innerHTML="Markiert: "+M("x")+" von "','say.innerHTML="Markiert: "+M(/^[a-z] in /.test(sp.xl||"")?sp.xl.charAt(0):"x")+" von "')   # auf der Zeitachse t
    if k=='huette':
        e('K.f.replace("#",pstr(fc,"t"))','K.f.replace("#",function(){ return M(pstr(fc,"t")); })')
        e('gfig(540,300,[-.5,t3+2],','gfig(540,300,[-.5,t3+5],')   # „t in Wochen“ lag auf dem Graphen
    if k=='huette':   # x¹ ausgeschrieben sieht seltsam aus
        i=t.index('function t12Of('); j=t.index('\n}',i); s=t[i:j]; assert s.count('x^"+(n-1)')==4; t=t[:i]+s.replace('x^"+(n-1)','x"+(n>2?"^"+(n-1):"")')+t[j:]
    if k=='t2':
        e('function specOf(t){',M2+'function specOf(t){'); e('sp.q=t.auftrag;','sp.q=t.auftrag; if(sp.fmt==="input") sp.bild=t2Bild(t.id);')
        e('card.id="t-"+t.id; c.card=card;','card.id="t-"+t.id; c.card=card; t2Merk(t.id,card);')
        e('cards.forEach(function(c){ c.card.api.evaluate(); });','cards.forEach(function(c){ c.card.api.evaluate(true); });')   # beim Abgeben im Maturamodus gibt es keinen zweiten Versuch
        e('function again(c){ var n=mkCard(c.t);','function again(c){ if(c.sp.fmt!=="offen"&&ST.ans) delete ST.ans[c.t.id]; var n=mkCard(c.t);')
        e('if(b.dataset.sure){ render();','if(b.dataset.sure){ A.teile.forEach(function(t){ if(ST.ans) delete ST.ans[t.id]; }); save(); render();')
        return t
    if k=='glockner':
        e('test:function(v){ return Math.abs(v-r)<=tol||(o.pct!==false&&Math.abs(v/100-r)<=tol); }','test:function(v,pz){ var h=o.pct!==false&&Math.abs(v/100-r)<=tol; return pz?h:Math.abs(v-r)<=tol||(v>1&&h); }')
        e('testNote:function(v){ return ','testNote:function(v,pz){ return pz&&Math.abs(v-r)<=tol?"Das Prozentzeichen macht den Unterschied: "+num(v)+" ist nicht dasselbe wie "+num(v)+" %. ":!pz&&v<=1&&o.pct!==false&&Math.abs(v/100-r)<=tol?num(v)+" wären "+num(v*100)+" %. Meinst du Prozent, dann rechne in eine Dezimalzahl um. ":')
        # Gleich viele Treffer wie Nieten: Mit vertauschten Hochzahlen steht derselbe Term da, er darf nicht als falsch gelten
        e('  return {fmt:"mc",pick:1,q:B.t+" "+B.X+" Welcher der folgenden Ausdrücke gibt die Wahrscheinlichkeit an, dass genau "','  if(n===2*k||p===q) pool.splice(2,1);\n  return {fmt:"mc",pick:1,q:B.t+" "+B.X+" Welcher der folgenden Ausdrücke gibt die Wahrscheinlichkeit an, dass genau "')
        e('sy:o.sy||top/4}; }','sy:o.sy||[1,2,5].reduce(function(b,k){ var e=Math.pow(10,Math.floor(Math.log10(top/5))), s=[k*e,k*e*10].filter(function(x){ return top/x<=5.01; })[0]; return s<b?s:b; },1e9)}; }')   # Teilstriche bei runden Zahlen
        t=t.replace('.textContent=num(Math.round(i*100)/100);','.textContent=num(Math.round(i*1e4)/1e4);')   # 0,075 stand als 0,08 an der Achse
        e('e:"mindestens ein Regentag"','e:"mindestens einen Regentag",en:"mindestens ein Regentag"'); e('Wie sieht das Gegenereignis von „"+c.e+"“ aus?','Wie sieht das Gegenereignis von „"+(c.en||c.e)+"“ aus?')
    huette(setz,alle,falsch,fest) if k=='huette' else glockner(setz,alle,falsch); return t
# Typische Rechenfehler beim Integrieren eines Polynoms fc auf [a; b], bevor nur noch „zu groß“ oder „zu klein“ bleibt
INTEGRAL='''function intDeut(fc,a,b,v,formel){
  if(!v) return null; var S=function(C){ return pv(C,b)-pv(C,a); }, r=S(pint(fc)), n=fc.length-1, t=function(w){ return AB.nah(v,w,.011)&&!AB.nah(w,r,.011); }, F=pint(fc), i, ohne=fc.map(function(c,k){ return k?c:0; });
  if(t(r)||AB.nah(v,r,.011)) return null; if(t(-r)||t(pv(F,b))||t(pv(F,b)+pv(F,a))) return null;   /* das sagt AB.integral */
  if(n>0&&t(S([0].concat(fc)))) return AB.satz("Die Hochzahl ist um 1 größer geworden, es fehlt aber das Dividieren durch diese neue Hochzahl.");
  if(n>0&&fc[0]&&t(S(pint(ohne)))) return AB.satz("Der Summand "+num(fc[0])+" ist beim Integrieren verloren gegangen. Aus einer Zahl k wird k · x.");
  if(n>0&&!a&&fc[0]&&t(S(pint(ohne))+fc[0])) return AB.satz("Aus dem Summanden "+num(fc[0])+" wird beim Integrieren "+num(fc[0])+" · x, er bleibt nicht einfach stehen.");
  if(b!==1&&t(r/(b-a))&&!formel) return AB.satz("Das ist der Mittelwert. Gefragt ist die ganze Fläche.");
  if(!formel&&a!==b&&t(pv(fc,b)*(b-a))) return AB.satz("Das ist Höhe mal Breite mit dem Wert am rechten Rand. So hoch ist der Graph aber nicht überall.");
  if(!formel&&a!==b&&t(pv(fc,a)*(b-a))) return AB.satz("Das ist Höhe mal Breite mit dem Wert am linken Rand. Der Graph bleibt aber nicht auf dieser Höhe.");
  if(!formel&&t(pv(fc,b))) return AB.satz("Das ist der Funktionswert an der Stelle "+num(b)+", also eine Höhe. Gesucht ist die Fläche unter dem Graphen.");
  return null; }
'''
def huette(setz,alle,falsch,fest):
    RE='var ys=[], al=0, j; for(j=0;j<n;j++) ys.push(f(a+(j+i)*w)); for(j=0;j<=n;j++) al+=f(a+j*w); if(AB.nah(f(a),0,1e-9)||AB.nah(f(a+n*w),0,1e-9)) al=null; var L=this.fields; if(AB.nah(V[0],L[1].r,.002)&&AB.nah(V[1],L[0].r,.002)) return AB.satz("Die beiden Werte sind vertauscht. Bei der Untersumme bleiben alle Rechtecke unter dem Graphen, sie ist die kleinere."); '
    falsch('st.wert',RE+'return AB.summe(V[i],ys,w,i,al,f,a);')
    fest('s3','var f=S3F, a=0, n=4, w=.5; '+RE+'return AB.summe(V[i],ys,w,i,al,f,a);')   # die erste Aufgabe der Station hat feste Zahlen
    falsch('s9Of','return AB.summe(V[i],i?ys.slice(1):ys.slice(0,4),w,i,ys.reduce(function(s,v){ return s+v; },0));')
    falsch('s13Of','var u=D/V[0]; return !(V[0]>0)?null:Math.round(V[0])!==V[0]?AB.satz(Math.ceil(V[0])===this.fields[0].r?"Streifen gibt es nur ganze. Rund auf, damit der Unterschied sicher klein genug ist.":"Streifen gibt es nur ganze. Auch gerundet passt deine Zahl aber noch nicht."):AB.satz("Mach die Probe: Mit "+AB.D(num(V[0])+" Streifen")+" ist der Unterschied O − U = "+num(D)+" : "+num(V[0])+(AB.nah(u,+u.toFixed(3),1e-9)?" = ":" ≈ ")+num(+u.toFixed(Math.abs(u-tol)<tol*.1?5:u<.1?4:3))+". "+(u<tol-1e-12?"Das reicht, es geht aber auch schon mit weniger Streifen.":"Er soll kleiner als "+num(tol)+" sein."));')
    ST='var Q=AB.lies(roh[0],["x","C"]); if(!Q) return null; var q=function(x){ return Q({x:x,C:0}); }, f=pfn(fc), r=AB.ableitprobe(q,f); '
    setz('sfTermOf',ST+'return r;')
    setz('sfPunktOf',ST+'return r||(AB.nah(q(x0),y0,1e-6)?null:AB.satz("Die Ableitung passt. "+AB.D("Deine Funktion")+" hat an der Stelle "+num(x0)+" aber den Wert "+num(q(x0))+", es soll "+num(y0)+" sein. Dafür ist die Konstante C da."));')
    falsch('t12Of','return AB.satz(AB.nah(V[0],k)?"Leite F ab: Dabei kommt die Hochzahl "+n+" als Faktor dazu.":"Mach die Probe: Zu "+AB.D("a = "+num(V[0]))+" gehört als Stammfunktion "+M(qs(V[0]/n)+" * x^"+n)+". In F steht aber "+M(qs(k)+" * x^"+n)+".");')
    falsch('biWertOf','return a<b?intDeut(fc,a,b,V[0],true)||AB.integral(pfn(fc),a,b,V[0],pv(F,a),pv(F,b),areaOf(fc,a,b)):null;')
    alle('biGrenzeOf','return AB.grenzeb(k,v,V[0]);')
    falsch('biKontextOf','return intDeut(fc,0,T0,V[0])||AB.integral(pfn(fc),0,T0,V[0],0,v);')
    falsch('i9Of','var A=numInt(function(x){ return Math.abs(f(x)); },0,b,800), r=AB.gleichgross(f,0,b,V[0]); if(AB.nah(V[0],A,.02)&&!AB.nah(A,I0,.02)) r.s="Das ist der Flächeninhalt. Beim Integral zählt aber negativ, was unter der Achse liegt."; return r;')
    falsch('i10Of','return AB.satz(AB.nah(V[0],-v)?"Die Größe stimmt. Gerechnet wird g("+num(b)+") − g("+num(a)+"), also obere minus untere Grenze.":AB.nah(V[0],g[b]+g[a])?"g("+num(a)+") wird abgezogen, du hast es addiert.":AB.nah(V[0],g[b])?"Das ist g("+num(b)+"). Davon muss noch g("+num(a)+") = "+num(g[a])+" weg.":"g ist eine Stammfunktion. Das Integral ist deshalb die Differenz zweier Werte aus der Tabelle: an der oberen und an der unteren Grenze.");')
    falsch('flWertOf','return intDeut(fc,a,b,V[0])||AB.integral(pfn(fc),a,b,V[0],pv(F,a),pv(F,b));')
    falsch('flNullOf','if(AB.nah(V[0],-A,.011)) return AB.satz("Die Größe stimmt. Ein Flächeninhalt ist aber nie negativ."); var r=AB.gleichgross(function(x){ return Math.abs(x*x-c*c); },-c,c,V[0]); if(AB.nah(V[0],A/2,.011)) r.s="Du hast erst ab 0 gerechnet. Die Fläche reicht aber von "+num(-c)+" bis "+num(c)+"."; if(up) r.s="Die Fläche liegt unter der Achse, hier ist sie nach oben geklappt. "+r.s; return r;')
    falsch('flBilOf','if(i===0) return AB.integral(pfn(fc),a,b,V[0],pv(F,a),pv(F,b),A); var r=AB.gleichgross(function(x){ return Math.abs(x-r0); },a,b,V[1]); if(AB.nah(V[1],Math.abs(I0),.011)) r.s="Das ist der Betrag des Integrals. Die Stücke über und unter der Achse heben sich dabei zum Teil auf. Teil bei der Nullstelle "+num(r0)+" und rechne beide Stücke für sich."; else if(V[1]<0) r=AB.satz("Ein Flächeninhalt ist nie negativ."); else r.s="Beim Flächeninhalt zählt auch das Stück unter der Achse positiv, hier ist es nach oben geklappt. "+r.s; return r;'.replace('r0','(-fc[0])'))
    falsch('a9Of','return AB.gleichgross(f,a,b,V[0]);')
    falsch('a10Of','if(AB.nah(V[0],-A,.011)) return AB.satz("Die Größe stimmt. Du hast den oberen vom unteren Graphen abgezogen, es gehört umgekehrt."); var r=AB.gleichgross(function(x){ return F(x)-Gf(x); },lo,hi,V[0]); r.s="Im Bild ist die Differenz f(x) − g(x) zwischen den Schnittstellen gezeichnet. "+r.s; return r;')
    alle('a13Of','return AB.teilen(function(x){ return x*x; },a,b,V[0]);')
    falsch('w1Of','if(AB.nah(V[0],z0*T0)) return AB.satz("So viel wäre es, wenn die Rate die ganze Zeit "+num(z0)+" L/min bliebe. Sie nimmt aber ab."); var r=AB.gleichgross(f,0,T0,V[0]); if(AB.nah(V[0],2*(z0+z1)/2*T0)) r.s="Du hast die beiden Seiten addiert und mit der Zeit multipliziert. So groß wäre ein Parallelogramm, das Trapez ist kleiner."; return r;')
    falsch('w3Of','if(AB.nah(V[0],v0*t3)) return AB.satz("So viel wäre es, wenn die Pflanze die ganze Zeit mit "+num(v0)+" cm pro Woche wachsen würde. Am Anfang und am Ende wächst sie aber langsamer."); return AB.gleichgross(f,0,t3,V[0]);')
    falsch('w4Of','if(AB.nah(V[0],v0*T0)) return AB.satz("So weit käme der Pkw in "+num(T0)+" s, wenn er gar nicht bremsen würde."); return AB.gleichgross(f,0,T0,V[0]);')
    falsch('w5Of','return AB.satz(AB.nah(V[0],2*W,.0011)?"Du hast mit der größten Kraft gerechnet. Sie ist aber nicht von Anfang an so groß, sie wächst erst von 0 an.":AB.nah(V[0],W*1e4)||AB.nah(V[0],W*100)?"Die Strecke gehört in Metern eingesetzt: "+num(s*100)+" cm sind "+num(s)+" m.":AB.nah(V[0],k*s,.0011)?"Das ist die Kraft am Ende. Die Arbeit ist die Fläche unter dem Graphen von F.":"Die Arbeit ist die Fläche unter dem Graphen von F(x) = "+num(k)+"x, hier ein Dreieck mit den Seiten "+num(s)+" und "+num(k*s)+".");')
    falsch('w6Of','var r=AB.gleichgross(f,0,t2,V[0]); if(AB.nah(V[0],pv(R,t1),.6)) r.s="So viel ist nach "+t1+" Stunden im Becken. Danach fließt aber wieder Wasser ab."; return r;')
    PI='AB.nah(V[0],%s/Math.PI,.011)?AB.satz("Der Faktor π fehlt noch."):'
    falsch('r1Of','return '+PI%'V0'.replace('V0','(Math.PI*k*k*h*h*h/3)')+'AB.nah(V[0],Math.PI*k*k*h*h*h,.02)?AB.satz("Das ist der Zylinder rundherum. Der Radius wächst aber erst von 0 an bis zu diesem Wert."):AB.nah(V[0],Math.PI*k*h*h/2,.02)?AB.satz("Unter dem Integral steht f(x)², denn jede Scheibe ist ein Kreis mit dem Radius f(x)."):null;')
    falsch('r3Of','if(AB.nah(V[0],m*b,.011)&&b!==1) return AB.satz("Das ist das Integral. Für den Mittelwert wird noch durch die Länge "+num(b)+" des Intervalls dividiert."); if(AB.nah(V[0],f(b)/2,.011)) return AB.satz("Das ist die Mitte zwischen kleinstem und größtem Wert. Die Kurve ist aber über weite Strecken niedriger."); var r=AB.gleichgross(f,0,b,V[0]*b); if(V[0]>0) r.s=AB.D("Das rosa Rechteck")+(r.raus?" reicht weit über das Bild hinaus. ":" ist so hoch wie deine Antwort. ")+(V[0]>f(b)?"So hoch kommt die Kurve aber nirgends, und ein Mittelwert liegt nie über dem größten Wert.":"Beim Mittelwert wäre es genau so groß wie die Fläche unter der Kurve. Es ist aber "+(V[0]>m?"größer.":"kleiner.")); return r;')
    falsch('r4Of','return '+PI%'(4/3*Math.PI*r*r*r)'+'AB.nah(V[0],2/3*Math.PI*r*r*r,.02)?AB.satz("Du hast erst ab 0 integriert. Die Kugel reicht aber von "+num(-r)+" bis "+num(r)+"."):AB.nah(V[0],4*Math.PI*r*r,.02)&&r!==3?AB.satz("Das ist die Oberfläche der Kugel."):null;')
    falsch('r5Of','return '+PI%'(Math.PI*h*h/(2*k))'+'AB.nah(V[0],Math.PI*h*h/k,.02)?AB.satz("Das ist der Zylinder rundherum. Der Radius ist aber nur ganz oben so groß, weiter unten sind die Scheiben kleiner."):null;')
    falsch('w12Of','return AB.satz(AB.nah(V[0],J/Vin,.011)?"Es gehört umgekehrt: Dividiert wird durch das Integral ohne a.":"Mach die Probe: Mit "+AB.D("a = "+num(V[0]))+" ist das Integral "+num(V[0]*J)+". Es soll "+num(Vin)+" sein.");')
    falsch('r7Of','return AB.satz(V[0]<0?"Der Graph liegt über der Achse, das Integral ist deshalb positiv.":AB.nah(V[0],k/n,.011)?"Beim Integrieren steigt die Hochzahl um 1. Aus −"+n+" wird −"+(n-1)+", und durch diese neue Hochzahl wird dividiert.":AB.nah(V[0],k,.011)?"Das ist der Funktionswert bei x = 1, also die Höhe der Kurve am linken Rand. Gesucht ist die Fläche rechts davon.":"Setz zur Probe statt ∞ eine große Zahl ein, zum Beispiel 100. Der Wert der Stammfunktion ist dort schon fast 0.");')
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
    falsch('n.sigma','var v=AB.anteil(V[0],.3), j=[.6827,.9545,.9973].findIndex(function(x){ return Math.abs((out?1-x:x)-v)<.0031; }); if(v>0&&v<1&&j>=0&&j+1!==k) return AB.satz("Das gehört zum Bereich μ ± "+(j+1)+"σ. Hier reicht das Intervall nach jeder Seite "+(k===1?"genau ein σ":"zwei σ")+" weit."); return AB.glocke(N.mu,N.s,lo,hi,V[0],out);')
    GL=lambda a,b,i: 'AB.glocke(N.mu,N.s,%s,%s,V[%s])'%(a,b,i)
    falsch('n.flaeche','return i?'+GL('b','Infinity','1')+':'+GL('-Infinity','a','0')+';'); falsch('r.ein','return i?'+GL('b','Infinity','1')+':'+GL('-Infinity','a','0')+';'); falsch('r.zw','return '+GL('a','b','0')+';')
    falsch('n.halb','return AB.satz(i===0?!(V[0]>lo&&V[0]<hi)?"μ liegt genau in der Mitte des Intervalls. "+AB.D(num(V[0]))+" liegt gar nicht darin.":"Von "+AB.D(num(V[0]))+" sind es "+num(+(V[0]-lo).toFixed(4))+" bis zur unteren und "+num(+(hi-V[0]).toFixed(4))+" bis zur oberen Grenze. μ liegt genau in der Mitte.":AB.nah(V[1],hi-lo)?"Das ist die ganze Breite des Intervalls. σ zählt aber von der Mitte aus.":k===2&&AB.nah(V[1],2*N.s)?"Bis zum Rand sind es hier zwei σ, denn bei 95,4 % reicht der Bereich von μ − 2σ bis μ + 2σ.":"Von der Mitte bis zum Rand sind es "+num(+((hi-lo)/2).toFixed(4))+". Das sind bei "+(k===1?"68,3 % genau ein σ.":"95,4 % zwei σ."));')
    alle('r.quant','return AB.erste(V,this.fields)<0?null:AB.grenze(N.mu,N.s,V[0],p,!!c.low&&!c.q,N.u);')
    alle('r.sym','return AB.erste(V,this.fields)<0?null:AB.mitte(N.mu,N.s,V[0],V[1],g);')
    alle('r.sigma','return AB.erste(V,this.fields)<0?null:AB.streuung(N.mu,a,p,V[0],N.u);')
