/* Klettergarten, gemischt: Worum es geht, liegt im Nebel, bis die Antwort da ist (28.12.2026) */
function imNebel(name,frueh){
  var t=h("span",{class:"nb-t"},"Was ist hier gefragt?"), b=h("button",{type:"button",class:"nb-k",onclick:function(){ auf(); frueh(); }},"Nebel lichten, zählt als Tipp"), e=h("div",{class:"nebel"},h("h2",{},t),b), offen=false;
  function auf(){ if(offen) return; offen=true; b.remove(); e.classList.add("klar"); t.innerHTML=name; }
  return {el:e,auf:auf};
}
