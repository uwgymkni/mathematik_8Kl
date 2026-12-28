/* Probeschularbeit: „Genau das üben“ (28.12.2026). Je Stoffgebiet der Aufgaben das passende Üben, dazu die Frage im Check der Stationen,
   die am nächsten Tag unter „Von früher“ wiederkommt. Eingesetzt über ERS in build.py. */
var PUEB={"Unbestimmtes Integral":["huette/k2T","Stammfunktionen","5:0"],"Zusammenhang F, f, f′":["huette/k2T","Stammfunktionen","4:2"],"Bestimmte Stammfunktion":["huette/k2T","Stammfunktionen","4:4"],
  "Bestimmtes Integral und Fläche":["huette/k3T","Bestimmtes Integral","5:2"],"Integral und Fläche":["huette/k4T","Integral und Fläche","3:4"],"Unter- und Obersumme":["huette/k1T","Unter- und Obersumme","1:2"],
  "Weg, Geschwindigkeit, Beschleunigung":["huette/k5T","Integral im Kontext","2:0"],"Beschleunigung, Geschwindigkeit, Höhe":["huette/k5T","Integral im Kontext","4:3"],
  "NEW-Regel":["lernzettel/t5","f, f′ und f″ lesen"],"Grad und Ableitung":["lernzettel/t5","f, f′ und f″ lesen"],"Funktionen erkennen":["lernzettel/t1","Funktionen lesen"],
  "Lineare Funktion":["t2/a21","Lineares Modell"],"Quadratische Funktion":["lernzettel/t2","Funktionstypen und ihre Parameter"],"Exponentialfunktion":["t2/a24","Exponentialmodell"],"Polynomfunktionen":["lernzettel/t6","Polynomfunktionen aus Bedingungen"],
  "Änderungsmaße":["lernzettel/t3","Änderungsmaße"],"Differentialquotient":["lernzettel/t4","Von der Sekante zur Tangente"],
  "Polynomfunktion aufstellen, Fläche":["t2/a15","Funktionsgleichung rekonstruieren"],"Exponentialfunktion, Halbwertszeit, Änderungsrate":["t2/a26","Exponentielle Abnahme"],"Quadratische Funktion, Änderungsmaße, Integral":["t2/a18","Ableitung und Aussage"]};
/* was falsch war: Teil 1 nicht gelöst, Teil 2 eine Rechnung nicht richtig */
function pFalsch(EX,c){ var L=[]; EX.t1.forEach(function(t,i){ if(!score1(t,c.ans[keyT1(i)]).ok) L.push([PUEB[t.sub],String(i+1)]); });
  EX.t2.forEach(function(T2t,ti){ if(T2t.parts.some(function(P){ return P.fields&&!scorePart(P,c.ans[keyP(ti,P)]).fOk; })) L.push([PUEB[T2t.sub],ti?"B":"A"]); }); return L.filter(function(x){ return x[0]; }); }
function pMerken(EX,c){ try{ var k="om8g-falsch", F=JSON.parse(localStorage.getItem(k)||"{}"), d=new Date(), h=d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate(); pFalsch(EX,c).forEach(function(x){ if(x[0][2]) F[x[0][2]]=h; }); localStorage.setItem(k,JSON.stringify(F)); }catch(e){} }
function pUeben(EX,c){ var L=pFalsch(EX,c), Z={}, O=[]; if(!L.length) return null; L.forEach(function(x){ var z=x[0][0]; if(!Z[z]){ Z[z]={n:x[0][1],a:[]}; O.push(z); } Z[z].a.push(x[1]); });
  return h("section",{class:"px-panel px-ueb",id:"px-ueb"},h("h2",{},"Genau das üben"),O.map(function(z){ return h("button",{type:"button",onclick:function(){ if(window.OM8GO) window.OM8GO(z); else location.hash="#"+z.split("/")[1]; }},h("b",{},Z[z].n),h("span",{},"wegen Aufgabe "+Z[z].a.join(", ")),h("i",{},"→")); }),
    h("p",{class:"px-shint"},"Fragen zum Integral aus dieser Liste stellen dir die Stationen morgen noch einmal, unter „Von früher“.")); }
