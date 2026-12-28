/* Deine Antwort im Bild (28.12.2026): Eine falsche Eingabe wird gezeichnet oder eingesetzt, statt nur abgelehnt zu werden. Die Lösung steht nicht dabei.
   Eigenständig, eingesetzt in die Übungsteile der 5., 6. und 8. Klasse. Jede Funktion liefert {b: Bild oder null, s: Satz}. „dein“ ist rosa, die Angabe blau, das Ziel gold. */
var AB=(function(){
  "use strict";
  var NS="http://www.w3.org/2000/svg", min=Math.min, max=Math.max, abs=Math.abs, G=Math.PI/180;
  function E(n,a,p,t){ var e=document.createElementNS(NS,n); for(var k in a) if(a[k]!=null) e.setAttribute(k,a[k]); if(t!=null) e.textContent=t; if(p) p.appendChild(e); return e; }
  function z(v,d){ var s=abs(v).toFixed(d==null?2:d); if(s.indexOf(".")>=0) s=s.replace(/0+$/,"").replace(/\.$/,""); var q=s.split("."); if(q[0].length>4) q[0]=q[0].replace(/\B(?=(\d{3})+$)/g,"\u202f"); s=q.join("."); return (v<0&&parseFloat(s)?"−":"")+s.replace(".",","); }
  function nah(a,b,e){ return abs(a-b)<=(e==null?.006:e)+abs(b)*.002; }
  function D(s){ return "<b class='dein'>"+s+"</b>"; }
  function geld(v){ var s=z(v); return /,\d$/.test(s)?s+"0":s; }
  function P2(p){ return "("+z(p[0])+" | "+z(p[1])+")"; }
  function schritt(w){ var p=Math.pow(10,Math.floor(Math.log(w)/Math.LN10+1e-9)), m=w/p; return p*(m<=1.001?1:m<=2.001?2:m<=5.001?5:10); }
  /* ---------- Zeichenfläche ---------- */
  function feld(x0,x1,y0,y1,o){
    o=o||{}; var W=520, H=o.H||300, F={}, s=E("svg",{viewBox:"0 0 "+W+" "+H,role:"img"});
    if(o.gleich){ var u=min(W/(x1-x0),H/(y1-y0)), cx=(x0+x1)/2, cy=(y0+y1)/2; x0=cx-W/u/2; x1=cx+W/u/2; y0=cy-H/u/2; y1=cy+H/u/2; }
    var X=function(x){ return (x-x0)/(x1-x0)*W; }, Y=function(y){ return H-(y-y0)/(y1-y0)*H; }; F.svg=s; F.X=X; F.Y=Y; F.W=W; F.H=H; var B=[H,0]; if(o.nackt) s.__h=B;
    function m(y,r){ y=max(0,min(H,y)); B[0]=min(B[0],y-(r||0)); B[1]=max(B[1],y+(r||0)); } F.merk=m; F.x0=x0; F.x1=x1; F.y0=y0; F.y1=y1;
    if(!o.leer){ var g=E("g",{class:"ab-g"},s), sx=schritt((x1-x0)/8.5), sy=o.gleich?sx:schritt((y1-y0)/6), x, y, ax=y0<0&&y1>0?Y(0):H-1, ay=x0<0&&x1>0?X(0):1;
      for(x=Math.ceil(x0/sx)*sx;x<=x1;x+=sx){ E("path",{d:"M"+X(x)+" 0V"+H},g); if(abs(x)>1e-9&&X(x)>14&&X(x)<W-14) E("text",{x:X(x),y:min(H-6,ax+19),"text-anchor":"middle"},g,z(x)); }
      for(y=Math.ceil(y0/sy)*sy;y<=y1;y+=sy){ E("path",{d:"M0 "+Y(y)+"H"+W},g); if(abs(y)>1e-9&&Y(y)>14&&Y(y)<H-14) E("text",{x:max(30,ay-7),y:Y(y)+5,"text-anchor":"end"},g,z(y)); } }
    if(!o.nackt){ if(y0<0&&y1>0) E("path",{class:"ab-ax",d:"M0 "+Y(0)+"H"+W},s); if(x0<0&&x1>0) E("path",{class:"ab-ax",d:"M"+X(0)+" 0V"+H},s); }
    F.strecke=function(A,B,c,w){ m(Y(A[1]),3); m(Y(B[1]),3); return E("path",{class:"ab-l ab-"+c,"stroke-width":w||null,d:"M"+X(A[0]).toFixed(1)+" "+Y(A[1]).toFixed(1)+"L"+X(B[0]).toFixed(1)+" "+Y(B[1]).toFixed(1)},s); };
    F.gerade=function(k,d,c){ return F.strecke([x0,k*x0+d],[x1,k*x1+d],c); };
    F.kurve=function(f,c,a,b){ var d="", an=0, i, x, y; a=a==null?x0:a; b=b==null?x1:b; for(i=0;i<=240;i++){ x=a+(b-a)*i/240; y=f(x); if(!isFinite(y)||y>y1+(y1-y0)||y<y0-(y1-y0)){ an=0; continue; } d+=(an?"L":"M")+X(x).toFixed(1)+" "+Y(y).toFixed(1); an=1; } return E("path",{class:"ab-l ab-"+c,d:d},s); };
    F.text=function(P,t,c,dx,dy,an){ m(Y(P[1])+(dy||0)-7,12); return E("text",{class:"ab-t ab-"+c,x:X(P[0])+(dx||0),y:Y(P[1])+(dy||0),"text-anchor":an||"middle"},s,t); };
    F.punkt=function(P,c,t,dx,dy,an){ m(Y(P[1]),10); E("circle",{class:"ab-p ab-"+c,cx:X(P[0]),cy:Y(P[1]),r:8},s); if(t) F.text(P,t,c,dx==null?0:dx,dy==null?-16:dy,an); };
    F.pfeil=function(A,B,c,t,q){ q=25*(q||1); var a=X(A[0]), b=Y(A[1]), e=X(B[0]), f=Y(B[1]), l=Math.hypot(e-a,f-b)||1, _=(m(b,4),m(f,8)), u=(e-a)/l, v=(f-b)/l, h=min(17,l*.6); E("path",{class:"ab-l ab-"+c,d:"M"+a+" "+b+"L"+(e-u*h*.8)+" "+(f-v*h*.8)},s); E("path",{class:"ab-f ab-"+c,d:"M"+e+" "+f+"L"+(e-u*h-v*h*.45)+" "+(f-v*h+u*h*.45)+"L"+(e-u*h+v*h*.45)+" "+(f-v*h-u*h*.45)+"Z"},s); if(t) E("text",{class:"ab-t ab-"+c,x:(a+e)/2+v*q,y:(b+f)/2-u*q+6,"text-anchor":"middle"},s,t); };
    F.bogen=function(M,r,w1,w2,c,t){ var d="", i, w; for(i=0;i<=40;i++){ w=(w1+(w2-w1)*i/40)*G; m(Y(M[1])-r*Math.sin(w),t?14:3); d+=(i?"L":"M")+(X(M[0])+r*Math.cos(w)).toFixed(1)+" "+(Y(M[1])-r*Math.sin(w)).toFixed(1); } E("path",{class:"ab-l ab-"+c,"stroke-width":2.6,d:d},s); if(t){ w=(w1+w2)/2*G; r=max(r+20,min(230,17/Math.sin(max(4,min(90,abs(w2-w1)))/2*G))); E("text",{class:"ab-t ab-"+c,x:X(M[0])+r*Math.cos(w),y:Y(M[1])-r*Math.sin(w)+6,"text-anchor":"middle"},s,t); } };
    return F;
  }
  function rand(a,f){ var lo=min.apply(0,a), hi=max.apply(0,a), r=(hi-lo)*(f||.18)||1; return [lo-r,hi+r]; }
  var ueb=function(a,b){ return a>b?"über":"unter"; };

  /* ---------- Geraden und Parabeln ---------- */
  /* P: zwei Punkte [x, y, Beschriftung, Name im 4. Fall, Name im 3. Fall] */
  function gerade(k,d,P){
    var xs=rand(P.map(function(p){ return p[0]; }).concat(0)), ys=P.map(function(p){ return p[1]; }).concat(0), sp=max.apply(0,ys)-min.apply(0,ys)||4, w=P.map(function(p){ return k*p[0]+d; });
    w.concat(d).forEach(function(v){ if(v>min.apply(0,ys)-sp*.9&&v<max.apply(0,ys)+sp*.9) ys.push(v); }); var yr=rand(ys), F=feld(xs[0],xs[1],yr[0],yr[1]), L=P.map(function(p,i){ return nah(w[i],p[1],sp*.004); }), n=L.filter(Boolean).length, kr=(P[1][1]-P[0][1])/(P[1][0]-P[0][0]);
    F.gerade(k,d,"dein"); P.forEach(function(p,i){ F.punkt(p,"ziel",p[2],0,w[i]>p[1]?30:-16); });
    var ge=D("Deine Gerade"), a=L.indexOf(true), b=L.indexOf(false), s=n===P.length?"Jetzt geht "+D("deine Gerade")+" durch beide Punkte.":n?ge+" geht durch "+(P[a][3]||P[a][2])+", läuft aber "+ueb(w[b],P[b][1])+" "+(P[b][4]||P[b][2])+" vorbei."
      :nah(k,kr)?"Die Steigung passt. "+ge+" liegt nur zu "+(w[0]>P[0][1]?"hoch":"tief")+", es fehlt also am d.":k*kr<0?(P[0][4]?"Von "+P[0][4]+" zu "+P[1][4]:"Von "+P[0][2]+" nach "+P[1][2])+" geht es "+(kr>0?"hinauf":"hinunter")+", "+D("deine Gerade")+" "+(k>0?"steigt":"fällt")+" aber."
      :kr&&nah(k,1/kr)?"Hier sind waagrecht und senkrecht vertauscht. "+ge+" ist deshalb zu "+(abs(k)>abs(kr)?"steil":"flach")+".":ge+" geht an beiden Punkten vorbei.";
    return {b:F.svg,s:s};
  }
  /* abgelesene Gerade neben der gezeichneten */
  function abgelesen(k,d,kr,dr){
    var F=feld(-5,5,-5,5,{H:360,gleich:true}), ko=nah(k,kr), dq=nah(d,dr), ge=D("Deine Gerade"); F.gerade(kr,dr,"geg"); F.gerade(k,d,"dein");
    return {b:F.svg,s:ko&&dq?"Beide Geraden liegen aufeinander.":dq?ge+" beginnt auf der senkrechten Achse richtig. "+(k*kr<0?"Sie "+(k>0?"steigt":"fällt")+" aber, wo die blaue "+(kr>0?"steigt":"fällt")+".":"Sie ist aber zu "+(abs(k)>abs(kr)?"steil":"flach")+"."):ko?"Die Steigung stimmt. "+ge+" läuft parallel und liegt zu "+(d>dr?"hoch":"tief")+".":nah(k,dr)&&nah(d,kr)?"Beide Zahlen hast du gefunden, k und d sind aber vertauscht.":ge+" beginnt auf der senkrechten Achse an der falschen Stelle, und die Steigung passt auch noch nicht."};
  }
  function nullst(k,d,x,name){
    var x0=-d/k, y=k*x+d, xs=rand([x0,x,0],.25), yr=rand([0,y,k*xs[0]*.5+d*.5,-y*.6],.2), F=feld(xs[0],xs[1],yr[0],yr[1],{leer:true}); F.gerade(k,d,"geg"); if(!nah(y,0)) F.strecke([x,0],[x,y],"dein"); F.punkt([x,0],"dein",z(x),0,y>0?30:-16);
    return {b:F.svg,s:nah(y,0)?"Hier trifft die Gerade die Achse.":"An "+D("deiner Stelle "+z(x))+" ist "+(name||"f")+"("+z(x)+") = "+z(y)+". An der Nullstelle müsste 0 herauskommen, die Gerade also genau auf der Achse liegen."};
  }
  function parabel(a,c,ar,cr){
    var F=feld(-4,4,min(c,cr,ar>0?cr:cr-5,ar>0?cr:cr-5)-1,max(c,cr,ar>0?cr+5:cr)+1,{H:360}), ao=nah(a,ar), co=nah(c,cr), ge=D("Deine Parabel"); F.kurve(function(x){ return ar*x*x+cr; },"geg"); F.kurve(function(x){ return a*x*x+c; },"dein");
    return {b:F.svg,s:ao&&co?"Beide Parabeln liegen aufeinander.":co?"Der Scheitel sitzt. "+ge+(a*ar<0?" ist aber nach der falschen Seite offen.":a===0?" ist mit a = 0 gar keine Parabel mehr.":" ist aber zu "+(abs(a)>abs(ar)?"schmal":"breit")+"."):ao?"Die Öffnung stimmt. "+ge+" liegt aber zu "+(c>cr?"hoch":"tief")+".":ge+" hat ihren Scheitel an der falschen Stelle, und die Öffnung passt auch noch nicht."};
  }

  /* ---------- Gleichungen ---------- */
  /* Balkenwaage: links und rechts steht, was beim Einsetzen herauskommt */
  function waage(l,r,lt,rt,x,v){
    var W=520,H=270,s=E("svg",{viewBox:"0 0 "+W+" "+H,role:"img"}), gl=nah(l,r,1e-6), w=gl?0:(r>l?1:-1)*min(13,4+4*Math.log(1+abs(l-r))/Math.LN10), a=w*G, bx=150, my=70, wo=function(q){ return [W/2+q*bx*Math.cos(a),my+q*bx*Math.sin(a)]; };
    E("path",{class:"ab-l ab-st",d:"M"+W/2+" "+my+"V246M"+(W/2-54)+" 248H"+(W/2+54)},s); var A=wo(-1), B=wo(1); E("path",{class:"ab-l ab-st",d:"M"+A+"L"+B},s); E("circle",{class:"ab-p ab-st",cx:W/2,cy:my,r:7},s);
    [[A,l,lt],[B,r,rt]].forEach(function(q){ var p=q[0]; E("path",{class:"ab-d ab-st",d:"M"+p[0]+" "+p[1]+"l-52 74h104z"},s); E("path",{class:"ab-l ab-st",d:"M"+(p[0]-66)+" "+(p[1]+74)+"q66 26 132 0"},s); E("text",{class:"ab-t ab-gr ab-dein",x:p[0],y:p[1]+64,"text-anchor":"middle"},s,z(q[1])); E("text",{class:"ab-t ab-geg",x:p[0],y:p[1]+116,"text-anchor":"middle"},s,q[2]); });
    return {b:s,s:gl?"Links und rechts steht "+z(l)+". Die Waage ist im Gleichgewicht.":"Setz "+D((v||"x")+" = "+z(x))+" ein: Links kommt "+z(l)+" heraus, rechts "+z(r)+". Bei einer Lösung ist die Waage im Gleichgewicht."};
  }
  /* Zwei Geraden a·x + b·y = c und der eigene Punkt, ohne Gitter, damit man den Schnittpunkt nicht abliest */
  /* ks: bei der Form y = k · x + d die Paare [k, d] */
  function system(I,II,p,S,ks){
    var q=function(g){ return g[0]*p[0]+g[1]*p[1]; }, a=nah(q(I),I[2]), b=nah(q(II),II[2]), r=max(2.5,min(9,max(abs(p[0]-S[0]),abs(p[1]-S[1]))))*1.25, F=feld(S[0]-r*1.5,S[0]+r*1.5,S[1]-r,S[1]+r,{leer:true,gleich:true,nackt:true}), L=function(g,n){ if(abs(g[1])<1e-9) F.strecke([g[2]/g[0],F.y0],[g[2]/g[0],F.y1],"geg"); else F.gerade(-g[0]/g[1],g[2]/g[1],n?"geg2":"geg"); }; L(I); L(II,1);
    var drin=abs(p[0]-S[0])<r*1.6&&abs(p[1]-S[1])<r*1.1; if(drin) F.punkt(p,"dein","dein Punkt",0,p[1]>S[1]?-16:30); var fe=function(g,n){ return n+" ergibt "+z(q(g))+" statt "+z(g[2]); };
    if(ks&&!(a&&b)){ var y1=ks[0][0]*p[0]+ks[0][1], y2=ks[1][0]*p[0]+ks[1][1], xn=D("x = "+z(p[0]));
      return {b:drin?F.svg:null,s:nah(y1,y2,.02)?"Bei "+xn+" treffen sich die beiden Geraden. Nur die Höhe passt noch nicht: Setz x in eine der beiden Gleichungen ein.":a||b?D("Dein Punkt")+" liegt auf Gerade "+(a?"I, aber nicht auf II":"II, aber nicht auf I")+". Bei "+xn+" liefert "+(a?"II":"I")+" den Wert y = "+z(a?y2:y1)+".":"Setz "+xn+" ein: I liefert y = "+z(y1)+", II liefert y = "+z(y2)+". Im Schnittpunkt müsste beide Male dasselbe herauskommen."}; }
    return {b:drin?F.svg:null,s:a&&b?D("Dein Punkt")+" liegt auf beiden Geraden.":D("Setz "+P2(p)+" ein:")+" "+(a?"Gleichung I stimmt, aber "+fe(II,"II")+". Der Punkt liegt nur auf einer der beiden Geraden.":b?"Gleichung II stimmt, aber "+fe(I,"I")+". Der Punkt liegt nur auf einer der beiden Geraden.":fe(I,"I")+", "+fe(II,"II")+". Der Punkt liegt auf keiner der beiden Geraden.")};
  }

  /* ---------- Dreiecke ---------- */
  var RAD="Dein Taschenrechner rechnet gerade im Bogenmaß. Stell ihn auf Grad um (DEG oder D) und tipp noch einmal.";
  /* rechtwinklige Dreiecke in der Lage der Angabe: Hypotenuse c unten, rechter Winkel C oben */
  function kathete(k,al,c,v){
    var w=al*G, a=c*Math.sin(w), b=c*Math.cos(w), ri=k==="a"?a:b, q=min(v,1.7*ri), R=k==="b"?[Math.cos(w),Math.sin(w)]:[Math.cos(w+Math.PI/2),Math.sin(w+Math.PI/2)], O=k==="b"?[0,0]:[c,0], Z=[O[0]+q*R[0],O[1]+q*R[1]], C=[b*Math.cos(w),b*Math.sin(w)], T=[q/Math.cos(w),0], m=1.12*max(b,k==="b"?q:0), xs=rand([0,c,Z[0],k==="b"?min(T[0],1.8*c):c],.12), ys=rand([0,C[1],Z[1]],.2), F=feld(xs[0],xs[1],ys[0],ys[1],{leer:true,nackt:true,gleich:true});
    F.strecke([0,0],[c,0],"geg"); F.bogen([0,0],46,0,al,"geg",al+"°"); F.text([c/2,0],"c = "+z(c),"geg",0,28);
    if(k==="b"){ F.strecke(Z,[Z[0]+(T[0]-Z[0])*1.12,Z[1]-Z[1]*1.12],"hilf"); F.strecke(O,Z,"dein"); F.text([Z[0]/2,Z[1]/2],"b = "+z(v),"dein",-12,-8,"end"); } else { F.strecke([0,0],[m*Math.cos(w),m*Math.sin(w)],"hilf"); F.strecke(O,Z,"dein"); F.text([(O[0]+Z[0])/2,Z[1]/2],"a = "+z(v),"dein",12,-8,"start"); }
    F.punkt([0,0],"geg","A",-6,30); F.punkt([c,0],"geg","B",8,30);
    return {b:F.svg,s:nah(v,ri,.02)?"Das Dreieck schließt sich.":nah(abs(v),abs(k==="a"?c*Math.sin(al):c*Math.cos(al)),.02)?RAD:v>=c?D("Deine Kathete")+" wäre länger als die Hypotenuse mit "+z(c)+" cm. Das geht in keinem rechtwinkligen Dreieck.":nah(v,k==="a"?b:a,.02)?"Das ist die Länge der anderen Kathete. Schau, welche Seite an α anliegt und welche gegenüber.":"Mit "+D(k+" = "+z(v)+" cm")+" schließt sich das Dreieck nicht: "+(k==="b"?"Geht man am Ende im rechten Winkel weiter, kommt man "+(v<b?"vor":"hinter")+" B an.":"Die Seite "+(v<a?"erreicht den anderen Schenkel nicht.":"geht über den anderen Schenkel hinaus."))};
  }
  function winkel(a,b,v){
    var ri=Math.atan(a/b)/G, c=Math.hypot(a,b), C=[b*Math.cos(ri*G),b*Math.sin(ri*G)], F=feld(-c*.1,c*1.12,-C[1]*.26,C[1]*1.34,{leer:true,nackt:true,gleich:true}); F.strecke([0,0],[c,0],"hilf"); F.strecke([c,0],C,"geg"); F.strecke([0,0],C,"geg"); if(v>0&&v<180) F.strecke([0,0],[3*c*Math.cos(v*G),3*c*Math.sin(v*G)],"dein");
    F.text([C[0]*.76,C[1]*.76],"b = "+z(b),"geg",v>ri?16:-12,v>ri?20:-4,v>ri?"start":"end"); F.text([(c+C[0])/2,C[1]/2],"a = "+z(a),"geg",12,-8,"start"); F.punkt(C,"geg","C",0,-16); F.punkt([0,0],"geg","A",-6,30); F.punkt([c,0],"geg","B",8,30); if(v>8&&v<180) F.bogen([0,0],62,0,v,"dein",z(v,1)+"°");
    return {b:F.svg,s:nah(v,ri,.06)?"Der Strahl geht genau durch C.":nah(v,ri*G,.02)?RAD:nah(v,90-ri,.2)?"Das ist der Winkel bei B. Du hast b durch a dividiert.":v>=90?"Neben dem rechten Winkel bleiben für α weniger als 90°.":D("Dein Strahl")+" mit "+z(v,1)+"° läuft "+ueb(v,ri)+" der Ecke C vorbei."};
  }
  function hoehe(d,al,aug,v){
    var h=d*Math.tan(al*G)+aug, m=min(max(h,v),h*1.7), F=feld(-d*.14,d*1.22,-m*.22,m*1.14,{leer:true,nackt:true,gleich:true}); F.strecke([-d*.1,0],[d*1.16,0],"st"); F.strecke([0,aug],[d,aug],"hilf"); F.strecke([0,aug],[d,h],"geg"); F.bogen([0,aug],58,0,al,"geg",al+"°"); F.strecke([d,0],[d,min(v,m*1.12)],"dein",9); F.strecke([0,0],[0,aug],"st",5); F.text([d,min(v,m)/2],z(v)+" m","dein",14,6,"start"); F.text([d/2,0],z(d)+" m","geg",0,24);
    return {b:F.svg,s:nah(v,h,.03)?"Der Blick trifft genau die Spitze.":nah(v,h-aug,.03)?"So hoch ist die Spitze über den Augen. Vom Boden aus fehlen noch "+z(aug)+" m.":nah(v,d*Math.tan(al)+aug,.05)||nah(v,d*Math.tan(al),.05)?RAD:nah(v,d*Math.sin(al*G)+aug,.05)||nah(v,d*Math.cos(al*G)+aug,.05)?"Die "+z(d)+" m sind die Ankathete, gesucht ist die Gegenkathete. Welche Winkelfunktion verbindet die beiden?":"Mit "+D("deinen "+z(v)+" m")+" geht der Blick unter "+al+"° "+(v<h?"über die Spitze hinweg":"mitten ins Objekt, die Spitze wäre noch höher")+"."};
  }
  function tiefe(h,de,v){
    var ri=h/Math.tan(de*G), m=min(max(v,ri),ri*1.8), F=feld(-m*.1,m*1.14,-h*.22,h*1.3,{leer:true,nackt:true,gleich:true}); F.strecke([-m*.08,0],[m*1.1,0],"st"); F.strecke([0,0],[0,h],"st",9); F.strecke([0,h],[ri,0],"geg"); F.strecke([0,h],[m*.35,h],"hilf"); F.bogen([0,h],70,0,-de,"geg",de+"°"); F.text([0,h/2],z(h)+" m","geg",14,6,"start"); if(v<=m*1.05) F.punkt([v,0],"dein","dein Boot",0,30);
    return {b:F.svg,s:nah(v,ri,1.1)?"Der Blick trifft genau das Boot.":nah(v,h*Math.tan(de*G),1)?"Du hast mit dem Tangens multipliziert. Die "+z(h)+" m sind aber die Gegenkathete, gesucht ist die Ankathete.":nah(v,abs(h/Math.tan(de)),1)?RAD:D("Dein Boot")+" liegt bei "+z(v,0)+" m "+(v<ri?"zu nah am Turm: Der Blick geht darüber hinweg.":"zu weit draußen: Der Blick trifft das Wasser schon davor.")};
  }
  /* n: andere Namen, wenn die gegebene Seite nicht a und die gesuchte nicht b heißt */
  function sinus(a,al,be,v,n){
    n=n||{a:"a",b:"b",be:"β"}; var ga=180-al-be, c=a*Math.sin(ga*G)/Math.sin(al*G), b=a*Math.sin(be*G)/Math.sin(al*G), C=[b*Math.cos(al*G),b*Math.sin(al*G)], q=min(v,b*1.6), V=[q*Math.cos(al*G),q*Math.sin(al*G)], F=(function(){ var x=rand([0,c,C[0],V[0]],.14), y=rand([0,C[1],V[1]],.18); return feld(x[0],x[1],y[0],y[1],{leer:true,nackt:true,gleich:true}); })();
    F.strecke([0,0],[c,0],"hilf"); F.strecke([c,0],C,"geg"); F.strecke([0,0],V,"dein"); F.bogen([0,0],44,0,al,"geg",al+"°"); F.bogen([c,0],44,180-be,180,"geg",be+"°"); F.text([(c+C[0])/2,C[1]/2],n.a+" = "+z(a),"geg",14,-6,"start"); F.punkt(C,"geg"); F.text([V[0]/2,V[1]/2],n.b+" = "+z(v),"dein",-14,-6,"end");
    return {b:F.svg,s:nah(v,b,.02)?"Das Dreieck schließt sich.":nah(v,a*Math.sin(al*G)/Math.sin(be*G),.02)?"Die beiden Sinuswerte sind vertauscht. "+n.be+" ist der "+(be<al?"kleinere Winkel, also muss "+n.b+" die kürzere":"größere Winkel, also muss "+n.b+" die längere")+" Seite sein.":nah(abs(v),abs(a*Math.sin(be)/Math.sin(al)),.02)?RAD:nah(v,a*be/al,.02)?"Die Seiten verhalten sich wie die Sinuswerte der Winkel. Die Winkel selbst darfst du nicht ins Verhältnis setzen.":D("Deine Seite "+n.b)+" ist zu "+(v<b?"kurz, sie erreicht die dritte Ecke nicht.":"lang, sie geht über die dritte Ecke hinaus.")};
  }
  /* o: andere Namen, Einheit und Sätze, sonst gehen Anna und Ben von einer Hütte aus */
  function cosinus(a,b,g,v,o){
    o=o||{n:["","Anna","Ben"],w:D("Deine Strecke")+" von Anna in Richtung Ben",fern:"So weit können sie nicht auseinander sein: Zusammen sind beide nur "+z(a+b)+" km gegangen.",nah:"So nah können sie nicht beisammen sein: Der eine Weg ist "+z(abs(a-b))+" km länger als der andere."};
    var B=[b*Math.cos(g*G),b*Math.sin(g*G)], c=Math.hypot(a-B[0],B[1]), q=min(v,c*1.7), u=[(B[0]-a)/c,B[1]/c], V=[a+u[0]*q,u[1]*q], x=rand([0,a,B[0],V[0]],.16), y=rand([0,B[1],V[1]],.22), F=feld(x[0],x[1],y[0],y[1],{leer:true,nackt:true,gleich:true}); F.strecke([0,0],[a,0],"geg"); F.strecke([0,0],B,"geg"); F.bogen([0,0],g>100?28:42,0,g,"geg",g+"°"); F.strecke([a,0],V,"dein"); F.punkt([a,0],"geg",o.n[1],0,28); F.punkt(B,"geg",o.n[2],15,-4,"start"); if(o.n[0]) F.punkt([0,0],"geg",o.n[0],-6,28);
    return {b:F.svg,s:nah(v,c,.02)?"Der Abstand passt.":nah(v,Math.hypot(a,b),.02)?"Das ist die Rechnung nach Pythagoras. Sie gilt nur bei 90°, hier sind es "+g+"°.":nah(v,Math.sqrt(max(0,a*a+b*b-2*a*b*Math.cos(g))),.02)?RAD:nah(v,Math.sqrt(a*a+b*b+2*a*b*Math.cos(g*G)),.02)?"Im Cosinussatz wird 2ab · cos γ abgezogen. Du hast addiert."+(g>90?" Der Cosinus ist hier schon selbst negativ.":""):v>a+b?o.fern:v<abs(a-b)?o.nah:o.w+" ist zu "+(v<c?"kurz.":"lang.")};
  }
  /* sin α = s oder cos α = s: Der Zeiger muss auf der goldenen Linie enden */
  function kreis(f,s,V,R){
    var F=feld(-1.75,1.75,-1.25,1.25,{leer:true,gleich:true,H:330}), fn=f==="sin"?Math.sin:Math.cos, i; E("circle",{class:"ab-l ab-hilf ab-v",cx:F.X(0),cy:F.Y(0),r:F.X(1)-F.X(0)},F.svg); if(f==="sin") F.strecke([-1.45,s],[1.45,s],"ziel"); else F.strecke([s,-1.2],[s,1.2],"ziel"); if(f==="sin") F.text([1.08,s],f+" α = "+z(s),"ziel",0,s>0?21:-9,"start"); else F.text([1.02,-1.14],f+" α = "+z(s),"ziel",0,0,"start");
    var X=[], ok=V.map(function(v){ var w=((v%360)+360)%360, o=R.some(function(r){ return nah(w,r,.12); }), P=[Math.cos(v*G),Math.sin(v*G)]; F.pfeil([0,0],P,"dein"); F.text([P[0]*1.17,P[1]*1.17],z(v,1)+"°","dein",0,6); if(!o) X.push(v); return o; });
    var neg=V.some(function(v,i){ return ok[i]&&(v<0||v>=360); });
    return {b:F.svg,s:X.some(function(v){ return nah(v,(f==="sin"?Math.asin(s):Math.acos(s)),.02); })?RAD:X.length?X.map(function(v){ return D(f+(v<0?" (":" ")+z(v,1)+(v<0?"°)":"°"))+" ist "+z(fn(v*G))+", gesucht ist "+z(s)+"."; }).join(" ")+" Der Zeiger muss auf der goldenen Linie enden.":neg?"Der Zeiger steht richtig. Gefragt ist aber ein Winkel zwischen 0° und 360°, also zähl 360° dazu.":V.length<2?"Dieser Zeiger steht richtig. Die goldene Linie trifft den Kreis aber zweimal.":nah(V[0],V[1],.1)?"Beide Zeiger liegen aufeinander. Die goldene Linie trifft den Kreis aber zweimal.":"Beide Zeiger enden auf der goldenen Linie."};
  }
  function tasten(V,A){ var fs=["sin","cos","tan"]; var r=A.filter(function(a,i){ return nah(V[i],Math[fs[i]](a),.0016); }); return r.length?{b:null,s:RAD}:null; }

  /* ---------- Vektoren ---------- */
  function vfeld(P,o){ var x=rand(P.map(function(p){ return p[0]; }),.16), y=rand(P.map(function(p){ return p[1]; }),.2); return feld(x[0]-.6,x[1]+.6,y[0]-.6,y[1]+.6,Object.assign({gleich:true,H:330},o||{})); }
  var kl=function(v,l){ var h=Math.hypot(v[0],v[1]); return h>l?[v[0]*l/h,v[1]*l/h]:v; };
  function vAB(A,B,V,na,nb){
    na=na||"A"; nb=nb||"B"; var d=[B[0]-A[0],B[1]-A[1]], W=kl(V,2.6*Math.hypot(d[0],d[1])+4), Z=[A[0]+W[0],A[1]+W[1]], F=vfeld([A,B,Z,[0,0]]); F.punkt(A,"geg",na); F.punkt(B,"geg",nb); F.pfeil(A,Z,"dein");
    return {b:F.svg,s:nah(V[0],d[0])&&nah(V[1],d[1])?D("Dein Pfeil")+" führt genau von "+na+" nach "+nb+".":nah(V[0],-d[0])&&nah(V[1],-d[1])?D("Dein Pfeil")+" zeigt genau in die Gegenrichtung. Er führt von "+nb+" nach "+na+".":nah(V[0],A[0]+B[0])&&nah(V[1],A[1]+B[1])?"Du hast die Koordinaten addiert. "+D("Dein Pfeil")+" beginnt in "+na+", endet aber nicht in "+nb+".":D("Dein Pfeil")+" beginnt in "+na+" und endet bei "+P2([A[0]+V[0],A[1]+V[1]])+". Dort liegt "+nb+" nicht."};
  }
  function vMitte(A,B,V){
    var d=[B[0]-A[0],B[1]-A[1]], l=Math.hypot(d[0],d[1]), q=[V[0]-A[0],V[1]-A[1]], auf=abs(d[0]*q[1]-d[1]*q[0])/l<.02&&d[0]*q[0]+d[1]*q[1]>=0&&Math.hypot(q[0],q[1])<=l, da=Math.hypot(q[0],q[1]), db=Math.hypot(V[0]-B[0],V[1]-B[1]), F=vfeld([A,B,V,[0,0]]); F.strecke(A,B,"geg"); F.punkt(A,"geg","A"); F.punkt(B,"geg","B"); F.punkt(V,"dein","dein Punkt",0,abs(d[0])>1e-9&&V[1]>A[1]+d[1]/d[0]*(V[0]-A[0])?-16:30);
    return {b:F.svg,s:nah(V[0],(A[0]+B[0])/2)&&nah(V[1],(A[1]+B[1])/2)?D("Dein Punkt")+" ist von A und B gleich weit entfernt.":nah(V[0],d[0]/2)&&nah(V[1],d[1]/2)?"Das ist der halbe Weg von A nach B, vom Ursprung aus gezeichnet. Er muss noch in A beginnen.":nah(V[0],A[0]+B[0])&&nah(V[1],A[1]+B[1])?"Du hast addiert. Für den Mittelwert fehlt noch das Halbieren.":D("Dein Punkt")+(auf?" liegt auf der Strecke, aber näher bei "+(da<db?"A":"B")+".":" liegt gar nicht auf der Strecke AB.")};
  }
  var win=function(a,b){ return Math.acos(max(-1,min(1,(a[0]*b[0]+a[1]*b[1])/Math.hypot(a[0],a[1])/Math.hypot(b[0],b[1]))))/G; };
  function vNormal(a,b,an,bn){
    var l=Math.hypot(b[0],b[1]), F=vfeld([[0,0],a,b]); F.pfeil([0,0],a,"geg",an||"a"); if(l) F.pfeil([0,0],b,"dein",bn||null); var w=l?win(a,b):0, n=nah(w,90,.05), w1=Math.atan2(a[1],a[0])/G, w2=Math.atan2(b[1],b[0])/G; while(w2-w1>180) w2-=360; while(w2-w1<-180) w2+=360; if(l) F.bogen([0,0],38,w1,w2,"dein");
    return {b:F.svg,s:n?"Die beiden Pfeile stehen im rechten Winkel.":l?D("Dein Vektor")+" schließt mit dem blauen "+z(w,0)+"° ein. Normal wären 90°.":"Der Nullvektor hat keine Richtung."};
  }
  function vWinkel(a,b,v){
    var ri=win(a,b), w1=Math.atan2(a[1],a[0])/G, w2=Math.atan2(b[1],b[0])/G; while(w2-w1>180) w2-=360; while(w2-w1<-180) w2+=360; var si=w2>w1?1:-1, L=max(Math.hypot(a[0],a[1]),Math.hypot(b[0],b[1])), e=(w1+si*v)*G, Z=[L*Math.cos(e),L*Math.sin(e)], F=vfeld([[0,0],a,b,Z],{leer:true}); F.pfeil([0,0],a,"geg","a"); F.pfeil([0,0],b,"geg","b"); if(v>0&&v<=360){ F.strecke([0,0],Z,"dein"); F.bogen([0,0],46,w1,w1+si*v,"dein"); }
    return {b:F.svg,s:nah(v,ri,.15)?"Der Winkel passt.":nah(v,ri*G,.02)?RAD:nah(v,180-ri,.15)?"Das ist der Nebenwinkel, 180° minus φ. Schau dir das Vorzeichen des Skalarprodukts noch einmal an.":D("Dein Winkel")+" ist zu "+(v<ri?"klein":"groß")+": Von a aus endet er "+(v<ri?"vor":"hinter")+" b."};
  }
  function vLaenge(a,L,V,name,w){ w=D(w||"Dein Vektor");
    var l=Math.hypot(V[0],V[1]), g=l&&abs(a[0]*V[1]-a[1]*V[0])/l/Math.hypot(a[0],a[1])<.01, vor=a[0]*V[0]+a[1]*V[1]>0, W=kl(V,3*max(L,Math.hypot(a[0],a[1]))), F=vfeld([[0,0],a,W]); F.pfeil([0,0],W,"dein"); F.pfeil([0,0],a,"geg",name||"a");
    return {b:F.svg,s:g&&vor&&nah(l,L,.02)?"Richtung und Länge passen.":g&&vor?"Die Richtung stimmt. "+w+" hat aber die Länge "+z(l)+", verlangt ist die Länge "+z(L)+".":g?w+" zeigt genau in die Gegenrichtung.":w+" zeigt in eine andere Richtung als "+(name||"a")+". Beide Komponenten müssen mit derselben Zahl multipliziert werden."};
  }
  /* zwei Geraden in Parameterform und der eigene Punkt */
  function vSchnitt(P,a,Q,b,V,S){
    var ab=function(P,a){ return abs(a[0]*(V[1]-P[1])-a[1]*(V[0]-P[0]))/Math.hypot(a[0],a[1]); }, g=ab(P,a)<.02, k=ab(Q,b)<.02, r=max(3,min(9,max(abs(V[0]-S[0]),abs(V[1]-S[1]))))*1.2, F=feld(S[0]-r*1.5,S[0]+r*1.5,S[1]-r,S[1]+r,{leer:true,nackt:true,gleich:true}), li=function(P,a,c){ var m=60/Math.hypot(a[0],a[1]); F.strecke([P[0]-a[0]*m,P[1]-a[1]*m],[P[0]+a[0]*m,P[1]+a[1]*m],c); }; li(S,a,"geg"); li(S,b,"geg2"); var n=function(a,t,c){ var m=r*.82/Math.hypot(a[0],a[1]); var h=Math.hypot(a[0],a[1]); F.text([S[0]+a[0]*m,S[1]+a[1]*m],t,c,20*a[1]/h,20*a[0]/h+6); }; n(a,"g","geg"); n(b,"h","geg2");
    var drin=abs(V[0]-S[0])<r*1.5&&abs(V[1]-S[1])<r; if(drin) F.punkt(V,"dein","dein Punkt",0,30);
    return {b:drin?F.svg:null,s:g&&k?D("Dein Punkt")+" liegt auf beiden Geraden.":g||k?D("Dein Punkt")+" liegt auf "+(g?"g, aber nicht auf h":"h, aber nicht auf g")+".":D("Dein Punkt")+" liegt auf keiner der beiden Geraden."};
  }
  function vNormalLang(A,B,L,V){
    var d=[B[0]-A[0],B[1]-A[1]], l=Math.hypot(V[0],V[1]), W=kl(V,2*Math.hypot(d[0],d[1])), F=vfeld([A,B,[A[0]+W[0],A[1]+W[1]]]), n=l&&nah(win(d,V),90,.3), T=[]; F.punkt(A,"geg","A",-14,-10); F.punkt(B,"geg","B"); F.pfeil(A,B,"geg"); F.pfeil(A,[A[0]+W[0],A[1]+W[1]],"dein"); if(!n) T.push("steht nicht normal auf AB (der Winkel ist "+z(l?win(d,V):0,0)+"°)"); if(!nah(l,L,.02)) T.push("ist "+z(l)+" lang statt "+z(L)); if(V[0]<=0) T.push("hat keine positive erste Komponente");
    return {b:F.svg,s:T.length?D("Dein Vektor")+" "+T.join(" und ")+".":"Alle drei Bedingungen sind erfüllt."};
  }

  /* ---------- Prozent: vorwärts nachrechnen ---------- */
  function balken(R,u){ var W=520, h=44, H=R.length*(h+22)+10, s=E("svg",{viewBox:"0 0 "+W+" "+H,role:"img"}), m=max.apply(0,R.map(function(r){ return r[0]; })); R.forEach(function(r,i){ var y=12+i*(h+22), w=max(4,r[0]/m*330); E("rect",{class:"ab-f ab-"+r[2],x:0,y:y,width:w,height:h,rx:5},s); E("text",{class:"ab-t ab-ink",x:w+12,y:y+h/2-3},s,r[1]); E("text",{class:"ab-t ab-"+r[2],x:w+12,y:y+h/2+18},s,u?z(r[0],1)+" "+u:geld(r[0])+" €"); }); return s; }
  function grundwert(v,p,up,neu,wort){
    var n=v*(up?1+p/100:1-p/100), f=nah(v,neu*(up?1-p/100:1+p/100),.011);
    return {b:v>0&&v<neu*6?balken([[v,"dein "+(wort||"alter Preis"),"dein"],[n,(up?"plus ":"minus ")+p+" %","dein"],[neu,"laut Angabe","geg"]]):null,s:nah(n,neu,.011)?"Die Probe geht auf.":"Rechne nach: "+D(geld(v)+" €")+" um "+p+" % "+(up?"erhöht":"gesenkt")+" sind "+geld(n)+" €. Laut Angabe müssten es "+geld(neu)+" € sein."+(f?" Die "+p+" % gehören zum alten Betrag, du hast sie vom neuen genommen.":"")};
  }
  /* Lösungsmengen: Was fehlt, was ist zu viel? f(x) ist die linke Seite, wenn rechts 0 steht */
  function menge(V,R,f){
    var L=V.filter(function(v){ return !R.some(function(r){ return nah(v,r); }); }), fe=R.filter(function(r){ return !V.some(function(v){ return nah(v,r); }); });
    if(L.length) return {b:null,s:L.slice(0,2).map(function(v){ return "Setz "+D("x = "+z(v))+" ein: Links und rechts unterscheiden sich um "+z(abs(f(v)))+"."; }).join(" ")+(R.length?"":" Kann ein Quadrat negativ sein?")};
    if(!fe.length) return {b:null,s:"Alle Lösungen sind dabei."};
    return {b:null,s:!V.length?(R.some(function(r){ return nah(r,0); })?"Setz einmal 0 ein. Die Lösungsmenge ist nicht leer.":"Die Lösungsmenge ist nicht leer. Form zuerst so um, dass x² allein steht."):fe.some(function(r){ return nah(r,0); })?"Diese Lösung stimmt, eine ist aber verloren gegangen. Hast du durch x dividiert?":R.some(function(r){ return nah(r,0); })?"Diese Lösung stimmt, es gibt aber noch eine zweite. Heb x heraus: Wann wird die Klammer 0?":"Diese Lösung stimmt, es gibt aber noch eine zweite. Welche andere Zahl hat dasselbe Quadrat?"};
  }
  /* Eine Antwort knapp neben der richtigen darf nicht als „passt genau“ beschrieben werden: Kommt für die richtigen Werte derselbe Satz heraus, war es Rundung. Ein allgemeiner Hinweis, der nichts über die Antwort aussagt, trägt h:1. */
  function ehrlich(sp,V,roh,ok){
    var r=sp.bild(V,roh), g=null; if(ok||!r||!r.s||r.h) return r; try{ g=sp.bild(sp.fields.map(function(f){ return typeof f.r==="number"?f.r:NaN; }),sp.fields.map(function(f){ return String(f.r); })); }catch(e){}
    return g&&g.s===r.s?{b:null,s:"Das ist sehr nah dran, im Bild sieht man keinen Unterschied. Rechne mit den genauen Zwischenwerten und runde erst am Schluss."}:r;
  }
  /* Formelquelltext wie 3x - 1 als lesbarer Text */
  function klar(s){ return String(s).replace(/<[^>]+>/g,"").replace(/\s*\*\s*/g," · ").replace(/-/g,"−").replace(/\^2/g,"²").replace(/(^|[^\d,])1(?=[a-z])/g,"$1"); }
  function el(r){ if(!r||!(r.b||r.s)) return null; var f=document.createElement("figure"), c=document.createElement("figcaption"); f.className="abild"+(r.b?"":" nur"); if(r.b){ var h=r.b.__h, d=document.createElement("div"); d.className="abb";
    if(h){ var H=+r.b.getAttribute("viewBox").split(" ")[3], o=max(0,h[0]-12), u=min(H,h[1]+12); if(u-o>90&&u-o<H-20) r.b.setAttribute("viewBox","0 "+o.toFixed(0)+" 520 "+(u-o).toFixed(0)); }
    d.appendChild(r.b); f.appendChild(d); } c.innerHTML=r.s.replace(/(\d) (cm|m|km|€|%|°)(?![\wäöü])/g,"$1\u00a0$2").replace(/([a-zα-ω]) = (?=[−\d])/g,"$1\u00a0=\u00a0").replace(/…\./g,"…"); f.appendChild(c); return f; }
  /* Nach dem Auswerten Rückmeldung und Bild ins Fenster holen, nur so weit wie nötig */
  function sicht(fb,bild){ setTimeout(function(){ var e=bild&&bild.firstChild||fb, r; if(!e||e.hidden) return; r=e.getBoundingClientRect(); if(e!==fb&&!fb.hidden&&fb.getBoundingClientRect().bottom>r.bottom){ e=fb; r=e.getBoundingClientRect(); } if(!r.height||r.bottom<=innerHeight-8) return; try{ e.scrollIntoView({block:r.height>innerHeight-140?"start":"nearest",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"}); }catch(x){} },60); }
  /* Stehen Angabe und Antwort nebeneinander (Tippgeräte mit eigener Tastatur), gehört das Bild unter die Angabe: So bleibt das Eingabefeld im Fenster */
  function platz(b,l,r){ var L=l.getBoundingClientRect(), R=r.getBoundingClientRect(), z=R.left>=L.right-4&&L.width>=300?l:r; if(b.parentNode!==z) z.appendChild(b); }
  return {platz:platz,sicht:sicht,ehrlich:ehrlich,E:E,schritt:schritt,geld:geld,streifen:balken,vfeld:vfeld,kurz:kl,el:el,klar:klar,nah:nah,z:z,D:D,feld:feld,rand:rand,gerade:gerade,abgelesen:abgelesen,nullst:nullst,parabel:parabel,waage:waage,system:system,kathete:kathete,winkel:winkel,hoehe:hoehe,tiefe:tiefe,sinus:sinus,cosinus:cosinus,kreis:kreis,tasten:tasten,vAB:vAB,vMitte:vMitte,vNormal:vNormal,vWinkel:vWinkel,vLaenge:vLaenge,vSchnitt:vSchnitt,vNormalLang:vNormalLang,grundwert:grundwert,menge:menge,RAD:RAD};
})();
