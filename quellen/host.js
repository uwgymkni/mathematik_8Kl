(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (_) { } }, js(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (_) { return d; } } };
const X = /*INDEX*/, POS = /*POS*/, ROM = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const MOD = {
  glas: { n: 'Integral', kurz: 'Integral', art: 'L' },
  integral: { n: 'Integralrechnung', kurz: 'Integral', art: 'L' }, zufall: { n: 'Wahrscheinlichkeit', kurz: 'Zufall', art: 'L' }, lernzettel: { n: 'Lernzettel', kurz: 'Lernzettel', art: 'L' },
  huette: { n: 'Hüttentour', kurz: 'Hüttentour', art: 'U' }, glockner: { n: 'Glocknerrunde', kurz: 'Glocknerrunde', art: 'U' }, t2: { n: 'Teil 2 üben', kurz: 'Teil 2', art: 'U' }
};
const HK = { huette: 'om-huettentour-8-v1', glockner: 'om-glocknerrunde-8-v1', t2: 'om-integral-t2-v1' };
/* Von der Erklärung zur passenden Übung und zurück */
const UEB = {
  glas: { 1: 'huette/k1', 2: 'huette/k3', 3: 'huette/k4', 4: 'huette/k2', 5: 'huette/k3', 6: 'huette/k4', 7: 'huette/k5', n1: 'glockner/k5', n2: 'glockner/k5', n3: 'glockner/k6', n4: 'glockner/k6', n5: 'glockner/n4' },
  integral: { '': 'huette', 'flaeche-weg': 'huette/k1', 'ein-rechteck': 'huette/k1', zerlegen: 'huette/k1', summen: 'huette/k1', grenzwert: 'huette/k1', 'bestimmtes-integral': 'huette/k3', 'dx-bedeutung': 'huette/k3', vorzeichen: 'huette/k4', nullstellen: 'huette/k4', experimentierflaeche: 'huette/k4', akkumulation: 'huette/k3', 'stammfunktion-grafisch': 'huette/k2', 'stammfunktion-symbolisch': 'huette/k2', 'plus-c': 'huette/k2', hauptsatz: 'huette/k3', 'fb-minus-fa': 'huette/k3', 'bestimmt-unbestimmt': 'huette/k3', rechenwerkstatt: 'huette/k3', potenzen: 'huette/k2', 'weitere-funktionen': 'huette/k2', trigonometrie: 'huette/k2', 'flaeche-zwischen-graphen': 'huette/k4', 'spezielle-stammfunktion': 'huette/k2', bedingungen: 'huette/k2', wissenschaft: 'huette/k5', wirtschaft: 'huette/k5', rotationskoerper: 'huette/k6', 'auto-motorrad': 'huette/k5', 'typ2-speicherteich': 'huette/n1', fehlerdetektor: 'huette/k3X', maturawerkstatt: 'huette/probe', tueftler: 'huette/k6' },
  zufall: { '': 'glockner', wuerfel: 'glockner/k1', urne: 'glockner/k1', galton: 'glockner/k3', nutzen: 'glockner/k4', glocke: 'glockner/k5', sigma: 'glockner/k6', formel: 'glockner/k5' },
  lernzettel: { '': 'huette/probe', t1: 't2/a20', t2: 't2/a21', t3: 't2/a23', t4: 't2/a16', t5: 't2/a17', t6: 't2/a15', t7: 'huette/k2', t8: 'huette/k4', t9: 'huette/k5', blick: 'huette/probe' }
};
const ERK = {
  huette: { '': 'glas/1', k1: 'glas/1', k2: 'glas/4', k3: 'glas/5', k4: 'glas/3', k5: 'glas/7', k6: 'integral/rotationskoerper', n1: 'integral/typ2-speicherteich', n2: 'integral/auto-motorrad', n3: 'integral/akkumulation', n4: 'integral/rotationskoerper' },
  glockner: { '': 'zufall', k1: 'zufall/urne', k2: 'zufall/nutzen', k3: 'zufall/galton', k4: 'zufall/nutzen', k5: 'glas/n1', k6: 'glas/n3', n1: 'zufall/nutzen', n2: 'zufall/nutzen', n3: 'glas/n4', n4: 'glas/n5' },
  t2: { '': 'lernzettel', a1: 'glas/4', a2: 'glas/2', a3: 'glas/7', a4: 'glas/4', a5: 'glas/4', a6: 'glas/7', a7: 'glas/5', a8: 'glas/6', a9: 'glas/7', a10: 'glas/4', a11: 'glas/5', a12: 'glas/4', a13: 'lernzettel/t5', a14: 'lernzettel/t5', a15: 'lernzettel/t6', a16: 'lernzettel/t4', a17: 'lernzettel/t5', a18: 'lernzettel/t5', a19: 'lernzettel/t4', a20: 'lernzettel/t5', a21: 'lernzettel/t2', a22: 'lernzettel/t2', a23: 'lernzettel/t3', a24: 'lernzettel/t2', a25: 'lernzettel/t2', a26: 'lernzettel/t2', a27: 'lernzettel/t2', a28: 'lernzettel/t3' }
};
/* Verzeichnis: [Modul, Sprungziel, Kapitel, Gruppe, Nummer, Titel, Zusatz, Aufgaben]
   Kapitel k: i Integral, n Normalverteilung, w Wiederholen (Stoff der 5. bis 7. Klasse) */
