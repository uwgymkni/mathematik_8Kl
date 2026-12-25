/* Brücke zur gemeinsamen Leiste der 8. Klasse */
(function(){
  var C=window.OM8||{}, R=document.documentElement;
  function post(o){ o.om8=1; try{ parent.postMessage(o,'*'); }catch(e){} }
  function ort(){ post({h:location.hash}); }
  window.OM8GO=function(z){ post({go:z}); };
  var rs=history.replaceState; history.replaceState=function(){ rs.apply(history,arguments); ort(); };
  addEventListener('hashchange',ort); ort();
  function neu(){ try{ if(typeof remount==='function') remount(true); }catch(e){} dispatchEvent(new Event('resize')); }
  function fz(v){ if(C.m==='integral'&&typeof applyFz==='function') applyFz(v); R.style.setProperty('--fz',v); R.style.setProperty('--z',v); }
  fz(C.fz||1); if(C.fz&&C.fz!==1) neu();
  addEventListener('message',function(e){ var d=e.data; if(!d||!d.om8||e.source!==parent) return;
    if(d.nav!=null){ if(location.hash!==d.nav) location.hash=d.nav; }
    if(d.th){ R.dataset.theme=d.th; neu(); }
    if(d.fz){ fz(d.fz); neu(); } });
  addEventListener('keydown',function(e){ if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||'')){ e.preventDefault(); post({taste:'/'}); } });
})();
