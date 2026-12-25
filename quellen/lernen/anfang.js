/* Kapitel und Verbindung zur Hülle der 8. Klasse */
MODE = window.OM8 && OM8.mode === 'L' ? 'l' : 's';
chapter({ id: 'int', title: 'Integral', sub: '8. Klasse', icon: '' });
part(1, 'Integral', '');
const huelle = z => { try { parent.location.hash = z; } catch (_) { } };
/* Die Übersicht liegt in der Hülle, eine Station führt zu ihren Nachbarn dort */
const NACHBAR = { summen: [['Fläche ist Weg', 'integral/ein-rechteck'], ['Bestimmtes Integral', 'integral/bestimmtes-integral']] };
showCover = showChapter = () => huelle('');
buildRail = updRail = () => { };
function openSearch() { huelle(''); }
const _nav = updNav, _step = stepBy;
updNav = (def, i) => { _nav(def, i); const B = BUILT[def.id], N = NACHBAR[def.id], n = def.steps.length; if (!N) return; if (i === 0) B.prev.innerHTML = `<small>Vorige Station</small><span>${N[0][0]}</span>`; if (i === n - 1) B.next.innerHTML = `<small>Nächste Station</small><span>${N[1][0]}</span>`; };
stepBy = dir => { if (CUR) { const N = NACHBAR[CUR.def.id], n = CUR.def.steps.length; if (N && dir < 0 && CUR.i === 0) return huelle(N[0][1]); if (N && dir > 0 && CUR.i === n - 1) return huelle(N[1][1]); } _step(dir); };
/* Auftakt: Streifen unter der Glocke, einer je Schritt */
roadSVG = n => { const W = 1000, d = W / n, H = 110, y = i => H - 6 - 92 * Math.exp(-(((i + .5) / n - .5) ** 2) * 14); let p = `M0 ${H - 6}`; for (let i = 0; i < n; i++) p += `L${i * d} ${y(i)}L${(i + 1) * d} ${y(i)}L${(i + 1) * d} ${H - 6}`; return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${p}Z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`; };
/* Antworten im Kurzcheck mischen: In den Fragen steht die richtige immer an erster Stelle */
const _qw = qWidget; qWidget = (q, f, o) => { if (q.o) { const L = shuffle(q.o.map((t, i) => [t, i === q.a])); q = Object.assign({}, q, { o: L.map(x => x[0]), a: L.findIndex(x => x[1]) }); } return _qw(q, f, o); };
