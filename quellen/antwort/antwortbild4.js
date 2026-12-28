/* Deine Antwort im Bild, vierter Teil (28.12.2026): Integral, Zufallsgrößen, Binomial- und Normalverteilung. Ergänzt AB, eingesetzt in Hüttentour und Glocknerrunde der 8. Klasse. */
(function(AB){
  "use strict"; window.__AB=AB;
  var z=AB.z, D=AB.D, nah=AB.nah, feld=AB.feld, rand=AB.rand, E=AB.E, abs=Math.abs, min=Math.min, max=Math.max, mz=function(n){ return n<0?"("+z(n)+")":z(n); };
  function S(s){ return {b:null,s:s}; }
  function pr(p){ var v=p*100; return z(v,v<1?2:1)+" %"; }
  function eng(a,b,e){ return abs(a-b)<=(e||.0012); }
  /* v ist (gerundet) die Wahrscheinlichkeit w; bei kleinen Werten genauer hinsehen, 0 trifft nie etwas */
  function trifft(v,w){ var d=abs(v-w); return v>0&&w>1e-4&&d<=.0012&&(d<=.03*w||d<=6e-5); }
  function randwert(v){ return v>1||v<0?S("Eine Wahrscheinlichkeit liegt immer zwischen 0 und 1."):v===0?S("0 hieße, dass das nie vorkommt. Es ist aber möglich."):v===1?S("1 hieße, dass das ganz sicher eintritt. Es kann aber auch anders kommen."):null; }
  AB.satz=AB.satz||S; AB.pr=pr;
  /* Wahrscheinlichkeiten dürfen auch in Prozent eingegeben werden. r ist der richtige Wert: 1,2 bei r = 0,6 ist keine Prozentzahl, sondern zu groß */
  AB.anteil=function(v,r){ return v>1&&v<=100&&!(v<2&&r>.05)?v/100:v; };

  /* ---------- Integral ---------- */
  function fl(F,f,a,b,c,op){ var d="M"+F.X(a).toFixed(1)+" "+F.Y(0).toFixed(1), i, x; for(i=0;i<=120;i++){ x=a+(b-a)*i/120; d+="L"+F.X(x).toFixed(1)+" "+F.Y(f(x)).toFixed(1); } return E("path",{class:"ab-r ab-"+c,"stroke-width":0,style:op?"fill-opacity:"+op:null,d:d+"L"+F.X(b).toFixed(1)+" "+F.Y(0).toFixed(1)+"Z"},F.svg); }
  function weite(f,a,b){ var lo=0, hi=0, i, y; for(i=0;i<=200;i++){ y=f(a+(b-a)*i/200); lo=min(lo,y); hi=max(hi,y); } return [lo,hi]; }
  function itg(f,a,b){ var n=400, h=(b-a)/n, s=f(a)+f(b), i; for(i=1;i<n;i++) s+=(i%2?4:2)*f(a+i*h); return s*h/3; }
  AB.itg=itg;
  /* Das Ergebnis v als Rechteck über demselben Intervall: ist es so groß wie die Fläche unter der Kurve? o: {xl, zusatz} */
  AB.gleichgross=function(f,a,b,v){
    var w=weite(f,a,b), r=itg(f,a,b), h=v/(b-a), sp=w[1]-w[0]||1, m=max(-sp*1.3+w[0],min(w[1]+sp*1.3,h)), y=rand([w[0],w[1],m,0],.1), F=feld(a-(b-a)*.16,b+(b-a)*.16,y[0],y[1],{leer:true}), neg=w[0]<-1e-9;
    fl(F,f,a,b,"geg"); F.kurve(f,"geg",a,b); E("rect",{class:"ab-r ab-dein",x:F.X(a),y:min(F.Y(0),F.Y(m)),width:F.X(b)-F.X(a),height:abs(F.Y(m)-F.Y(0))},F.svg); var tief=w[0]<-sp*.2; F.text([a,0],z(a),"ink",tief?-14:0,tief?-8:22); F.text([b,0],z(b),"ink",tief?14:0,tief?-8:22);
    return {b:F.svg,s:nah(v,r,.011)?"Rechteck und Fläche sind gleich groß.":!neg&&v<0?"Dein Wert ist negativ, das rosa Rechteck liegt deshalb unter der Achse. Die Kurve liegt hier aber ganz darüber.":nah(v,0,1e-9)?neg?"0 hieße, dass sich die Flächen über und unter der Achse genau aufheben. Das tun sie hier nicht.":"Bei 0 gäbe es gar keine Fläche.":h>w[1]+1e-9||h<w[0]-1e-9?D("Das rosa Rechteck")+" hat genau deinen Wert. So "+(h>w[1]?"hoch":"tief")+" kommt die Kurve aber nirgends, das Ergebnis ist also zu "+(h>w[1]?"groß":"klein")+".":D("Das rosa Rechteck")+" hat genau deinen Wert. Es ist "+(w[1]<1e-9?(v>r?"kleiner":"größer")+" als die blaue Fläche. Beide liegen unter der Achse und zählen negativ.":(v>r?"größer":"kleiner")+" als "+(neg?"die Bilanz der blauen Fläche":"die Fläche unter der Kurve")+".")};
  };
  /* Integral einer Polynomfunktion: Fa, Fb sind die Werte der Stammfunktion, fa, fb die von f, A der Flächeninhalt */
  AB.integral=function(f,a,b,v,Fa,Fb,A){
    var r=Fb-Fa, t=function(w){ return nah(v,w,.011)&&!nah(w,r,.011); };
    if(nah(v,r,.011)) return null;
    if(t(-r)) return S("Die Größe stimmt. Gerechnet wird obere minus untere Grenze, also F("+z(b)+") − F("+z(a)+").");
    if(t(Fb+Fa)) return S("F("+z(a)+") wird abgezogen"+(Fa<0?". Der Wert ist selbst negativ, dadurch entsteht minus minus.":", du hast es addiert."));
    if(t(Fb)) return S("Das ist F("+z(b)+"). Davon muss noch F("+z(a)+") = "+z(Fa)+" weg.");
    if(t(f(b)-f(a))) return S("Du hast die Grenzen in f eingesetzt. Zuerst brauchst du eine Stammfunktion.");
    if(A!=null&&t(A)){ var g=AB.gleichgross(f,a,b,v); g.s="Das ist der Flächeninhalt. Beim Integral zählt aber negativ, was unter der Achse liegt."; return g; }
    return AB.gleichgross(f,a,b,v);
  };
  /* Unter- und Obersumme; ys sind die Höhen, f darf fehlen */
  AB.summe=function(v,ys,w,ober,alle,f,a){
    var s=ys.reduce(function(p,q){ return p+q; },0), n=ys.length, F=null, i; if(nah(v,s*w,1e-6)) return null;
    if(f){ var b=a+n*w, h=weite(f,a,b), y=rand([0,h[1]],.12); F=feld(a-n*w*.1,b+n*w*.1,-h[1]*.12,y[1],{leer:true}); for(i=0;i<n;i++) E("rect",{class:"ab-r ab-ziel",style:"stroke-dasharray:none",x:F.X(a+i*w),y:F.Y(ys[i]),width:F.X(a+w)-F.X(a),height:F.Y(0)-F.Y(ys[i])},F.svg); F.kurve(f,"geg",a,b); for(i=0;i<=n;i++) F.text([a+i*w,0],z(a+i*w),"ink",0,20).setAttribute("font-size",14); }
    return {b:F&&F.svg,s:nah(v,s,1e-6)&&w!==1?"Du hast nur die Höhen addiert. Jede gehört noch mit der Breite "+z(w)+" multipliziert.":alle!=null&&nah(v,alle*w,1e-6)?"Das sind "+(n+1)+" Rechtecke. Es gibt aber nur "+n+" Streifen.":"Bei der "+(ober?"Obersumme":"Untersumme")+" nimmst du in jedem Streifen den "+(ober?"größten":"kleinsten")+" Funktionswert. Das sind "+n+" Rechtecke mit der Breite "+z(w)+"."};
  };
  /* Stammfunktion prüfen: Q ist die eingegebene Funktion, f die gegebene */
  AB.ableitprobe=function(Q,f){
    var X=[2,1,3,-1,.5], i, x, q, h=1e-4, dq=function(x){ return (Q(x+h)-Q(x-h))/(2*h); }, g=X.every(function(x){ return nah(Q(x),(f(x+h)-f(x-h))/(2*h),1e-3); }); for(i=0;i<X.length;i++){ x=X[i]; q=dq(x); if(isFinite(q)&&abs(q-f(x))>1e-3) break; } if(i===X.length) return null;
    return S(g?"Du hast abgeleitet. Gesucht ist der Weg zurück: Welche Funktion hat f als Ableitung?":X.every(function(x){ return nah(Q(x),f(x),1e-6); })?"Das ist f selbst. Gesucht ist eine Funktion, deren Ableitung f ist.":"Leite "+D("deine Funktion")+" zur Probe ab: Bei x = "+z(x)+" kommt "+z(q)+" heraus, f("+z(x)+") ist aber "+z(f(x))+".");
  };
  /* Stelle c teilt die Fläche */
  AB.teilen=function(f,a,b,c){
    if(!(c>a&&c<b)) return S("Die Stelle muss zwischen "+z(a)+" und "+z(b)+" liegen."); var g=itg(f,a,b), l=itg(f,a,c), h=weite(f,a,b), F=feld(a-(b-a)*.16,b+(b-a)*.12,-h[1]*.14,h[1]*1.08,{leer:true}); fl(F,f,a,c,"dein",.3); fl(F,f,c,b,"geg"); F.kurve(f,"geg",a,b); F.strecke([c,0],[c,f(c)],"dein"); F.text([c,0],z(c),"dein",0,22);
    return {b:F.svg,s:nah(l/g,.5,.002)?"Beide Teile sind gleich groß.":"Links von "+D(z(c))+" liegen "+z(l/g*100,0)+" % der Fläche. Es sollen 50 % sein."};
  };
  /* obere Grenze b so, dass das Integral von 0 bis b den Wert v hat */
  AB.grenzeb=function(k,v,b){
    if(!(b>0)) return S("Gesucht ist eine positive Zahl."); var r=Math.sqrt(2*v/k), w=k*b*b/2, x=max(r,min(b,r*2))*1.25, F=feld(-x*.1,x,-k*x*.14,k*x*1.02,{leer:true}), f=function(t){ return k*t; }; fl(F,f,0,min(b,x),"dein",.28); F.kurve(f,"geg",0,x); F.text([min(b,x),0],z(b),"dein",0,22);
    return {b:F.svg,s:nah(w,v,.011)?"Die Fläche passt.":nah(b,v/k,.011)&&!nah(b,r,.011)?"Du hast in k · x eingesetzt. Gesucht ist aber die Fläche darunter, dafür brauchst du die Stammfunktion.":"Mit "+D("b = "+z(b))+" ist die Fläche "+z(w)+". Es sollen "+z(v)+" sein."};
  };

  /* ---------- Zufallsgrößen ---------- */
  /* Werte xs mit Wahrscheinlichkeiten ps als Gewichte auf einem Brett, Stütze bei v */
  AB.schwerpunkt=function(xs,ps,v){
    var m=0, lo=min.apply(0,xs), hi=max.apply(0,xs), sp=hi-lo||1, s=E("svg",{viewBox:"0 0 520 236",role:"img"}), X=function(x){ return 60+(x-lo)/sp*400; }, pm=max.apply(0,ps), g, vx, w, ok, mi=xs.reduce(function(p,q){ return p+q; },0)/xs.length; xs.forEach(function(x,i){ m+=x*ps[i]; }); ok=nah(v,m,.006); vx=X(max(lo-sp*.1,min(hi+sp*.1,v))); w=ok?0:(m>v?1:-1)*min(7,2+abs(m-v)/sp*30); g=E("g",{transform:"rotate("+w.toFixed(2)+" "+vx.toFixed(1)+" 150)"},s);
    E("path",{class:"ab-l ab-st",d:"M"+(X(lo)-44)+" 150H"+(X(hi)+44)},g); xs.forEach(function(x,i){ var h=ps[i]/pm*92; E("rect",{class:"ab-f ab-geg",x:X(x)-17,y:147-h,width:34,height:h,rx:4},g); E("text",{class:"ab-t ab-geg",x:X(x),y:139-h,"text-anchor":"middle","font-size":15},g,z(x)); });
    E("path",{class:"ab-f ab-dein",d:"M"+vx+" 153l-20 40h40z"},s); E("text",{class:"ab-t ab-dein",x:vx,y:216,"text-anchor":"middle"},s,z(v));
    return {b:s,s:ok?"Das Brett ist im Gleichgewicht.":(nah(v,mi,.006)&&!nah(mi,m,.006)?"Das ist der Durchschnitt der Werte, die Wahrscheinlichkeiten fehlen noch. ":"")+(v<lo||v>hi?"So "+(v<lo?"klein":"groß")+" kann der Erwartungswert nicht sein, er liegt immer zwischen dem kleinsten und dem größten Wert.":"Die Säulen sind die Wahrscheinlichkeiten als Gewichte. Steht die Stütze bei "+D(z(v))+", kippt das Brett nach "+(m>v?"rechts":"links")+".")};
  };

  /* ---------- Binomialverteilung ---------- */
  function bin(n,p){ var a=[], q=1-p, i, v=Math.pow(q,n); for(i=0;i<=n;i++){ a.push(v); v=v*(n-i)/(i+1)*p/q; } return a; }
  function name(i,j,n){ return i===j?"P(X = "+i+")":i===0?"P(X ≤ "+j+")":j===n?"P(X ≥ "+i+")":"P("+i+" ≤ X ≤ "+j+")"; }
  /* gefragt ist P(A ≤ X ≤ B), v ist die Antwort */
  AB.saeulen=function(n,p,A,B,v){
    var P=bin(n,p), sum=function(i,j){ var s=0, k; for(k=max(0,i);k<=min(n,j);k++) s+=P[k]; return s; }, r=sum(A,B), W=null, geg=false, C=1, i; v=AB.anteil(v,r); if(eng(v,r,.0011)) return null; if(randwert(v)) return randwert(v);
    for(i=1;i<=A;i++) C=C*(n-A+i)/i;
    var K=[]; [0,A-1,A,A+1,B,B+1].forEach(function(a){ [n,B+1,B,B-1,A,A-1].forEach(function(b){ if(a>=0&&b<=n&&a<=b&&!(a===0&&b===n)&&!(a===A&&b===B)) K.push([a,b,abs(a-A)+abs(b-B)]); }); }); K.sort(function(x,y){ return x[2]-y[2]; });
    if(trifft(v,1-r)) geg=true; else K.some(function(k){ if(trifft(v,sum(k[0],k[1]))){ W=k; return true; } return false; });
    var GS=A===B?"Gefragt ist die Säule mit dem goldenen Rand":"Gefragt sind die Säulen mit dem goldenen Rand", one=Math.pow(p,A)*Math.pow(1-p,n-A), s=null; if(!geg&&!W&&A===B){ s=eng(v,one,max(1e-5,one*.02))?"Das ist die Wahrscheinlichkeit für einen einzigen Weg, bei dem die Reihenfolge feststeht. Es gibt aber viele Wege mit genau "+A+" Treffern.":trifft(v,Math.pow(p,A))?"Das sind nur die "+A+" Treffer. Die übrigen "+(n-A)+" Versuche müssen Nieten sein, das gehört auch dazu.":trifft(v,C*Math.pow(p,A))?"Die Nieten fehlen: Die übrigen "+(n-A)+" Versuche gehören mit "+z(1-p)+" hoch "+(n-A)+" dazu.":trifft(v,C*Math.pow(1-p,A)*Math.pow(p,n-A))&&!eng(p,.5)?"Treffer und Nieten sind vertauscht. Die Wahrscheinlichkeit "+z(p)+" gehört zu den "+A+" Treffern.":null; }
    /* Bild */
    var m=n*p, sd=Math.sqrt(m*(1-p)), k0=max(0,min(Math.floor(m-3.4*sd),A>0?A-1:0,B)), k1=min(n,max(Math.ceil(m+3.4*sd),A,B<n?B+1:0)); if(A===0&&k0>B-6) k0=max(0,B-6); if(A===0) k0=max(0,Math.floor(min(m-3.4*sd,B))); if(B===n) k1=min(n,Math.ceil(max(m+3.4*sd,A)));
    var N=k1-k0+1, b=min(54,500/N), x0=260-N*b/2, H=236, q=0, G=E("svg",{viewBox:"0 0 520 "+H,role:"img"}), st=N>24?5:N>14?2:1, drin=function(k){ return geg?k<A||k>B:W?k>=W[0]&&k<=W[1]:false; }; for(i=k0;i<=k1;i++) q=max(q,P[i]);
    E("path",{class:"ab-ax",d:"M0 200H520"},G); for(i=k0;i<=k1;i++){ var h=P[i]/q*176, x=x0+(i-k0)*b; E("rect",{class:"ab-f ab-"+(drin(i)?"dein":"grau"),x:x+b*.12,y:200-h,width:b*.76,height:max(1,h)},G); if(i>=A&&i<=B) E("rect",{class:"ab-l ab-ziel","stroke-width":3,x:x+b*.05,y:200-h-3,width:b*.9,height:h+6,rx:2},G); if(i%st===0||i===A&&A===B) E("text",{class:"ab-t ab-ink",x:x+b/2,y:222,"text-anchor":"middle","font-size":min(16,b*.8+6)},G,i); }
    if(!s){ if(geg) s="Dein Wert ist die Wahrscheinlichkeit für das Gegenteil. "+GS+"."; else if(W){ var f=[], u=[]; for(i=0;i<=n;i++){ if(i>=A&&i<=B&&!drin(i)) f.push(i); if((i<A||i>B)&&drin(i)) u.push(i); } s=D("Dein Wert")+" gehört zu "+name(W[0],W[1],n)+". "+(f.length===1&&!u.length?"Die Säule bei "+f[0]+" gehört auch noch dazu.":u.length===1&&!f.length?"Die Säule bei "+u[0]+" gehört nicht mehr dazu.":GS+"."); } else s=GS+(A===B?".":", alle zusammen.")+" "+(v>r?"Dein Wert ist dafür zu groß.":"Dein Wert ist dafür zu klein."); }
    return {b:G,s:s};
  };
  /* kleinste Versuchszahl für mindestens einen Treffer mit Wahrscheinlichkeit t */
  AB.versuche=function(v,p,t){
    if(!(v>0)) return null; if(Math.round(v)!==v) return S("Gesucht ist eine ganze Zahl. Bei "+z(v)+" Versuchen musst du aufrunden."); var w=1-Math.pow(1-p,v), u=1-Math.pow(1-p,v-1); return S("Mach die Probe: Bei "+D(z(v)+" Versuchen")+" ist mindestens ein Treffer mit "+pr(w)+" dabei. "+(w<t?"Verlangt sind mindestens "+pr(t)+".":"Das reicht, aber "+z(v-1)+" Versuche reichen mit "+pr(u)+" auch schon."));
  };

  /* mindestens ein Treffer in n Versuchen */
  AB.mindestens=function(v,p,n){
    var q=Math.pow(1-p,n), N=n===1?"Versuch":"Versuchen"; return randwert(v)||S(trifft(v,n*p)?"Du hast "+n+" · p gerechnet. Bei genug Versuchen käme so mehr als 1 heraus, das kann nicht sein.":trifft(v,q)?"Das ist die Wahrscheinlichkeit, dass es nie gelingt. Gefragt ist das Gegenteil davon.":trifft(v,Math.pow(p,n))?"So wahrscheinlich ist es, dass es jedes Mal gelingt.":trifft(v,n*p*Math.pow(1-p,n-1))?"Das ist die Wahrscheinlichkeit für genau einen Treffer. Mindestens einer heißt: einer oder mehr.":v<p?"Schon ein einziger Versuch gelingt mit "+pr(p)+". Mit "+n+" "+N+" muss es wahrscheinlicher sein.":"Rechne zuerst, wie wahrscheinlich es "+n+"-mal hintereinander nicht gelingt. Der Rest auf 1 ist die gesuchte Wahrscheinlichkeit.");
  };

  /* ---------- Normalverteilung ---------- */
  function phi(x){ return Math.exp(-x*x/2)/Math.sqrt(2*Math.PI); }
  function Phi(x){ if(x<-8) return 0; if(x>8) return 1; var a=abs(x), n=120, h=a/n, s=phi(0)+phi(a), i; for(i=1;i<n;i++) s+=(i%2?4:2)*phi(i*h); s=s*h/3; return x<0?.5-s:.5+s; }
  function haus(mu,s,o){ var F=feld(mu-3.7*s,mu+3.7*s,-.075/s,.45/s,{leer:true,nackt:true,H:250}); F.strecke([F.x0,0],[F.x1,0],"st",2.2); F.f=function(x){ return phi((x-mu)/s)/s; }; F.kl=function(x){ return max(F.x0,min(F.x1,x)); }; F.fl=function(a,b,c,op){ if(F.kl(b)>F.kl(a)) fl(F,F.f,F.kl(a),F.kl(b),c,op); }; F.zahl=function(x,c,dx){ if(x>F.x0&&x<F.x1){ F.strecke([x,0],[x,F.f(x)],c||"st",2.2); F.text([x,0],z(x),c||"ink",dx||0,24); } }; F.zu=function(){ F.kurve(F.f,"geg"); F.merk(F.Y(0)+26,4); F.merk(F.Y(F.f(mu)),6); return F.svg; }; void o; return F; }
  function nm(a,b){ return a===-Infinity?"P(X ≤ "+z(b)+")":b===Infinity?"P(X ≥ "+z(a)+")":"P("+z(a)+" ≤ X ≤ "+z(b)+")"; }
  /* gefragt ist P(A ≤ X ≤ B), eine Grenze darf unendlich sein; aussen: gefragt ist, was außerhalb liegt */
  AB.glocke=function(mu,s,A,B,v,aussen){
    var I=Infinity, W=function(a,b){ return Phi((b-mu)/s)-Phi((a-mu)/s); }, r=aussen?1-W(A,B):W(A,B), M=null, txt=null; v=AB.anteil(v,r); if(eng(v,r,.0011)) return null; if(randwert(v)) return randwert(v);
    var K=[]; if(A>-I&&B<I){ K=[[-I,B],[-I,A],[A,I],[B,I],[mu,B],[A,mu]]; } else K=[[mu,A>-I?A:B],[A>-I?A:B,mu]].filter(function(k){ return k[0]<k[1]; });
    if(trifft(v,1-r)) M=aussen?[[A,B]]:[[-I,A],[B,I]].filter(function(k){ return isFinite(k[0])||isFinite(k[1]); }); else { K.some(function(k){ if(trifft(v,W(k[0],k[1]))){ M=[k]; return true; } return false; }); if(M) txt=D("Dein Wert")+" gehört zu "+nm(M[0][0],M[0][1])+". Gefragt ist die goldene Fläche."; }
    var G=function(q){ return aussen?1-(Phi((B-mu)/q)-Phi((A-mu)/q)):Phi((B-mu)/q)-Phi((A-mu)/q); }, F=haus(mu,s); if(aussen){ F.fl(-I,A,"ziel",.34); F.fl(B,I,"ziel",.34); } else F.fl(A,B,"ziel",.34); if(M) M.forEach(function(k){ F.fl(k[0],k[1],"dein",.34); }); [A,B].forEach(function(x){ if(isFinite(x)) F.zahl(x); });
    if(!txt) txt=M?"Dein Wert ist die Wahrscheinlichkeit für das Gegenteil, also die rosa Fläche. Gefragt ist die goldene.":!aussen&&s!==1&&trifft(v,G(s*s))?"Du hast die Varianz eingesetzt. Gebraucht wird die Standardabweichung σ = "+z(s)+".":!aussen&&s!==1&&trifft(v,G(Math.sqrt(s)))?"Du hast die Wurzel aus σ eingesetzt. "+z(s)+" ist aber schon die Standardabweichung.":A===-I&&trifft(v,F.f(B))||B===I&&trifft(v,F.f(A))?"Das ist der Funktionswert der Dichte, also die Höhe der Kurve. Die Wahrscheinlichkeit ist die Fläche darunter.":"Gefragt ist die goldene Fläche. Die ganze Fläche unter der Kurve ist 1, "+(v>r?"dein Wert ist dafür zu groß.":"dein Wert ist dafür zu klein.");
    return {b:F.zu(),s:txt};
  };
  /* μ und σ abgelesen: Kurve mit den eingegebenen Werten neben der gegebenen */
  AB.glocken=function(mu,s,m,t){
    if(!(t>0)) return S("Die Standardabweichung ist ein Abstand, also immer positiv."); var F=feld(mu-4.2*s,mu+4.2*s,-.06/s,max(.44/s,min(.44/t,.9/s)),{leer:true,nackt:true,H:250}), a=nah(m,mu,.05), b=nah(t,s,.05), g=function(q,u){ return function(x){ return phi((x-q)/u)/u; }; }; F.strecke([F.x0,0],[F.x1,0],"st",2.2); F.kurve(g(mu,s),"geg"); F.kurve(g(m,t),"dein"); F.merk(F.Y(0),4); F.merk(8,4); F.punkt([mu-s,g(mu,s)(mu-s)],"geg"); F.punkt([mu+s,g(mu,s)(mu+s)],"geg");
    return {b:F.svg,s:a&&b?"Beide Kurven liegen aufeinander.":a?nah(t,2*s,.05)?"Das ist der Abstand der beiden Wendepunkte. σ reicht nur vom Gipfel bis zu einem von ihnen.":nah(t,s*s,.05)?"Das ist die Varianz. Gefragt ist σ, der Abstand vom Gipfel zum Wendepunkt.":"Der Gipfel sitzt. "+D("Deine Kurve")+" ist aber zu "+(t>s?"breit und zu flach":"schmal und zu hoch")+".":b?"Die Breite stimmt. "+D("Deine Kurve")+" liegt aber zu weit "+(m>mu?"rechts":"links")+".":D("Deine Kurve")+" hat ihren Gipfel an einer anderen Stelle, und die Breite passt auch noch nicht."};
  };
  /* Grenze x, von der aus links (oder rechts) der Anteil p liegen soll */
  AB.grenze=function(mu,s,x,p,links,u){
    var w=Phi((x-mu)/s), q=links?w:1-w, F=haus(mu,s); if(links) F.fl(-Infinity,x,"dein",.34); else F.fl(x,Infinity,"dein",.34); F.zahl(x,"dein"); F.zahl(mu);
    return {b:F.zu(),s:eng(q,p,.003)?"Der Anteil passt.":eng(1-q,p,.004)?(links?"Rechts":"Links")+" von deiner Grenze liegen "+pr(p)+". Sie sollen aber "+(links?"links":"rechts")+" davon liegen.":(links?"Links":"Rechts")+" von "+D(z(x)+(u?" "+u:""))+" liegen "+pr(q)+" der Werte. Es sollen "+pr(p)+" sein."};
  };
  AB.mitte=function(mu,s,lo,hi,g){
    if(!(lo<hi)) return S("Die untere Grenze muss kleiner sein als die obere."); var q=Phi((hi-mu)/s)-Phi((lo-mu)/s), F=haus(mu,s), sy=nah(mu-lo,hi-mu,s*.04); F.fl(lo,hi,"dein",.34); F.zahl(lo,"dein"); F.zahl(hi,"dein"); F.zahl(mu);
    return {b:F.zu(),s:sy&&eng(q,g,.004)?"Der Bereich passt.":lo>=mu||hi<=mu?"Dein Bereich liegt ganz "+(lo>=mu?"rechts":"links")+" von μ. μ gehört genau in die Mitte.":!sy?"Dein Bereich liegt nicht symmetrisch: Links von μ sind es "+z(mu-lo)+", rechts "+z(hi-mu)+".":eng(q,2*g-1,.004)?"Zwischen deinen Grenzen liegen nur "+pr(q)+". Auf jeder Seite bleiben "+pr((1-g))+" übrig, es darf aber beides zusammen nur so viel sein.":"Zwischen deinen Grenzen liegen "+pr(q)+" der Werte. Es sollen "+pr(g)+" sein."};
  };
  /* σ so, dass der Anteil p kleiner als a ist */
  AB.streuung=function(mu,a,p,s,u){
    if(!(s>0)) return S("Die Standardabweichung ist immer positiv. Das Minus kommt vom z-Wert und von der Differenz, beide sind negativ."); var q=Phi((a-mu)/s), F=haus(mu,max(s,abs(a-mu)/3.4)); if(max(s,abs(a-mu)/3.4)!==s) return S("Mit "+D("σ = "+z(s))+" gäbe es unter "+z(a)+(u?" "+u:"")+" fast keine Werte. Es sollen "+pr(p)+" sein."); F.fl(-Infinity,a,"dein",.4); F.zahl(a,"dein"); F.zahl(mu);
    return {b:F.zu(),s:eng(q,p,.002)?"Der Anteil passt.":"Mit "+D("σ = "+z(s))+" wären "+pr(q)+" der Werte kleiner als "+z(a)+(u?" "+u:"")+". Es sollen "+pr(p)+" sein."};
  };
})(AB);
