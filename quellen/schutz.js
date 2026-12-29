/* Schutz vor Browser-Erweiterungen (29.12.2026): Manche ersetzen append und Verwandte durch eigene Fassungen, die an reinem Text scheitern
   („element.nodeName.toLowerCase“, Safari). Hier wird Text vorher zu einem Textknoten, egal wer zuerst da war. */
(function () {
  var K = ['append', 'prepend', 'replaceChildren', 'before', 'after', 'replaceWith'], tief = 0;
  function einer(P, n) {
    var echt = P[n], innen = echt; if (!echt || echt.om) return;
    function ich() {
      for (var a = [], i = 0; i < arguments.length; i++) { var x = arguments[i]; a.push(x && x.nodeType ? x : document.createTextNode(String(x))); }
      if (!a.length) { if (n === 'replaceChildren') this.textContent = ''; else if (n === 'replaceWith') this.remove(); return; }
      if (tief) return echt.apply(this, a);
      tief++; try { return innen.apply(this, a); } finally { tief--; }
    }
    ich.om = 1;
    try { Object.defineProperty(P, n, { configurable: true, enumerable: true, get: function () { return ich; }, set: function (v) {
      /* Eine Seite darf am einzelnen Element eine eigene Eigenschaft „after“ anlegen, das geht den Schutz nichts an */
      if (this !== P) Object.defineProperty(this, n, { value: v, configurable: true, enumerable: true, writable: true });
      else if (typeof v === 'function' && v !== ich) innen = v;
    } }); } catch (e) { }
  }
  function setz() { [Element, CharacterData, DocumentFragment, Document].forEach(function (C) { K.forEach(function (n) { if (Object.prototype.hasOwnProperty.call(C.prototype, n)) einer(C.prototype, n); }); }); }
  setz(); document.addEventListener('DOMContentLoaded', setz); addEventListener('load', setz);
})();