const V = [], KAP = { i: 'Integral', n: 'Normalverteilung', w: 'Wiederholen' };
const SEITE = Object.fromEntries(X.integral.S.map(s => [s[0], s]));
X.st.forEach((st, i) => st.s.forEach((id, j) => {
  const g = st.n ? st.n + ' · ' + st.t : st.t, nr = st.n ? st.n + (st.s.length > 1 ? '.' + (j + 1) : '') : '';
  if (st.n) return V.push({ m: 'glas', h: st.h || String(st.n), k: st.k || 'i', g: 'Stationen', st: st.n, n: nr, t: st.t, z: st.d, f: st.f, q: st.q });
  const s = SEITE[id]; V.push({ m: 'integral', h: id, k: 'i', g, st: st.n, n: nr, t: s[3], z: s[4], q: s[2], alt: i === X.st.length - 1 });
}));
X.zufall.forEach(s => { if (!s[1]) return; const n = s[1] > 4; V.push({ m: 'zufall', h: s[0], k: n ? 'n' : 'w', g: n ? 'Ausführlich nachlesen' : 'Zufall und Binomialverteilung · 7. Klasse', alt: n, n: '', t: s[2], z: '', q: s[4] }); });
const WT = ['Funktionen und Wachstum · 5. und 6. Klasse', 'Ableitung · 7. Klasse', 'Zufall und Binomialverteilung · 7. Klasse'];
X.lernzettel.forEach(s => V.push({ m: 'lernzettel', h: s[0], k: s[1] > 6 ? 'i' : 'w', g: s[1] > 6 ? 'Lernzettel' : WT[s[1] > 3 ? 1 : 0], n: '', t: s[2].replace(/<[^>]+>/g, ''), z: 'Lernzettel', v: s[4].map(a => a[0]), q: s[3] + ' ' + s[4].map(a => a[1]).join(' ') }));
['huette', 'glockner'].forEach(m => {
  X[m].h.forEach((s, i) => V.push({ m, h: 'k' + (i + 1), k: m === 'huette' ? 'i' : i > 3 ? 'n' : 'w', g: m === 'huette' || i > 3 ? MOD[m].n + ' · Aufgaben' : WT[2], n: '', t: s[0].replace('Vertiefung', ''), z: s[1], a: X[m].I[i] }));
  X[m].K.forEach((k, i) => V.push({ m, h: k[0], k: m === 'huette' ? 'i' : i > 1 ? 'n' : 'w', g: m === 'huette' || i > 1 ? 'Lange Aufgaben' : WT[2], n: '', t: k[1], z: k[2], a: X[m].P[i] }));
  if (m === 'huette') V.push({ m, h: 'probe', k: 'i', g: 'Prüfen', n: '', t: 'Probeschularbeit', z: '16 kurze Aufgaben und zwei lange, 32 Punkte', q: 'Schularbeit Test' });
});
X.t2.forEach(a => { const b = a[4]; V.push({ m: 't2', h: a[0], k: b < 3 ? 'i' : 'w', g: b < 3 ? 'Lange Aufgaben' : WT[b < 5 ? 1 : 0], n: '', t: a[2], z: a[3], a: a[5] }); });
V.push({ m: 'lernzettel', h: 'blick', k: 'w', g: 'Zum Ausdrucken', n: '', t: 'Auf einen Blick', z: 'Alle Kernsätze und Formeln auf zwei Seiten', q: 'Formelsammlung' });
/* Im Verzeichnis stehen die Gruppen eines Kapitels beisammen */
const GRUPPEN = k => { const m = new Map(); V.filter(e => e.k === k).forEach(e => { const g = m.get(e.g) || []; g.push(e); m.set(e.g, g); }); return [...m]; };
const finde = (m, h) => V.find(e => e.m === m && e.h === h);

