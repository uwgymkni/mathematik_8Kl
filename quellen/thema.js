/* Klettergarten, gemischt: „Worum geht es?“ (28.12.2026). Lässt die Angabe offen, was zu tun ist, stehen drei Vorschläge gleich nach dem Text.
   Freiwillig: Man darf sofort rechnen, dann steht das Thema nach der Antwort da. Zählt nicht und ist kein Tipp.
   THEMA: je Bereich q Frage, t Themen { Schlüssel: [Text, Satz nach einem falschen Tipp, wenn dieses Thema das richtige ist] }, a Aufgabenart -> richtiges Thema und zwei andere.
   Aufgabenarten, die hier fehlen, sagen selbst, worum es geht. Dort steht einfach der Titel. */
var THEMA=[
  {q:"Worum geht es?",t:{
     zwei:["Integral mit bekannten Grenzen","Schau auf die Grenzen: Sind beide schon gegeben?"],
     grenze:["Eine Grenze ist gesucht","Was herauskommen soll, ist schon festgelegt. Was fehlt noch?"],
     graph:["Fläche am Graphen abzählen","Es gibt keinen Funktionsterm, nur eine Abbildung."],
     werte:["Zwei Werte von F genügen","Eine Stammfunktion ist schon gegeben, als Tabelle."],
     nullst:["Zuerst die Nullstellen suchen","Von wo bis wo reicht die Fläche? Das steht nicht dabei."],
     schnitt:["Zuerst die Schnittstellen suchen","Hier gibt es zwei Graphen, und die Grenzen stehen nicht dabei."],
     ende:["Zuerst fehlt die obere Grenze","Von wo bis wo? Das Ende steht nicht als Zahl da."]},
   a:{"bi.kontext":["zwei","grenze","werte"],"bi.grenze":["grenze","zwei","werte"],"bi.graph":["graph","zwei","grenze"],"bi.tabelle":["werte","zwei","grenze"],
      "fl.wert":["zwei","nullst","schnitt"],"fl.null":["nullst","zwei","schnitt"],"fl.geo":["graph","zwei","nullst"],"fl.zwei":["schnitt","zwei","nullst"],"fl.halb":["grenze","zwei","nullst"],
      "kx.zufluss":["graph","zwei","ende"],"kx.wachstum":["graph","zwei","ende"],"kx.brems":["ende","zwei","graph"],"kx.feder":["zwei","ende","graph"],"kx.becken":["zwei","ende","graph"]}},
  {q:"Worum geht es?",t:{
     laplace:["Günstige durch mögliche Fälle","Hier wird nur ein einziges Mal gezogen oder geworfen, und alle Fälle sind gleich wahrscheinlich."],
     gegen:["Gegenereignis: 1 minus „nie“","Achte auf das Wort „mindestens“ bei mehreren Versuchen."],
     baum:["Baumdiagramm mit Pfadregeln","Es wird zweimal hintereinander gezogen, und es gibt mehrere Farben."],
     tafel:["Zwei Merkmale, vier Felder","Schau auf die Tabelle: Jede Person hat zwei Eigenschaften."],
     unabh:["Zwei Ereignisse kombinieren","Zwei Dinge treten getrennt voneinander ein, jedes mit seiner eigenen Wahrscheinlichkeit."],
     erw:["Erwartungswert","Überleg, was auf lange Sicht im Schnitt herauskommt."],
     streu:["Varianz und Standardabweichung"],
     summe1:["Summe aller Wahrscheinlichkeiten ist 1"],
     auswahl:["Nur Möglichkeiten zählen","Gefragt ist eine Anzahl, keine Wahrscheinlichkeit."],
     genau:["Genau eine Trefferzahl","Achte auf das Wort „genau“."],
     pfad:["Ein einziger Weg im Baum"],
     saeulen:["Mehrere Trefferzahlen addieren","Welche Trefferzahlen passen alle dazu? Es ist mehr als eine."],
     versuche:["Anzahl der Versuche gesucht","Die Wahrscheinlichkeit am Ende ist schon vorgegeben."]},
   a:{"w.laplace":["laplace","gegen","baum"],"w.gegen":["gegen","laplace","baum"],"w.baum":["baum","laplace","gegen"],"w.halb":["unabh","laplace","tafel"],"w.vier":["tafel","laplace","baum"],
      "z.halb":["erw","streu","summe1"],
      "b.koeff":["auswahl","genau","pfad"],"b.pk":["genau","auswahl","pfad"],"b.halb":["genau","auswahl","pfad"],
      "a.hoechst":["saeulen","gegen","genau"],"a.mind1":["gegen","saeulen","genau"],"a.n":["versuche","gegen","saeulen"],"a.halb":["saeulen","genau","versuche"]}},
  {q:"Was ist gesucht?",t:{
     flaeche:["eine Fläche (Wahrscheinlichkeit)","Die Grenzen stehen schon da, gefragt ist ein Anteil."],
     grenze:["eine Grenze auf der x-Achse","Der Anteil in Prozent steht schon da. Heraus kommt eine Größe mit Einheit."],
     mu:["der Erwartungswert μ"],
     sigma:["die Standardabweichung σ"]},
   a:{"r.quant":["grenze","flaeche","mu"],"r.halb":["grenze","flaeche","sigma"],"r.sym":["grenze","flaeche","sigma"],"r.zw":["flaeche","grenze","mu"]}}
];
function themaFrage(kind,name){
  var T=null; THEMA.forEach(function(x){ if(x.a[kind]) T=x; }); if(!T) return null;
  var L=T.a[kind], w=h("p",{class:"th-w","aria-live":"polite"}), g=h("div",{class:"th-g",role:"group","aria-label":T.q}), e=h("div",{class:"thema"},h("p",{class:"th-q"},T.q),g,w), offen=false;
  shuffle(L).forEach(function(k){ var b=h("button",{type:"button",class:"th-k",html:T.t[k][0],onclick:function(){
    if(k===L[0]){ [].forEach.call(g.querySelectorAll("button"),function(x){ if(x!==b) x.remove(); }); b.classList.add("ja"); b.disabled=true; w.textContent=""; }
    else { b.classList.add("nein"); b.disabled=true; w.textContent=T.t[L[0]][1]; } }}); g.append(b); });
  return {el:e,auf:function(){ if(offen) return; offen=true; e.replaceWith(h("p",{class:"th-n",html:"Thema: <b>"+name+"</b>"})); }};
}
