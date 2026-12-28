function zvOK(sp){ return {mc:1,luecke:1,zuord:1,tf:1,input:1}[sp.fmt]&&!(sp.fmt==="mc"&&sp.pick===1&&sp.items.length<3)&&!(sp.fmt==="tf"&&sp.items.length<2); }
function zvSnap(R){ return {b:Array.prototype.map.call(R.el.querySelectorAll("button[aria-pressed]"),function(b){ return b.getAttribute("aria-pressed")==="true"; }),v:(R.rows||[]).map(function(o){ return o.inp.value; })}; }
function zvBack(sp,snap){ var R=FMT[sp.fmt](sp), b=R.el.querySelectorAll("button[aria-pressed]"); snap.b.forEach(function(on,i){ if(on) b[i].click(); }); (R.rows||[]).forEach(function(o,i){ o.inp.value=snap.v[i]; }); return R; }
/* Was schon stimmt, ohne die Lösung zu nennen */
function zvMsg(sp,old,R){
  var n=sp.fmt==="input"?old.rows.length:sp.fmt==="luecke"?sp.gaps.length:sp.items.length, g=0;
  if(sp.fmt==="input"){ var note=[];
    old.rows.forEach(function(o,i){ var ok=o.el.classList.contains("ok"), w=o.el.querySelector(".why"), t=ok||!w?"":w.innerHTML.split("<b>Richtig:")[0].trim(); if(ok) g++; if(t) note.push(t); if(n>1){ R.rows[i].mark.textContent=ok?"\u2713":"\u2717"; R.rows[i].el.classList.add(ok?"ok":"no"); } });
    return (n>1&&g?g+" von "+n+" Eingaben "+(g===1?"stimmt":"stimmen")+". ":"")+note.join(" "); }
  if(sp.fmt==="mc"){ if(sp.pick===1) return "Diese Antwort ist es nicht."; g=old.el.querySelectorAll(".qitem.ok").length; var bad=old.el.querySelectorAll(".qitem.no").length;
    return (g?(g===1?"Ein Kreuz stimmt":g+" Kreuze stimmen"):"Kein Kreuz stimmt")+(bad&&g?", "+(bad===1?"eines":bad)+" nicht":"")+"."; }
  if(sp.fmt==="luecke") g=old.el.querySelectorAll(".gap.ok").length; else g=old.el.querySelectorAll(".zrow.ok").length;
  return g?g+" von "+n+" "+(sp.fmt==="luecke"?"Lücken ":"Zeilen ")+(g===1?"stimmt":"stimmen")+".":sp.fmt==="luecke"?"Keine der Lücken stimmt.":"Keine Zeile stimmt.";
}
