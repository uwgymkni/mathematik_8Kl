/* Deine Antwort im Bild, zweiter Teil (28.12.2026): Intervalle, Terme, Zahlen, Prozente, Texte. Ergänzt AB aus antwortbild.js, derzeit nur in der 5. Klasse. */
(function(AB){
  "use strict";
  var z=AB.z, D=AB.D, nah=AB.nah, feld=AB.feld, rand=AB.rand, E=AB.E, abs=Math.abs, min=Math.min, max=Math.max, ue=function(a,b){ return a>b?"über":"unter"; };
  function mz(n){ return n<0?"("+z(n)+")":z(n); }
  /* Term aus der Eingabe, nur mit den erlaubten Variablen; TE steht im Übungsteil */
  AB.lies=function(s,al){ try{ var r=TE.parse(s); return r.vars.every(function(v){ return al.indexOf(v)>=0; })?r.f:null; }catch(e){ return null; } };
  /* erstes falsches Feld, F sind die Felder der Aufgabe */
  AB.erste=function(V,F){ for(var i=0;i<F.length;i++) if(!isNaN(V[i])&&abs(V[i]-F[i].r)>(F[i].tol||1e-6)) return i; return -1; };

  /* ---------- Intervalle: eine Zahl herausgreifen, an der sich die Antwort entscheidet ---------- */
  var drin=function(o,x){ return (x>o.a||(!o.ao&&nah(x,o.a,1e-9)&&abs(x-o.a)<1e-9))&&(x<o.b||(!o.bo&&abs(x-o.b)<1e-9)); };
  function streit(V,R){
    var g=[V.a,V.b,R.a,R.b].filter(isFinite).sort(function(a,b){ return a-b; }), K=g.slice(), i, x; if(!g.length) return null;
    for(x=Math.ceil(g[0])-3;x<=g[g.length-1]+3;x++) K.push(x);
    for(i=1;i<g.length;i++) K.push(+((g[i-1]+g[i])/2).toFixed(6));
    var rang=function(x){ return (x===R.a||x===R.b?4:0)+(x===V.a||x===V.b?2:0)+(Math.round(x)===x?0:1)+abs(x-(isFinite(R.a)?R.a:R.b))*.01; };
    K=K.filter(function(x){ return drin(V,x)!==drin(R,x); }).sort(function(a,b){ return rang(a)-rang(b); }); return K.length?K[0]:null;
  }
  /* o: {reihen:[[Intervall, Beschriftung, Farbe]], mitte:[x, Text], satz:function(t, inDeinem)} */
  AB.intervall=function(V,R,o){
    if(!V||!(V.a<=V.b)) return null; var t=streit(V,R); if(t==null) return null;
    var B=(o.reihen||[]).concat([[V,"dein Intervall","dein"]]), g=[t]; B.forEach(function(r){ g.push(r[0].a,r[0].b); }); if(o.mitte) g.push(o.mitte[0]); g=g.filter(isFinite);
    var lo=min.apply(0,g), hi=max.apply(0,g), w=hi-lo, p=w<1e-9?3:max(w*.22,w<.5?w*.3:.8), n=B.length, u=o.mitte?.45:0, F=feld(lo-p,hi+p,-1.05,n+.75+u,{leer:true,nackt:true,H:92+58*(n+u)}), st=AB.schritt((hi-lo+2*p)/8.5), x, y;
    F.strecke([F.x0,0],[F.x1,0],"st",2.4); for(x=Math.ceil(F.x0/st)*st;x<=F.x1;x+=st) if(F.X(x)>16&&F.X(x)<F.W-16){ E("path",{class:"ab-l ab-st","stroke-width":2,d:"M"+F.X(x)+" "+(F.Y(0)-6)+"v12"},F.svg); F.text([x,0],z(x,4),"ink",0,30).setAttribute("font-weight",500); }
    F.strecke([t,-.08],[t,n+.2+u],"ziel"); F.text([t,n+.2+u],z(t,4),"ziel",0,-8);
    if(o.mitte) F.punkt([o.mitte[0],0],"geg",o.mitte[1],0,-15);
    B.forEach(function(r,i){ var q=r[0], c=r[2], h=n-i-.42+u, a=max(q.a,F.x0-1), b=min(q.b,F.x1+1); E("path",{class:"ab-l ab-"+c,"stroke-width":7,d:"M"+max(8,F.X(a))+" "+F.Y(h)+"H"+min(F.W-8,F.X(b))},F.svg);
      [[q.a,q.ao],[q.b,q.bo]].forEach(function(e,k){ if(isFinite(e[0])) E("circle",{class:"ab-l ab-"+c+(e[1]?" ab-hohl":" ab-voll"),cx:F.X(e[0]),cy:F.Y(h),r:8},F.svg); else E("path",{class:"ab-l ab-"+c,d:k?"M"+(F.W-20)+" "+(F.Y(h)-11)+"l14 11l-14 11":"M20 "+(F.Y(h)-11)+"l-14 11l14 11"},F.svg); });
      var li=isFinite(q.a)?F.X(q.a):16, re=isFinite(q.b)?F.X(q.b):F.W-16; E("text",{class:"ab-t ab-"+c,x:(max(16,li)+min(F.W-16,re))/2,y:F.Y(h)-13,"text-anchor":"middle"},F.svg,r[1]); });
    return {b:F.svg,s:o.satz(t,drin(V,t))};
  };

  /* ---------- Terme: eine Zahl einsetzen ---------- */
  /* P: Funktion der Angabe, Q: Funktion der Antwort, y: zweite Variable (true: y), sie bekommt den Wert 1. li, re: Texte dazu, n: Name der Variablen */
  AB.term=function(P,Q,y,li,re,n){
    n=n||"x"; if(y===true) y="y"; var W=[2,3,1,-1,4,5], i, e, l, r; for(i=0;i<W.length;i++){ e={}; if(y) e[y]=1; e[n]=W[i]; l=P(e); r=Q(e); if(isFinite(l)&&isFinite(r)&&abs(l-r)>1e-9) break; } if(i===W.length) return null;
    return {b:AB.waage(l,r,li||"Angabe",re||"dein Term",W[i]).b,s:"Mach die Probe mit "+D(n+" = "+W[i]+(y?" und "+y+" = 1":""))+": "+(li||"Die Angabe")+" ergibt "+z(l)+", "+(re||"dein Term")+" ergibt "+z(r)+". Gleichwertige Terme liefern immer dasselbe."};
  };
  /* (A + B)² oder (A + B)(C + D) als Fläche: die gemischten Teilprodukte fehlen */
  AB.flaeche=function(A,B,C,D2,ac,bd,ad,bc,satz){
    var F=feld(0,5.2,-.15,3.35,{leer:true,nackt:true,gleich:true}), x0=1.1, a=1.9, b=.95, k=function(x,y,w,h,c,t){ E("rect",{class:"ab-r ab-"+c,x:F.X(x),y:F.Y(y+h),width:F.X(x+w)-F.X(x),height:F.Y(y)-F.Y(y+h),rx:4},F.svg); F.merk(F.Y(y),4); F.merk(F.Y(y+h),4); F.text([x+w/2,y+h/2],t,c,0,6); };
    k(x0,b+.06,a,a,"geg",ac); k(x0+a+.06,0,b,b,"geg",bd); k(x0+a+.06,b+.06,b,a,"ziel",bc); k(x0,0,a,b,"ziel",ad); F.text([x0+a/2,a+b+.06],A,"ink",0,-9); F.text([x0+a+.06+b/2,a+b+.06],B,"ink",0,-9); F.text([x0,b+.06+a/2],C,"ink",-12,6,"end"); F.text([x0,b/2],D2,"ink",-12,6,"end");
    return {b:F.svg,s:satz};
  };

  /* ---------- Zahlen ---------- */
  function kasten(s,x,y,t,c,o){ E("rect",{class:"ab-r ab-"+c+(o?" ab-an":""),x:x,y:y,width:44,height:44,rx:7},s); E("text",{class:"ab-t ab-"+c,x:x+22,y:y+29,"text-anchor":"middle"},s,t); }
  AB.dual=function(roh,ziel){
    var t=String(roh).replace(/\s/g,""); if(!/^\d+$/.test(t)) return null; if(/[2-9]/.test(t)) return {b:null,s:"Im Dualsystem gibt es nur die Ziffern 0 und 1."};
    t=t.replace(/^0+(?=\d)/,""); if(t.length>8) return {b:null,s:"Das sind "+t.length+" Stellen. Die vorderste ist dann schon "+Math.pow(2,t.length-1)+" wert, gesucht ist aber nur "+ziel+"."};
    var s=E("svg",{viewBox:"0 0 520 120",role:"img"}), n=t.length, x0=260-n*27, W=[], v=0; t.split("").forEach(function(c,i){ var w=Math.pow(2,n-1-i); E("text",{class:"ab-t ab-ink",x:x0+i*54+27,y:30,"text-anchor":"middle"},s,w); kasten(s,x0+i*54+5,46,c,"dein",c==="1"); if(c==="1"){ W.push(w); v+=w; } }); if(v===ziel) return null;
    return {b:s,s:D("Deine Dualzahl")+" bedeutet "+(W.length>1?W.join(" + ")+" = ":"")+v+". Gesucht ist "+ziel+"."};
  };
  AB.dezimal=function(v,ziel){
    if(!(v>=0&&v<256&&Math.round(v)===v)||v.toString(2)===ziel) return null; var a=ziel, b=v.toString(2), n=max(a.length,b.length), s=E("svg",{viewBox:"0 0 520 176",role:"img"}), x0=300-n*24, i, R=[[a,46,"geg","Angabe"],[b,110,"dein","deine Zahl"]];
    for(i=0;i<n;i++) E("text",{class:"ab-t ab-ink",x:x0+i*50+27,y:30,"text-anchor":"middle"},s,Math.pow(2,n-1-i)); R.forEach(function(r){ E("text",{class:"ab-t ab-"+r[2],x:x0-8,y:r[1]+29,"text-anchor":"end"},s,r[3]); r[0].split("").forEach(function(c,i){ kasten(s,x0+(n-r[0].length+i)*50+5,r[1],c,r[2],c==="1"); }); });
    return {b:s,s:D(z(v))+" wäre im Dualsystem "+b+". Gegeben ist "+a+"."};
  };
  function dez(v){ if(abs(v)>=1e12) return "eine riesige Zahl"; if(v&&abs(v)<1e-6) return "fast 0"; var g=Math.floor(abs(v)*1e6)/1e6*(v<0?-1:1); return abs(+v.toFixed(6)-v)>1e-9?(g<0?"−":"")+abs(g).toFixed(6).replace(".",",")+"…":z(v,6); }
  AB.dez=dez;
  AB.zwischen=function(v,L,H,lt,ht){
    if(!isFinite(v)||(v>L+1e-9&&v<H-1e-9)) return null; var a=max(min(L,H)-1.2,min(H+1.2,v)), w=a===v, x=rand(w?[L,H,a]:[L,H],w?.22:.6), F=feld(x[0],x[1],-1,1,{leer:true,nackt:true,H:120}); F.strecke([F.x0,0],[F.x1,0],"st",2.4); F.strecke([L,0],[H,0],"geg",7); F.punkt([L,0],"geg",lt,4,-18,"end"); F.punkt([H,0],"geg",ht,-4,-18,"start"); if(w) F.punkt([v,0],"dein",z(v,3),0,32);
    return {b:F.svg,s:nah(v,L,1e-9)||nah(v,H,1e-9)?"Das ist eine der beiden Zahlen selbst. Gesucht ist eine, die dazwischen liegt.":D("Deine Zahl")+" ist "+dez3(v)+". Die Grenzen sind "+dez3(L)+" und "+dez3(H)+", sie liegt also "+(v>H?"rechts":"links")+" davon."};
  };
  function dez3(v){ return (abs(+v.toFixed(3)-v)>1e-9?"ungefähr ":"")+z(v,3); }

  /* ---------- Prozente ---------- */
  AB.faktor=function(v,p,up){
    if(!(v>0)) return null; var q=(v-1)*100;
    return {b:v<4?AB.streifen([[100,"vorher","geg"],[100*v,"mal "+z(v,4),"dein"]]):null,s:"Mit dem Faktor "+D(z(v,4))+" werden aus 100 € "+(v<1?"nur ":"")+AB.geld(100*v)+" €. Das sind "+(abs(q)<1e-9?"genau gleich viele":z(abs(q),2)+" % "+(q>0?"mehr":"weniger"))+", verlangt sind "+z(p)+" % "+(up?"mehr":"weniger")+"."};
  };
  AB.neuwert=function(v,g,p,up){
    var d=g*p/100, q=(v-g)/g*100; if(!(v>=0)) return null;
    return {b:v>0&&v<g*3?AB.streifen([[g,"vorher","geg"],[v,"dein neuer Wert","dein"]]):null,s:nah(v,d,.011)?"Das ist erst die Änderung. Sie muss noch "+(up?"zu den "+z(g)+" € dazu":"von den "+z(g)+" € weg")+".":(q>0)!==up&&abs(q)>1e-9?D(AB.geld(v)+" €")+" sind "+(q>0?"mehr":"weniger")+" als "+z(g)+" €. "+(up?"Erhöht heißt, es wird mehr.":"Gesenkt heißt, es wird weniger."):abs(abs(q)-p)<.05?"Das ist sehr nah dran. Schau, ob du dich beim Rechnen oder Runden vertan hast.":"Von "+z(g)+" € auf "+D(AB.geld(v)+" €")+" sind es "+z(abs(q),1)+" % "+(q>0?"mehr":"weniger")+", verlangt sind "+p+" %."};
  };

  /* ---------- Funktionen ---------- */
  /* typische Rechenfehler bei a·x² + b·x + c */
  AB.quadrat=function(v,a,b,c,x){
    var r=b*x+c, q=x*x, t=function(w){ return nah(v,w,1e-6)&&!nah(v,a*q+r,1e-6); };
    return t(-a*q+r)&&x<0?{b:null,s:mz(x)+"² ist "+z(q)+", weil minus mal minus plus ergibt. "+D("Du hast")+" mit −"+z(q)+" gerechnet."}:t(a*a*q+r)&&a!==1?{b:null,s:"Das Quadrat gehört nur zu x. Rechne zuerst "+mz(x)+"² = "+z(q)+" und multipliziere dann mit "+mz(a)+"."}:t(a*2*x+r)?{b:null,s:mz(x)+"² heißt "+mz(x)+" · "+mz(x)+". Du hast stattdessen mit 2 multipliziert."}:t(a*x+r)?{b:null,s:"Hier fehlt das Quadrat: "+mz(x)+"² ist "+z(q)+"."}:c&&t(a*q+b*x-c)?{b:null,s:"Schau auf das Vorzeichen bei "+z(abs(c))+". Alles andere passt."}:b&&t(a*q-b*x+c)?{b:null,s:"Der erste Teil stimmt. Bei "+mz(b)+" · "+mz(x)+" ist das Vorzeichen verloren gegangen."}:null;
  };
  /* n Schritte nach rechts, bei jedem k hinauf oder hinunter */
  AB.stufen=function(k,d,n,v){
    var h=n*k, m=max(abs(h),min(abs(v),abs(h)*1.6)), y=rand([0,h,abs(v)<=abs(h)*1.6?v:0],.16), F=feld(-.7,n+1.1,y[0],y[1],{leer:true,nackt:true,H:290}), i; void m;
    F.strecke([-.6,-.6*k],[n+.6,(n+.6)*k],"geg"); for(i=0;i<n;i++){ F.strecke([i,i*k],[i+1,i*k],"hilf"); F.strecke([i+1,i*k],[i+1,(i+1)*k],"hilf"); } F.text([.5,0],"1","ink",0,k>0?22:-9); F.punkt([0,0],"geg"); if(v&&abs(v)<=abs(h)*1.6) F.pfeil([n+.45,0],[n+.45,v],"dein");
    return {b:F.svg,s:nah(v,k)?"Das ist die Änderung bei einem Schritt. x + "+n+" liegt aber "+n+" Schritte weiter rechts.":nah(v,h+d)?"Du hast f("+n+") ausgerechnet. Gefragt ist, um wie viel sich der Funktionswert ändert.":nah(v,-h)?"Die Größe passt. Der Graph "+(k>0?"steigt":"fällt")+" aber, schau auf das Vorzeichen.":"Du gehst "+n+" Schritte nach rechts. Bei jedem geht es um "+z(abs(k))+" "+(k>0?"hinauf":"hinunter")+"."};
  };
  /* abgelesener Wert als Punkt neben dem Streckenzug */
  AB.stelle=function(P,x,y,v){
    var F=feld(-5.4,5.4,-3,5.2,{H:330}), i; for(i=1;i<P.length;i++) F.strecke(P[i-1],P[i],"geg"); F.strecke([x,F.y0],[x,F.y1],"hilf"); if(v>-3&&v<5.2) F.punkt([x,v],"dein","("+z(x)+" | "+z(v)+")",x>2?-12:12,v>y?-12:24,x>2?"end":"start");
    var w=P.filter(function(p){ return p[1]===x; }); return {b:F.svg,s:D("Dein Punkt")+" liegt "+ue(v,y)+" dem Graphen."+(w.some(function(p){ return p[0]===v; })?" Du hast die Achsen vertauscht: "+z(x)+" ist die Stelle auf der x-Achse.":" Geh von der Stelle "+z(x)+" senkrecht bis zum Graphen.")};
  };
  AB.hoehenlinie=function(P,v,ex,oben){
    var F=feld(-5.4,5.4,-3.4,5.2,{H:330}), i, st=P.some(function(p){ return p[1]===ex&&p[0]===v; }); for(i=1;i<P.length;i++) F.strecke(P[i-1],P[i],"geg"); if(v>-3.4&&v<5.2) F.strecke([F.x0,v],[F.x1,v],"dein");
    return {b:F.svg,s:st?"Das ist die Stelle auf der x-Achse. Gefragt ist die Höhe, die der Graph dort erreicht.":(oben?v>ex:v<ex)?"So "+(oben?"hoch":"tief")+" kommt der Graph nie. "+D("Deine Linie")+" berührt ihn nirgends.":"Der Graph reicht noch "+(oben?"höher":"tiefer")+" als "+D("deine Linie")+"."};
  };

  /* ---------- Vektoren und Flächen ---------- */
  /* ab: die Länge ist ein Abstand zweier Punkte */
  AB.vLang=function(a,v,ab){
    var K=a.map(abs), s=K.reduce(function(p,q){ return p+q; },0), q2=K.reduce(function(p,q){ return p+q*q; },0), d3=a.length>2, sum=K.filter(Boolean).map(function(x){ return z(x); }).join(" + "), F;
    if(nah(v,Math.sqrt(q2),.011)) return null; if(nah(v,s,.011)){ if(d3) return {b:null,s:"Du hast die Koordinaten addiert: "+sum+" = "+z(s)+". Das ist der Weg entlang der drei Kanten, gesucht ist die direkte Strecke."}; F=AB.vfeld([[0,0],a,[a[0],0]],{leer:true}); F.strecke([0,0],[a[0],0],"dein"); F.strecke([a[0],0],a,"dein"); F.pfeil([0,0],a,"geg",a[0]*a[1]>0?null:null); return {b:F.svg,s:D("Dein Weg")+" geht um die Ecke: "+sum+" = "+z(s)+". Gesucht ist die direkte Strecke, und die ist kürzer."}; }
    return nah(v,q2,.011)?{b:null,s:z(v)+" ist das Quadrat der Länge. Die Wurzel fehlt noch."}:nah(v,Math.sqrt(abs(a.reduce(function(p,q){ return p+(q<0?-1:1)*q*q; },0))),.011)?{b:null,s:"Du hast ein Quadrat abgezogen. Beim Quadrieren fällt das Minus weg, also werden alle addiert."}:K.filter(Boolean).length<2?{b:null,s:"Der Pfeil liegt genau in Richtung einer Achse. Die Länge kann man direkt ablesen."}:v>s?{b:null,s:(ab?"So groß kann der Abstand":"So lang kann der Vektor")+" nicht sein: Sogar der Umweg "+(d3?"entlang der Kanten":"um die Ecke")+" misst nur "+sum+" = "+z(s)+"."}:v<max.apply(0,K)?{b:null,s:ab?"So klein kann der Abstand nicht sein: Schon in einer Richtung allein sind es "+z(max.apply(0,K))+".":"So kurz kann der Vektor nicht sein: Schon eine Komponente allein ist "+z(max.apply(0,K))+" lang."}:null;
  };
  /* k·a + m·b als Weg, V ist die Antwort */
  AB.vSumme=function(a,b,k,m,V){
    var mal=function(x,n){ return (x<0?"−":"")+(abs(x)===1?"":z(abs(x))+" · ")+n; }, ka=mal(k,"a"), mb=mal(m,"b"), g=function(x,y){ return nah(V[0],x)&&nah(V[1],y); }, A=[k*a[0],k*a[1]], R=[A[0]+m*b[0],A[1]+m*b[1]], eins=nah(V[0],R[0])||nah(V[1],R[1])?"Eine Koordinate stimmt schon. ":"";
    if(a.length>2){ var T=function(p,q){ return V.every(function(x,i){ return nah(x,p*a[i]+q*b[i]); }); }, n=V.filter(function(x,i){ return nah(x,k*a[i]+m*b[i]); }).length; return {b:null,s:n===3?"Alle drei Koordinaten passen.":T(k,-m)?"Hier ist b mit dem falschen Vorzeichen dazugekommen.":T(k,k*m)?"Die "+z(k)+" gehört nur zu a. Du hast auch b damit multipliziert.":n+" von 3 Koordinaten "+(n===1?"stimmt":"stimmen")+". Rechne jede Zeile für sich: "+ka+(m<0?" − ":" + ")+mal(abs(m),"b")+"."}; }
    var w=Math.hypot(V[0],V[1]), W=AB.kurz(V,2.2*max(Math.hypot(A[0],A[1]),Math.hypot(R[0],R[1]),4)), F=AB.vfeld([[0,0],A,R,W],{leer:true});
    F.pfeil([0,0],A,"geg",ka,A[0]*W[1]-A[1]*W[0]>0?-1:1); F.pfeil(A,R,"geg2",mb,-(R[0]-A[0])*A[1]+(R[1]-A[1])*A[0]>0?-1:1); if(w) F.pfeil([0,0],W,"dein");
    return {b:F.svg,s:g(R[0],R[1])?D("Dein Pfeil")+" führt genau dorthin, wo auch der Weg über die beiden anderen endet.":g(A[0]-m*b[0],A[1]-m*b[1])?"Hier ist b mit dem falschen Vorzeichen dazugekommen. Nach "+ka+" geht es um "+mb+" weiter.":abs(k)!==1&&g(k*(a[0]+m*b[0]),k*(a[1]+m*b[1]))?"Die "+z(k)+" gehört nur zu a. Du hast auch b damit multipliziert.":abs(k)!==1&&g(a[0]+m*b[0],a[1]+m*b[1])?"Die "+z(k)+" vor a fehlt noch.":eins+D("Dein Pfeil")+" endet nicht dort, wo der Weg über "+ka+" und "+mb+" hinführt."};
  };
  AB.vPunkt=function(P,g,Q,t,v){
    var m=max(-6,min(7,v)), N=[P[0]+v*g[0],P[1]+v*g[1]], Z=[P[0]+m*g[0],P[1]+m*g[1]], F=AB.vfeld([P,Q,Z,[P[0]+g[0],P[1]+g[1]]],{leer:true}), i, s=v<0?-1:1;
    F.strecke([P[0]-40*g[0],P[1]-40*g[1]],[P[0]+40*g[0],P[1]+40*g[1]],"hilf"); for(i=0;i<Math.floor(abs(m)+1e-9);i++) F.pfeil([P[0]+s*i*g[0],P[1]+s*i*g[1]],[P[0]+s*(i+1)*g[0],P[1]+s*(i+1)*g[1]],"dein"); F.punkt(P,"geg","t = 0",0,-16); F.punkt(Q,"ziel","Q",0,-16); if(m===v&&!nah(v,t)) F.punkt(Z,"dein");
    return {b:F.svg,s:"Mit "+D("t = "+z(v))+" landest du bei ("+z(N[0])+" | "+z(N[1])+"). "+(v*t<0?"Q liegt von t = 0 aus auf der anderen Seite.":abs(v)>abs(t)?"Q liegt schon vorher.":"Bis Q ist es noch weiter.")};
  };
  /* n: Zahlen statt a, b und γ in den Sätzen */
  AB.dreiecksflaeche=function(a,b,g,v,n){
    n=n?[z(a)+" · "+z(b),g+"°",z(a)+" m"]:["a · b","γ","a = "+z(a)]; var G=Math.PI/180, r=a*b*Math.sin(g*G)/2, B=[b*Math.cos(g*G),b*Math.sin(g*G)], pa=nah(v,2*r,.02), re=nah(v,a*b/2,.011), co=nah(v,abs(a*b*Math.cos(g*G)/2),.02), x=rand([0,a,B[0],a+B[0]],.1), F=feld(x[0],x[1],-B[1]*.3,B[1]*1.2,{leer:true,nackt:true,gleich:true}), poly=function(P,c){ E("path",{class:"ab-r ab-"+c,d:"M"+P.map(function(p){ return F.X(p[0]).toFixed(1)+" "+F.Y(p[1]).toFixed(1); }).join("L")+"Z"},F.svg); };
    if(nah(v,r,.02)) return null; if(!pa&&!re&&!co) return nah(v,abs(a*b*Math.sin(g)/2),.02)?{b:null,s:AB.RAD}:v>a*b/2?{b:null,s:"Größer als ½ · "+z(a)+" · "+z(b)+" = "+z(a*b/2)+" kann die Fläche nicht sein. So groß wäre sie bei einem rechten Winkel."}:null;
    if(pa) poly([[0,0],[a,0],[a+B[0],B[1]],B],"dein"); poly([[0,0],[a,0],B],"geg"); F.strecke(B,[B[0],0],"hilf"); if(B[0]<0||B[0]>a) F.strecke([min(0,B[0]),0],[max(a,B[0]),0],"hilf"); F.bogen([0,0],34,0,g,"geg",g+"°"); F.text([a/2,0],n[2],"geg",0,26);
    return {b:F.svg,s:pa?n[0]+" · sin "+n[1]+" ist die Fläche des ganzen Parallelogramms. Das Dreieck ist die Hälfte davon.":re?"½ · "+n[0]+" gilt nur, wenn die beiden Seiten senkrecht aufeinander stehen. Hier ist die Höhe kürzer.":"Du hast mit dem Cosinus gerechnet. Die Höhe liegt dem Winkel "+n[1]+" gegenüber, dazu gehört der Sinus."};
  };
  AB.punktBild=function(L,x0,y0,V){
    var F=feld(-4.6,4.6,-4.6,4.6,{H:360,gleich:true}); F.gerade(L[0][0],L[0][1],"geg"); F.gerade(L[1][0],L[1][1],"geg2"); if(abs(V[0])<=6&&abs(V[1])<=4.6) F.punkt(V,"dein","("+z(V[0])+" | "+z(V[1])+")",0,V[1]>y0?-16:30);
    var a=nah(L[0][0]*V[0]+L[0][1],V[1]), b=nah(L[1][0]*V[0]+L[1][1],V[1]); return {b:F.svg,s:a&&b?D("Dein Punkt")+" liegt auf beiden Geraden.":nah(V[0],y0)&&nah(V[1],x0)?"x und y sind vertauscht. "+D("Dein Punkt")+" liegt deshalb woanders.":a||b?D("Dein Punkt")+" liegt nur auf einer der beiden Geraden.":D("Dein Punkt")+" liegt auf keiner der beiden Geraden."};
  };

  /* ---------- Mengen ---------- */
  /* zwei Kreise, eine Zahl in ihrem Feld; reg: "10" heißt in A, aber nicht in B */
  AB.kreise=function(reg,txt,s,o){
    o=o||{}; var g=E("svg",{viewBox:"0 0 520 230",role:"img"}); E("rect",{class:"ab-r ab-st",x:30,y:8,width:460,height:214,rx:12},g); if(o.mitte) E("path",{class:"ab-r ab-ziel",d:"M260 51.6A78 78 0 0 1 260 178.4A78 78 0 0 1 260 51.6Z"},g);
    E("circle",{class:"ab-l ab-geg",cx:214.5,cy:115,r:78},g); E("circle",{class:"ab-l ab-geg2",cx:305.5,cy:115,r:78},g); E("text",{class:"ab-t ab-geg",x:142,y:52,"text-anchor":"end"},g,o.a||"A"); E("text",{class:"ab-t ab-geg2",x:378,y:52},g,o.b||"B");
    var X={"11":260,"10":182,"01":338,"00":448}; if(reg) E("text",{class:"ab-t ab-gr ab-"+(o.f||"dein"),x:X[reg],y:reg==="00"?196:124,"text-anchor":"middle"},g,txt); return {b:g,s:s};
  };
  var WO={"11":"liegt in A und in B","10":"liegt in A, aber nicht in B","01":"liegt in B, aber nicht in A","00":"liegt weder in A noch in B"};
  AB.mengen=function(W,L,A,B,name){
    var zuviel=W.filter(function(x){ return L.indexOf(x)<0; }), f=L.filter(function(x){ return W.indexOf(x)<0; }), x=zuviel.length?zuviel[0]:f.length?f[0]:null; if(x==null) return null;
    var r=(A.indexOf(x)>=0?"1":"0")+(B.indexOf(x)>=0?"1":"0"); return AB.kreise(r,z(x),"Nimm die "+D(z(x))+": Sie "+WO[r]+". Zu "+name+" gehört sie "+(zuviel.length?"also nicht, bei dir steht sie aber dabei.":"also dazu, bei dir fehlt sie."));
  };
  AB.element=function(W,R){
    var x=W.filter(function(x){ return !R.some(function(y){ return nah(x,y,1e-9); }); }), f=R.length-W.length+x.length;
    return x.length?{b:null,s:"Prüf die "+D(z(x[0]))+" noch einmal: Sie steht in deiner Menge, erfüllt aber nicht alle Bedingungen."+(f>0?" Dafür fehlt "+(f>1?"noch etwas anderes.":"eine andere Zahl."):"")}:f>0?{b:null,s:(W.length?"Was da steht, stimmt alles. Es "+(f>1?"fehlen noch "+f+" Zahlen.":"fehlt noch eine Zahl."):"Die Menge ist nicht leer.")}:null;
  };
})(AB);