/* Lernstand: gelesen wird, was die Module selbst speichern */
function stand() {
  const S = { p: LS.js('om8g-prog', {}), i: new Set(LS.get('om-i3-visited', '').split(',')), z: LS.js('om-nv2-seen', {}), zd: LS.js('om-nv2-done', {}) };
  Object.keys(HK).forEach(m => { S[m] = LS.js(HK[m], {}).done || {}; }); return S;
}
function wie(e, S) {
  if (e.alt) return null;
  if (e.f) return [Math.min(e.f, ((S.p[e.h] || {}).d || []).length), e.f];
  if (e.m === 'integral') return S.i.has(e.h) ? [1, 1] : [0, 1];
  if (e.m === 'zufall') return S.z[e.h] ? [1, 1] : [0, 1];
  if (e.v) return [LS.js('omlz-seen-' + e.h, []).filter(k => e.v.includes(k)).length, e.v.length];
  if (e.a) return [e.a.filter(k => S[e.m][k]).length, e.a.length];
  return null;
}
const summe = (L, S) => L.reduce((s, e) => { const w = wie(e, S); return w ? [s[0] + w[0], s[1] + w[1]] : s; }, [0, 0]);

const start = $('#start'), wied = $('#wied'), modul = $('#modul'); let fr = $('#fr');
let MODE = LS.get('om8-mode', 'S') === 'L' ? 'L' : 'S', FI = Math.max(0, Math.min(5, parseInt(LS.get('om-fz', '1'), 10) || 0)), TH = LS.get('om-theme', 'light') === 'dark' ? 'dark' : 'light', CUR = null, H = '', url = null, W = null;
const FZ = [.88, 1, 1.12, 1.26, 1.42, 1.6];

