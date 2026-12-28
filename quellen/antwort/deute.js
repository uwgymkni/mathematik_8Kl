/* Fehler beim Namen nennen: vergleicht eine falsche Zahl mit der richtigen und sagt, was vermutlich passiert ist.
   deute(v, r) für ein Feld, deute([v1, v2], [r1, r2]) für mehrere. Leerer Text heißt: kein typischer Fehler erkannt.
   Quelle: uwgymkni.github.io/quellen/deute.js, in jedes Modul eingesetzt. */
function deute(v, r) {
  if (Array.isArray(v)) {
    if (v.length !== r.length) return '';
    var n = function (a, b) { return Math.abs(a - b) <= 1e-6 + Math.abs(b) * .002; };
    if (v.length === 2 && !n(r[0], r[1]) && n(v[0], r[1]) && n(v[1], r[0])) return 'Beide Zahlen stimmen, aber sie stehen im falschen Feld.';
    var f = []; for (var i = 0; i < v.length; i++) if (!n(v[i], r[i])) f.push(i);
    if (f.length === 1) { var t = deute(v[f[0]], r[f[0]]); return (v.length === 2 ? 'Eine der beiden Zahlen stimmt schon. ' : 'Nur eine Zahl stimmt noch nicht. ') + t; }
    if (f.length === v.length && v.every(function (x, j) { return Math.abs(r[j]) > 1e-9 && n(-x, r[j]); })) return 'Die Beträge stimmen, die Vorzeichen sind umgekehrt.';
    return '';
  }
  if (!isFinite(v) || !isFinite(r)) return '';
  var a = Math.abs(v), b = Math.abs(r), g = function (x, y, p) { return Math.abs(x - y) <= Math.max(1e-9, Math.abs(y) * (p || .004)); };
  if (b < 1e-9) return a < .5 && a > 0 ? 'Fast. Rechne ohne gerundete Zwischenergebnisse.' : '';
  if (a > 1e-9 && g(-v, r)) return 'Der Betrag stimmt. Schau dir das Vorzeichen noch einmal an.';
  if (g(v, r, .02)) return 'Ganz knapp. Rechne mit genauen Zwischenergebnissen und runde erst am Schluss.';
  if (g(v, 100 * r) || g(v, r / 100)) return 'Die Ziffern stimmen. Hast du Prozent und Dezimalzahl verwechselt?';
  if (b < 1 && r > 0 && g(v, 1 - r) && !g(r, .5)) return 'Das ist der Rest auf 1, also das Gegenteil von dem, was gefragt ist.';
  if (r > 1 && r < 100 && g(v, 100 - r) && !g(r, 50)) return 'Das ist der Rest auf 100. Ist das Gegenteil gefragt?';
  for (var k = -6; k <= 6; k++) if (k && g(v, r * Math.pow(10, k))) return 'Die Ziffern stimmen, das Komma sitzt falsch.';
  if (!g(b, 1) && g(v, 1 / r)) return 'Das ist der Kehrwert. Zähler und Nenner sind vertauscht.';
  if (g(v, 2 * r)) return 'Das ist genau doppelt so viel.';
  if (g(v, r / 2)) return 'Das ist genau die Hälfte.';
  if (b !== 1 && r > 0 && g(v, r * r) && !g(r, 2)) return 'Zum Schluss fehlt noch die Wurzel.';
  if (b !== 1 && v > 0 && r > 0 && g(v * v, r)) return 'Eine Wurzel zu viel, oder ein Quadrat ist vergessen.';
  if (b < 3 && b % 1 && g(v, r - 1)) return 'Genau 1 daneben. Änderungsfaktor und relative Änderung unterscheiden sich um 1.';
  if (b < 1 && g(v, r + 1)) return 'Genau 1 daneben. Änderungsfaktor und relative Änderung unterscheiden sich um 1.';
  if (b >= 1e3 ? g(v, r, .1) : g(v, r, .06)) return 'Die Größenordnung stimmt. Geh die Rechnung noch einmal Zeile für Zeile durch.';
  if (a && (a > 20 * b || b > 20 * a)) return 'Überschlag: Kann das Ergebnis so ' + (a > b ? 'groß' : 'klein') + ' sein?';
  return '';
}
