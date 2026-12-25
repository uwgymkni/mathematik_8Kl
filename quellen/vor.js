/* Gemeinsame Einstellungen, bevor das Modul startet */
(function(){ var C=window.OM8; if(!C) return; document.documentElement.dataset.theme=C.th;
  function s(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  s('om-nv2-theme',JSON.stringify(C.th)); s('om-i3-theme',C.th); s('omlz-theme',JSON.stringify(C.th)); s('om-huettentour-8-v1-theme',C.th); s('om-glocknerrunde-8-v1-theme',C.th);
  if(C.m==='integral'){ s('om-i3-mode',C.mode==='L'?'lehrer':'schueler'); s('om-i3-fs','0'); }
  s('om-nv2-fz','1'); s('omlz-fz','2'); s('om-i3-fz','1');
})();