/* Module auspacken */
const cache = {};
async function pack(id) {
  if (cache[id]) return cache[id];
  const b = Uint8Array.from(atob($('#m-' + id).textContent.trim()), c => c.charCodeAt(0));
  return (cache[id] = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}
const innen = (m, h) => (h ? '#' + (m === 'integral' ? '/' : '') + h : '');
let lauf = 0;
async function auf(m, h) {
  const nr = ++lauf;
  if (CUR === m) { if (h !== H) { H = h; sag({ nav: innen(m, h) || '#' + (m === 'integral' ? '/' : 'start') }); ort(); } return; }
  CUR = m; H = h; modul.classList.remove('da'); start.hidden = wied.hidden = true; modul.hidden = false; leiste(); ort();
  const css = [...document.querySelectorAll('style')][0].textContent, src = await pack(m); if (nr !== lauf) return;
  const vor = $('#schutz').outerHTML + `<script>window.OM8=${JSON.stringify({ m, mode: MODE, th: TH, fz: FZ[FI], fi: FI })};<\/script><style>${css}</style>`;
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(new Blob([src.replace('<head>', () => '<head>' + vor)], { type: 'text/html' }));
  /* Jedes Modul bekommt einen frischen Rahmen, sonst sammeln sich in der Zurück-Taste tote Einträge */
  const neu = fr.cloneNode(); neu.removeAttribute('src'); fr.replaceWith(neu); fr = neu;
  fr.onload = () => { modul.classList.add('da'); try { fr.contentWindow.focus({ preventScroll: true }); } catch (_) { } };
  fr.title = MOD[m].n; fr.src = url + innen(m, h);
}
setTimeout(setz);
function zuhause(w) { lauf++; CUR = null; H = ''; modul.hidden = true; start.hidden = !!w; wied.hidden = !w; const neu = fr.cloneNode(); neu.removeAttribute('src'); fr.replaceWith(neu); fr = neu; document.title = (w ? 'Wiederholen · ' : '') + 'Mathematik 8. Klasse · OpenMath'; leiste(); malen(); if (w) wied.scrollTop = 0; }
function weg() {
  const q = decodeURIComponent(location.hash.slice(1)).replace(/^schritt\b.*/, 'glas/1'), i = q.indexOf('/'), m = i < 0 ? q : q.slice(0, i);
  MOD[m] ? auf(m, i < 0 ? '' : q.slice(i + 1)) : zuhause(q === 'wiederholen');
}
const go = z => { if (location.hash === '#' + z) weg(); else location.hash = z; };
function sag(o) { try { fr.contentWindow.postMessage(Object.assign({ om8: 1 }, o), '*'); } catch (_) { } }
addEventListener('hashchange', weg);
addEventListener('message', e => {
  const d = e.data; if (!d || !d.om8 || e.source !== fr.contentWindow || !CUR) return;
  if ('h' in d) {
    H = String(d.h).replace(/^#?\/?/, '').replace(/^start$/, ''); const a = '#' + CUR + (H ? '/' + H : ''); if (location.hash !== a) history.replaceState(null, '', a);
    if (H) LS.set('om8-last-' + MODE, JSON.stringify({ m: CUR, h: H, t: name(CUR, H), d: Date.now() })); ort();
  }
  if (d.taste === '/') statAuf();
  if (d.go) go(d.go);
});
const basis = (m, h) => m === 'glas' ? h.split('/')[0] : m === 'lernzettel' ? h.split('-')[0] : m === 'huette' || m === 'glockner' ? (/^(k\d|n\d|probe)/.exec(h) || [''])[0] : h;
function name(m, h) { const e = finde(m, basis(m, h)); return e ? e.t : ''; }

/* Leiste */
const PF = { u: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>', e: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M8.500 14.500a6 6 0 1 1 7 0c-.700.600-1 1.300-1 2.500h-5c0-1.200-.300-1.900-1-2.500z"/></svg>' };
function leiste() { const m = !!CUR; $('#marke').hidden = m; $('#ansicht').hidden = m && CUR !== 'integral' && CUR !== 'glas'; $('#ort').hidden = !m; $('#such').hidden = m; if (!m) $('#quer').hidden = true; $$('#ansicht button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === MODE))); modul.classList.toggle('dunkel', TH === 'dark'); }
function ort() {
  if (!CUR) return; const t = name(CUR, H), s = $('#ort span'); s.textContent = ''; const b = document.createElement(t ? 'em' : 'b'); b.textContent = wo(CUR, H); b.className = t ? 'lang' : ''; s.append(b); if (t) { const c = document.createElement('b'); c.textContent = t; const p = document.createElement('em'); p.className = 'lang'; p.textContent = ' · '; s.append(p, c); }
  document.title = (t ? t + ' · ' : '') + MOD[CUR].n;
  const T = UEB[CUR] || ERK[CUR], z = T[basis(CUR, H)], q = $('#quer'); q.hidden = !z || H === 'probe'; if (z) { q.innerHTML = (UEB[CUR] ? PF.u : PF.e) + '<span></span>'; q.lastChild.textContent = UEB[CUR] ? 'Üben' : 'Erklären'; const [m, h] = z.split('/'); q.title = MOD[m].n + (h ? ': ' + name(m, h) : ''); q.setAttribute('aria-label', q.lastChild.textContent + ', ' + q.title); q.onclick = () => go(z); }
}
$('#heim').onclick = () => { if (location.hash) { history.pushState(null, '', location.pathname + location.search); } zuhause(); };
addEventListener('popstate', () => { if (!location.hash && CUR) zuhause(); });
$$('#ansicht button').forEach(b => b.onclick = () => { if (MODE === b.dataset.m) return; MODE = b.dataset.m; LS.set('om8-mode', MODE); leiste(); if (CUR) { const m = CUR, h = H; CUR = null; auf(m, h); } else malen(); });

/* Startseite */
const bild = $('#bild'), li = $('#liste'), steine = [];
const wege = ['i', 'n'].map(k => [k, [...new Set(V.filter(e => e.k === k && e.st).map(e => e.st))].map(nr => { const L = V.filter(e => e.k === k && e.st === nr); return { k: (k === 'i' ? 'i' : 'z') + nr, l: nr, t: L[0].t, L }; })]);
wege.forEach(([k, W]) => {
  const h = document.createElement('h2'); h.textContent = KAP[k]; li.append(h);
  W.forEach(s => {
    const b = document.createElement('button'), n = document.createElement('span'), t = document.createElement('b'); s.m = document.createElement('small');
    b.type = 'button'; b.className = 'stein ' + s.k[0]; b.style.left = POS[s.k][0] + '%'; b.style.top = POS[s.k][1] + '%'; b.append(String(s.l)); n.className = 'n'; t.textContent = s.t; n.append(t, ' ', s.m); b.append(n); bild.append(b); s.b = b;
    const z = document.createElement('button'); z.type = 'button'; z.innerHTML = '<i></i><span></span><small></small>'; z.children[0].textContent = s.l; z.children[1].textContent = s.t; s.z = z.children[2]; li.append(z);
    b.onclick = z.onclick = () => { const S = stand(), e = s.L.find(e => { const [a, c] = wie(e, S); return a < c; }) || s.L[0]; go(e.m + '/' + e.h); }; steine.push(s);
  });
});
/* Wiederholen für die Matura: nach Themen, nicht nach Modulen */
const WL = [['Noch einmal von vorn: 5. Klasse', '/mathematik_5kl/'], ['Noch einmal von vorn: 7. Klasse', '/mathematik_7Kl/?schueler#k-diff'], ['Noch einmal von vorn: 7. Klasse', '/mathematik_7Kl/?schueler#k-stoch']];
/* Grundlagen im Maturatrainer: [Adresse, Titel]. Gebiet (fa2) oder Station (an2-1) */
const MT = h => '/maturatrainer/grundkompetenzen.html#' + h, mt = ([h, t]) => { const a = document.createElement('a'); a.className = 'mt'; a.href = MT(h); a.target = '_blank'; a.rel = 'noopener'; a.textContent = t; return a; };
const GRUND = [[['fa1', 'Was ist eine Funktion?'], ['fa2', 'Lineare Funktionen'], ['fa3', 'Potenzfunktionen'], ['fa4', 'Polynomfunktionen'], ['fa5', 'Exponentialfunktionen'], ['fa6', 'Sinus und Cosinus']],
  [['an1', 'Änderungsmaße und Tangente'], ['an2', 'Ableitungsregeln'], ['an3-2', 'Graph und Ableitungsgraph zuordnen'], ['an3-3', 'Eigenschaften aus den Ableitungen'], ['t2-1', 'Wann ändert sich etwas am stärksten?'], ['t2-3', 'Parameter aus Bedingungen']],
  [['ws2-1', 'Grundraum und Ereignisse'], ['ws2-3', 'Laplace und Pfadregeln'], ['ws2-4', 'Binomialkoeffizienten'], ['ws3-1', 'Erwartungswert'], ['ws3-2', 'Die Binomialverteilung'], ['ws3-3', 'Wann ist etwas binomialverteilt?']]];
[['ag1', 'Zahlenmengen und Terme'], ['ag2', 'Gleichungen und Formeln'], ['ag3', 'Vektoren und Geraden'], ['ag4', 'Trigonometrie'], ['ws1', 'Beschreibende Statistik']].forEach(z => $('#mehrmt').append(mt(z)));
const wz = [];
GRUPPEN('w').filter(([g]) => WT.includes(g)).sort((a, b) => WT.indexOf(a[0]) - WT.indexOf(b[0])).forEach(([g, L], i) => {
  const s = document.createElement('section'), h = document.createElement('h2'), kl = document.createElement('small'); [h.textContent, kl.textContent] = g.split(' · '); h.append(kl); s.append(h);
  [['Erklären', L.filter(e => MOD[e.m].art === 'L')], ['Üben', L.filter(e => MOD[e.m].art === 'U')]].forEach(([t, E]) => { const p = document.createElement('h3'); p.textContent = t; s.append(p); E.forEach(e => { const b = document.createElement('button'), q = document.createElement('small'); b.type = 'button'; b.append(e.t, q); b.onclick = () => go(e.m + '/' + e.h); s.append(b); wz.push([e, q]); }); if (t === 'Erklären') { const m = document.createElement('h3'); m.textContent = 'Grundlagen im Maturatrainer'; s.append(m, ...GRUND[i].map(mt)); } });
  const a = document.createElement('a'); [a.textContent, a.href] = WL[i]; s.append(a); $('#wl').append(s);
});
/* Sechs Einstiegsfragen, zwei je Spalte: [Frage, Antworten (die erste stimmt), Eintrag, wenn es nicht sitzt]. Sitzen beide, gilt der Eintrag aus EF[2] */
const EF = [
  [['f(x) = 3x − 2. Um wie viel wird f(x) größer, wenn x um 1 größer wird?', ['um 3', 'um 2', 'um 1', 'um x'], 'Lineare Funktionen'], ['Eine Menge wächst jedes Jahr um 4 %. Welche Funktion passt?', ['N(t) = N₀ · 1,04ᵗ', 'N(t) = N₀ · 0,04ᵗ', 'N(t) = N₀ + 0,04 · t', 'N(t) = N₀ · 1,4ᵗ'], 'Exponentialfunktionen'], 'Änderungsmaße'],
  [['f(x) = x³ + 5x. Wie heißt die Ableitung?', ['f′(x) = 3x² + 5', 'f′(x) = 3x² + 5x', 'f′(x) = x² + 5', 'f′(x) = 3x²'], 'Ableitungsregeln'], ['f′(2) = 0 und f″(2) < 0. Was hat der Graph von f bei x = 2?', ['einen Hochpunkt', 'einen Tiefpunkt', 'einen Wendepunkt', 'eine Nullstelle'], 'Eigenschaften aus den Ableitungen'], 'Polynomfunktionen aus Bedingungen'],
  [['Du würfelst zweimal. Wie wahrscheinlich sind zwei Sechser?', ['1/36', '1/12', '1/6', '1/3'], 'Laplace und Pfadregeln'], ['10 Fragen mit je 4 Antworten, eine davon stimmt. Du rätst immer. Mit wie vielen Treffern rechnest du im Schnitt?', ['2,5', '4', '5', '0,25'], 'Die Binomialverteilung'], 'Die Binomialverteilung nutzen']];
const ein6 = $('#ein6'), mk = (t, c, x, f) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (f) { e.type = 'button'; e.onclick = f; } return e; };
function einLeuchten(R) {
  document.querySelectorAll('#wl .leuchtet').forEach(e => e.classList.remove('leuchtet')); if (!R) return [];
  return EF.map((s, i) => { const ziel = !R[2 * i] ? s[0][2] : !R[2 * i + 1] ? s[1][2] : s[2], e = [...$('#wl').children[i].querySelectorAll('button,a.mt')].find(e => e.firstChild.textContent === ziel); if (e) e.classList.add('leuchtet'); return e; });
}
function einStart() {
  const R = LS.js('om8-wdh', null), fertig = Array.isArray(R) && R.length === 6, Z = einLeuchten(fertig ? R : null); ein6.replaceChildren();
  if (fertig) { ein6.append(mk('p', 'ef', `${R.filter(Boolean).length} von 6 ${R.filter(Boolean).length === 1 ? 'sitzt' : 'sitzen'}. Unten leuchten die drei Themen, mit denen du anfangen kannst.`)); const z = mk('p', 'ez'); Z.forEach(e => e && z.append(mk('button', 'los6', e.firstChild.textContent + (e.matches('a') ? ' ↗' : ''), () => e.click()))); ein6.append(z, mk('button', 'leise', 'Fragen noch einmal', () => einFrage([]))); }
  else ein6.append(mk('p', 'ef', 'Du weißt nicht, wo du anfangen sollst? Beantworte sechs kurze Fragen. Dann leuchten unten die drei Themen, die du brauchst.'), mk('button', 'los6', 'Sechs Fragen', () => einFrage([])));
}
function einFrage(R) {
  const n = R.length; if (n === 6) { LS.set('om8-wdh', JSON.stringify(R)); einStart(); ein6.querySelector('button').focus({ preventScroll: true }); return; }
  if (!n) einLeuchten(null); const [f, A] = EF[n >> 1][n % 2], w = mk('p', 'ew'), fuss = mk('p', 'es'); w.append(mk('small', '', `Frage ${n + 1} von 6`), f);
  const g = mk('div', 'eo'), weiter = ok => { R.push(ok ? 1 : 0); [...g.children].forEach(b => { b.disabled = true; }); fuss.replaceChildren(mk('b', '', ok ? 'Stimmt.' : 'Das nehmen wir für dich in die Auswahl.'), mk('button', 'los6', 'Weiter', () => einFrage(R))); fuss.querySelector('button').focus({ preventScroll: true }); };
  A.map((t, i) => [t, !i, Math.random()]).sort((a, b) => a[2] - b[2]).concat([['Weiß ich nicht mehr', false]]).forEach(([t, ok]) => { const b = mk('button', '', t, () => { b.classList.add('gew'); weiter(ok); }); g.append(b); });
  ein6.replaceChildren(w, g, fuss); if (n) g.firstChild.focus({ preventScroll: true });
}
einStart();
function malen() {
  const S = stand(), lehr = MODE === 'L', M = []; let naechst = null;
  steine.forEach(s => { const [d, n] = summe(s.L, S), f = lehr ? 1 : d / n, p = POS[s.k], i = s.k[0] === 'i'; if (!naechst && d < n) naechst = s; s.b.classList.toggle('hell', f === 1); s.m.textContent = s.z.textContent = lehr || !d || n < 2 || d === n ? '' : d + ' von ' + n; s.b.setAttribute('aria-label', 'Station ' + s.l + ', ' + s.t + (n > 1 ? ', ' + d + ' von ' + n : '')); if (f) M.push(`radial-gradient(${i ? '8% 4.6%' : '6.4% 6.2%'} at ${p[0]}% ${p[1] + (i ? .5 : 1.4)}%,rgba(0,0,0,${f}) 70%,transparent 100%)`); });
  /* Die Glocke füllt sich mit dem Stoff des Jahres. Wiederholung zählt hier nicht mit */
  const [d, n] = summe(V.filter(e => e.k !== 'w'), S), q = lehr ? 1 : Math.sqrt(d / n); if (q) { const a = POS.gl[0] - 1, b = POS.gr[0] + 1, x = a + (b - a) * q; M.push(`linear-gradient(90deg,#000 ${x - .4}%,transparent ${x + .4}%) 0 0/100% ${POS.gl[1] + 1.4}% no-repeat`); if (q > .97) M.push(`radial-gradient(26% 12% at 50% ${POS.gl[1] + 12}%,#000 60%,transparent)`); }
  const hell = $('#hell'); hell.style.webkitMask = hell.style.mask = M.length ? M.join(',') : 'linear-gradient(transparent,transparent)';
  const L = LS.js('om8-last-' + MODE, null), los = $('#los'), ok = L && MOD[L.m]; let ziel, t1, t2;
  if (ok) { ziel = L.m + '/' + L.h; t1 = lehr ? 'Weiter unterrichten' : 'Weiterlernen'; t2 = wo(L.m, L.h) + (L.t ? ': ' + L.t : ''); } else { const e = (naechst || steine[0]).L[0]; ziel = e.m + '/' + e.h; t1 = d ? 'Weitergehen' : 'Den ersten Stein nehmen'; t2 = KAP[e.k] + ': ' + e.t; }
  los.textContent = t1; const k = document.createElement('small'); k.textContent = t2; los.append(k); los.onclick = () => go(ziel);
  steine.forEach(s => s.b.classList.toggle('jetzt', !lehr && (ok && s.L.some(e => e.m === L.m && e.h === basis(L.m, L.h)) || !ok && s === naechst)));
  const zahl = (F, t) => { const [a, b] = summe(V.filter(F), S); return (lehr || !a ? b + ' ' : a + ' von ' + b + ' ') + t; };
  const T = { huette: zahl(e => e.m === 'huette', 'Aufgaben'), t2: zahl(e => e.m === 't2' && e.k === 'i', 'Punkte in zwölf langen Aufgaben'), glockner: zahl(e => e.m === 'glockner' && e.k === 'n', 'Aufgaben') };
  $$('[data-s]').forEach(e => { e.textContent = T[e.dataset.s]; });
  wz.forEach(([e, q]) => { const w = wie(e, S); q.textContent = !w || lehr ? '' : w[1] === 1 ? (w[0] ? 'angesehen' : '') : w[0] ? w[0] + ' von ' + w[1] : e.a ? w[1] + (e.m === 't2' ? ' Punkte' : ' Aufgaben') : ''; });
}
/* Kapitel oder Übungsmodul, zu dem eine Seite gehört */
function wo(m, h) { const e = finde(m, basis(m, h)); return e && MOD[m].art === 'L' ? KAP[e.k] : MOD[m].n; }
$$('[data-z]').forEach(b => b.onclick = () => go(b.dataset.z));

/* Stationen und Suche */
const st = $('#stat'), sq = $('#sq'), sl = $('#sl'); let TAB = 'i';
const norm = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/−/g, '-');
Object.keys(KAP).forEach(m => { const b = document.createElement('button'); b.type = 'button'; b.dataset.m = m; b.textContent = KAP[m]; b.onclick = () => { TAB = m; sq.value = ''; zeig(); }; $('#reiter').append(b); });
function zeile(e, S, mitModul) {
  const b = document.createElement('button'), i = document.createElement('i'), t = document.createElement('span'), s = document.createElement('small'), w = document.createElement('span'), q = wie(e, S);
  b.type = 'button'; i.textContent = e.n; t.append(e.t); s.textContent = mitModul ? KAP[e.k] + ' · ' + e.g : e.z; if (s.textContent) t.append(s); w.className = 'st'; if (q && MODE === 'S') { w.textContent = q[1] === 1 ? (q[0] ? 'angesehen' : '') : q[0] ? q[0] + ' / ' + q[1] : ''; w.classList.toggle('voll', q[0] === q[1]); }
  b.append(i, t, w); if (CUR === e.m && basis(CUR, H) === e.h) b.setAttribute('aria-current', 'true'); b.onclick = () => { st.close(); go(e.m + '/' + e.h); }; return b;
}
function zeig() {
  const S = stand(), w = norm(sq.value).split(/\s+/).filter(Boolean); sl.textContent = ''; $$('#reiter button').forEach(b => b.setAttribute('aria-pressed', String(!w.length && b.dataset.m === TAB)));
  if (w.length) { const T = V.map(e => { const a = norm(e.t), b = norm([e.t, e.z, e.q || '', e.g, KAP[e.k], MOD[e.m].n].join(' ')); return w.every(x => b.includes(x)) ? [e, w.reduce((s, x) => s + (a.startsWith(x) ? 3 : a.includes(x) ? 2 : 0), 0)] : null; }).filter(Boolean).sort((a, b) => b[1] - a[1]).slice(0, 30); if (!T.length) { const p = document.createElement('p'); p.textContent = `Zu „${sq.value.trim()}“ gibt es hier keine Station. Versuch ein kürzeres Wort.`; sl.append(p); } T.forEach(([e]) => sl.append(zeile(e, S, true))); return; }
  GRUPPEN(TAB).forEach(([g, L]) => { const h = document.createElement('h3'); h.textContent = g; sl.append(h); L.forEach(e => sl.append(zeile(e, S))); });
  const c = $('[aria-current]', sl); sl.scrollTop = 0; if (c) c.scrollIntoView({ block: 'center' });
}
function statAuf(suche) { TAB = CUR ? (finde(CUR, basis(CUR, H)) || { k: CUR === 'glockner' ? 'n' : TAB }).k : wied.hidden ? TAB : 'w'; sq.value = ''; if (!st.open) st.showModal(); zeig(); if (suche) sq.focus(); else $('#sx').focus(); }
sq.oninput = zeig; $('#sx').onclick = () => st.close(); $('#ort').onclick = () => statAuf(); $('#such').onclick = () => statAuf(true);
sq.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const b = $('button', sl); if (b && sq.value.trim()) b.click(); } };
addEventListener('keydown', e => { if (e.key === '/' && !document.querySelector('dialog[open]')) { e.preventDefault(); statAuf(true); } });

/* Einstellungen: gelten in allen Modulen */
const ein = $('#ein'); $('#rad').onclick = () => { setz(); ein.showModal(); };
function setz() { wied.style.zoom = FZ[FI]; $('#fw').textContent = Math.round(FZ[FI] * 100) + ' %'; $('#fm').disabled = FI === 0; $('#fp').disabled = FI === FZ.length - 1; $$('#farbe button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === TH))); $('#voll').textContent = document.fullscreenElement ? 'Beenden' : 'Einschalten'; }
const schrift = d => { FI = Math.max(0, Math.min(FZ.length - 1, FI + d)); LS.set('om-fz', FI); setz(); sag({ fz: FZ[FI], fi: FI }); };
$('#fm').onclick = () => schrift(-1); $('#fp').onclick = () => schrift(1);
$$('#farbe button').forEach(b => b.onclick = () => { TH = b.dataset.t; LS.set('om-theme', TH); setz(); leiste(); sag({ th: TH }); });
$('#vollz').hidden = !document.fullscreenEnabled; $('#voll').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); }; addEventListener('fullscreenchange', setz);
const lo = $('#loesch'); lo.onclick = () => {
  if (!lo.dataset.ja) { lo.dataset.ja = 1; lo.textContent = 'Wirklich alles löschen?'; setTimeout(() => { delete lo.dataset.ja; lo.textContent = 'Löschen'; }, 4000); return; }
  try { Object.keys(localStorage).filter(k => /^(om-nv2-|om-i3-|omlz-|om-huettentour-8-|om-glocknerrunde-8-|om-integral-t2-|om-probesa8-|om8-last|om8-wdh|om8i-|om8g-)/.test(k) && !/(theme|fz|-z|mode)$/.test(k)).forEach(k => localStorage.removeItem(k)); sessionStorage.removeItem('om8g-s'); } catch (_) { } einStart();
  delete lo.dataset.ja; lo.textContent = 'Löschen'; ein.close(); if (location.hash) history.replaceState(null, '', location.pathname + location.search); zuhause();
};
[st, ein].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
addEventListener('pageshow', e => { if (e.persisted && !CUR) malen(); });
if (!('DecompressionStream' in window)) $('.rede p').textContent = 'Dieser Browser ist zu alt für die Module. Bitte Safari oder Chrome aktualisieren.';
/* Für die gemeinsame Leiste (/portal.js) */
window.OM8HOST = () => { setz(); const o = { zu: !CUR && wied.hidden, titel: wied.hidden ? '' : 'Wiederholen für die Matura', modus: !CUR || MOD[CUR].art === 'L' ? MODE : null, stell: m => $(`#ansicht [data-m=${m}]`).click(), fz: [$('#fm'), $('#fp'), $('#fw').textContent], farbe: [['Hell', TH !== 'dark', TH === 'dark' && (() => $('#farbe [data-t=light]').click())], ['Dunkel', TH === 'dark', TH !== 'dark' && (() => $('#farbe [data-t=dark]').click())]], neben: [['Suchen', () => statAuf(true)]], weiter: CUR ? [] : [['Lernstand der 8. Klasse löschen', b => { $('#loesch').click(); b.textContent = $('#loesch').dataset.ja ? 'Wirklich alles löschen? Noch einmal tippen.' : 'Gelöscht'; }, 1]] };
  if (CUR) { const t = name(CUR, H); Object.assign(o, { ober: t ? wo(CUR, H) : '', titel: t || MOD[CUR].n, liste: () => statAuf(), quer: $('#quer').hidden ? null : [$('#quer').textContent, () => $('#quer').click()] }); } return o; };
weg();
})();
