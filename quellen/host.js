(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (_) { } }, js(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (_) { return d; } } };
const X = /*INDEX*/, POS = /*POS*/, ROM = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const MOD = {
  integral: { n: 'Integralrechnung', kurz: 'Integral', art: 'L' }, zufall: { n: 'Wahrscheinlichkeit', kurz: 'Zufall', art: 'L' }, lernzettel: { n: 'Lernzettel', kurz: 'Lernzettel', art: 'L' },
  huette: { n: 'Hüttentour', kurz: 'Hüttentour', art: 'U' }, glockner: { n: 'Glocknerrunde', kurz: 'Glocknerrunde', art: 'U' }, t2: { n: 'Teil 2 üben', kurz: 'Teil 2', art: 'U' }
};
const HK = { huette: 'om-huettentour-8-v1', glockner: 'om-glocknerrunde-8-v1', t2: 'om-integral-t2-v1' };
/* Von der Erklärung zur passenden Übung und zurück */
const UEB = {
  integral: { '': 'huette', 'flaeche-weg': 'huette/k1', 'ein-rechteck': 'huette/k1', zerlegen: 'huette/k1', summen: 'huette/k1', grenzwert: 'huette/k1', 'bestimmtes-integral': 'huette/k3', 'dx-bedeutung': 'huette/k3', vorzeichen: 'huette/k4', nullstellen: 'huette/k4', experimentierflaeche: 'huette/k4', akkumulation: 'huette/k3', 'stammfunktion-grafisch': 'huette/k2', 'stammfunktion-symbolisch': 'huette/k2', 'plus-c': 'huette/k2', hauptsatz: 'huette/k3', 'fb-minus-fa': 'huette/k3', 'bestimmt-unbestimmt': 'huette/k3', rechenwerkstatt: 'huette/k3', potenzen: 'huette/k2', 'weitere-funktionen': 'huette/k2', trigonometrie: 'huette/k2', 'flaeche-zwischen-graphen': 'huette/k4', 'spezielle-stammfunktion': 'huette/k2', bedingungen: 'huette/k2', wissenschaft: 'huette/k5', wirtschaft: 'huette/k5', rotationskoerper: 'huette/k6', 'auto-motorrad': 'huette/k5', 'typ2-speicherteich': 'huette/n1', fehlerdetektor: 'huette/k3X', maturawerkstatt: 'huette/probe', tueftler: 'huette/k6' },
  zufall: { '': 'glockner', wuerfel: 'glockner/k1', urne: 'glockner/k1', galton: 'glockner/k3', nutzen: 'glockner/k4', glocke: 'glockner/k5', sigma: 'glockner/k6', formel: 'glockner/k5' },
  lernzettel: { '': 'huette/probe', t1: 't2/a20', t2: 't2/a21', t3: 't2/a23', t4: 't2/a16', t5: 't2/a17', t6: 't2/a15', t7: 'huette/k2', t8: 'huette/k4', t9: 'huette/k5', blick: 'huette/probe' }
};
const ERK = {
  huette: { '': 'integral', k1: 'integral/summen', k2: 'integral/stammfunktion-symbolisch', k3: 'integral/hauptsatz', k4: 'integral/nullstellen', k5: 'integral/wissenschaft', k6: 'integral/rotationskoerper', n1: 'integral/typ2-speicherteich', n2: 'integral/auto-motorrad', n3: 'integral/akkumulation', n4: 'integral/rotationskoerper' },
  glockner: { '': 'zufall', k1: 'zufall/urne', k2: 'zufall/nutzen', k3: 'zufall/galton', k4: 'zufall/nutzen', k5: 'zufall/glocke', k6: 'zufall/sigma', n1: 'zufall/nutzen', n2: 'zufall/nutzen', n3: 'zufall/sigma', n4: 'zufall/sigma' },
  t2: { '': 'lernzettel', a1: 'integral/akkumulation', a2: 'integral/flaeche-weg', a3: 'integral/wissenschaft', a4: 'integral/bedingungen', a5: 'integral/akkumulation', a6: 'integral/wissenschaft', a7: 'integral/weitere-funktionen', a8: 'integral/typ2-speicherteich', a9: 'integral/auto-motorrad', a10: 'integral/bedingungen', a11: 'integral/weitere-funktionen', a12: 'integral/bedingungen', a13: 'lernzettel/t5', a14: 'lernzettel/t5', a15: 'lernzettel/t6', a16: 'lernzettel/t4', a17: 'lernzettel/t5', a18: 'lernzettel/t5', a19: 'lernzettel/t4', a20: 'lernzettel/t5', a21: 'lernzettel/t2', a22: 'lernzettel/t2', a23: 'lernzettel/t3', a24: 'lernzettel/t2', a25: 'lernzettel/t2', a26: 'lernzettel/t2', a27: 'lernzettel/t2', a28: 'lernzettel/t3' }
};
/* Verzeichnis aller Stationen: [Modul, Sprungziel, Gruppe, Nummer, Titel, Zusatz, Aufgaben] */
const V = [];
X.integral.S.forEach((s, i) => V.push({ m: 'integral', h: s[0], g: 'Teil ' + ROM[s[1]] + ' · ' + X.integral.P[s[1]][1], n: i + 1, t: s[3], z: s[4], p: s[1], q: s[2] }));
X.zufall.forEach(s => s[1] && V.push({ m: 'zufall', h: s[0], g: s[3], n: s[1], t: s[2], z: '', q: s[4] }));
X.lernzettel.forEach(s => V.push({ m: 'lernzettel', h: s[0], g: 'Neun Tafeln', n: s[1], t: s[2].replace(/<[^>]+>/g, ''), z: s[3], v: s[4].map(a => a[0]), q: s[4].map(a => a[1]).join(' ') }));
V.push({ m: 'lernzettel', h: 'blick', g: 'Zum Ausdrucken', n: '', t: 'Auf einen Blick', z: 'Alle Kernsätze und Formeln auf zwei Seiten', q: 'Formelsammlung' });
['huette', 'glockner'].forEach(m => {
  X[m].h.forEach((s, i) => V.push({ m, h: 'k' + (i + 1), g: 'Etappen', n: i + 1, t: s[0].replace('Vertiefung', ''), z: s[1], a: X[m].I[i] }));
  X[m].K.forEach((k, i) => V.push({ m, h: k[0], g: 'Gipfeltouren · Teil 2', n: i + 1, t: k[1], z: k[2], a: X[m].P[i] }));
  if (m === 'huette') V.push({ m, h: 'probe', g: 'Prüfen', n: '', t: 'Probeschularbeit', z: '16 kurze Aufgaben und zwei lange, 32 Punkte', q: 'Schularbeit Test' });
});
const BL = ['Integral · Blatt 1', 'Integral · Blatt 2', 'Ableitungen', 'Ableitungen · Ergänzung', 'Linear und exponentiell', 'Linear und exponentiell · Ergänzung'];
X.t2.forEach(a => V.push({ m: 't2', h: a[0], g: BL[a[4] - 1], n: a[1], t: a[2], z: a[3], a: a[5] }));
const finde = (m, h) => V.find(e => e.m === m && e.h === h);

/* Lernstand: gelesen wird, was die Module selbst speichern */
function stand() {
  const S = { i: new Set(LS.get('om-i3-visited', '').split(',')), z: LS.js('om-nv2-seen', {}), zd: LS.js('om-nv2-done', {}) };
  Object.keys(HK).forEach(m => { S[m] = LS.js(HK[m], {}).done || {}; }); return S;
}
function wie(e, S) {
  if (e.m === 'integral') return S.i.has(e.h) ? [1, 1] : [0, 1];
  if (e.m === 'zufall') return S.z[e.h] ? [1, 1] : [0, 1];
  if (e.v) return [LS.js('omlz-seen-' + e.h, []).filter(k => e.v.includes(k)).length, e.v.length];
  if (e.a) return [e.a.filter(k => S[e.m][k]).length, e.a.length];
  return null;
}
const summe = (L, S) => L.reduce((s, e) => { const w = wie(e, S); return w ? [s[0] + w[0], s[1] + w[1]] : s; }, [0, 0]);

const start = $('#start'), modul = $('#modul'); let fr = $('#fr');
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
  CUR = m; H = h; modul.classList.remove('da'); start.hidden = true; modul.hidden = false; leiste(); ort();
  const css = [...document.querySelectorAll('style')][0].textContent, src = await pack(m); if (nr !== lauf) return;
  const vor = `<script>window.OM8=${JSON.stringify({ m, mode: MODE, th: TH, fz: FZ[FI], fi: FI })};<\/script><style>${css}</style>`;
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(new Blob([src.replace('<head>', () => '<head>' + vor)], { type: 'text/html' }));
  /* Jedes Modul bekommt einen frischen Rahmen, sonst sammeln sich in der Zurück-Taste tote Einträge */
  const neu = fr.cloneNode(); neu.removeAttribute('src'); fr.replaceWith(neu); fr = neu;
  fr.onload = () => { modul.classList.add('da'); try { fr.contentWindow.focus({ preventScroll: true }); } catch (_) { } };
  fr.title = MOD[m].n; fr.src = url + innen(m, h);
}
function zuhause() { lauf++; CUR = null; H = ''; modul.hidden = true; start.hidden = false; const neu = fr.cloneNode(); neu.removeAttribute('src'); fr.replaceWith(neu); fr = neu; document.title = 'Mathematik 8. Klasse · OpenMath'; leiste(); malen(); }
function weg() {
  const q = decodeURIComponent(location.hash.slice(1)), i = q.indexOf('/'), m = i < 0 ? q : q.slice(0, i);
  MOD[m] ? auf(m, i < 0 ? '' : q.slice(i + 1)) : zuhause();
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
});
const basis = (m, h) => m === 'lernzettel' ? h.split('-')[0] : m === 'huette' || m === 'glockner' ? (/^(k\d|n\d|probe)/.exec(h) || [''])[0] : h;
function name(m, h) { const e = finde(m, basis(m, h)); return e ? e.t : ''; }

/* Leiste */
const PF = { u: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>', e: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M8.500 14.500a6 6 0 1 1 7 0c-.700.600-1 1.300-1 2.500h-5c0-1.200-.300-1.900-1-2.500z"/></svg>' };
function leiste() { const m = !!CUR; $('#marke').hidden = m; $('#ansicht').hidden = m && CUR !== 'integral'; $('#ort').hidden = !m; $('#such').hidden = m; if (!m) $('#quer').hidden = true; $$('#ansicht button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === MODE))); modul.classList.toggle('dunkel', TH === 'dark'); }
function ort() {
  if (!CUR) return; const t = name(CUR, H), s = $('#ort span'); s.textContent = ''; const b = document.createElement(t ? 'em' : 'b'); b.textContent = MOD[CUR].n; b.className = t ? 'lang' : ''; s.append(b); if (t) { const c = document.createElement('b'); c.textContent = t; const p = document.createElement('em'); p.className = 'lang'; p.textContent = ' · '; s.append(p, c); }
  document.title = (t ? t + ' · ' : '') + MOD[CUR].n;
  const T = UEB[CUR] || ERK[CUR], z = T[basis(CUR, H)], q = $('#quer'); q.hidden = !z || H === 'probe'; if (z) { q.innerHTML = (UEB[CUR] ? PF.u : PF.e) + '<span></span>'; q.lastChild.textContent = UEB[CUR] ? 'Üben' : 'Erklären'; const [m, h] = z.split('/'); q.title = MOD[m].n + (h ? ': ' + name(m, h) : ''); q.setAttribute('aria-label', q.lastChild.textContent + ', ' + q.title); q.onclick = () => go(z); }
}
$('#heim').onclick = () => { if (location.hash) { history.pushState(null, '', location.pathname + location.search); } zuhause(); };
addEventListener('popstate', () => { if (!location.hash && CUR) zuhause(); });
$$('#ansicht button').forEach(b => b.onclick = () => { if (MODE === b.dataset.m) return; MODE = b.dataset.m; LS.set('om8-mode', MODE); leiste(); if (CUR) { const m = CUR, h = H; CUR = null; auf(m, h); } else malen(); });

/* Startseite */
const bild = $('#bild'), steine = [], teile = X.integral.P.map((p, i) => ({ k: 'i' + (i + 1), l: ROM[i], t: p[1], L: V.filter(e => e.m === 'integral' && e.p === i) })), wege = V.filter(e => e.m === 'zufall').map(e => ({ k: 'z' + e.n, l: e.n, t: e.t, L: [e] }));
[...teile, ...wege].forEach(s => {
  const b = document.createElement('button'), n = document.createElement('span'), t = document.createElement('b'), m = document.createElement('small');
  b.type = 'button'; b.className = 'stein ' + s.k[0]; b.style.left = POS[s.k][0] + '%'; b.style.top = POS[s.k][1] + '%'; b.append(String(s.l)); n.className = 'n'; t.textContent = s.t; n.append(t); if (s.L.length > 1) n.append(m); b.append(n); bild.append(b);
  s.b = b; s.m = m; s.go = () => { const S = stand(), e = s.L.find(e => !wie(e, S)[0]) || s.L[0]; go(e.m + '/' + e.h); }; b.onclick = s.go; steine.push(s);
});
const li = $('#liste');
[['Integralrechnung', teile], ['Wahrscheinlichkeit', wege]].forEach(([t, L]) => { const h = document.createElement('h2'); h.textContent = t; li.append(h); L.forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i></i><span></span><small></small>'; b.children[0].textContent = s.l; b.children[1].textContent = s.t; s.z = b.children[2]; b.onclick = s.go; li.append(b); }); });
function malen() {
  const S = stand(), lehr = MODE === 'L', M = []; let naechst = null;
  steine.forEach(s => { const [d, n] = summe(s.L, S), f = lehr ? 1 : d / n, p = POS[s.k], i = s.k[0] === 'i'; if (!naechst && d < n) naechst = s; s.b.classList.toggle('hell', f === 1); s.m.textContent = lehr || !d ? n + ' Stationen' : d + ' von ' + n; if (s.z) s.z.textContent = lehr ? '' : n > 1 ? d + ' von ' + n : d ? 'angesehen' : ''; s.b.setAttribute('aria-label', s.t + (n > 1 ? ', ' + d + ' von ' + n + ' Stationen angesehen' : d ? ', angesehen' : '')); if (f) M.push(`radial-gradient(${i ? '6.3% 4.2%' : '4.9% 4.1%'} at ${p[0]}% ${p[1] + (i ? .4 : 1)}%,rgba(0,0,0,${(f === 1 ? 1 : .12 + .4 * f).toFixed(2)}) 82%,transparent 100%)`); });
  /* Die Glocke füllt sich mit dem ganzen Jahr: Stationen und gelöste Aufgaben */
  const [d, n] = summe(V, S), q = lehr ? 1 : Math.sqrt(d / n); if (q) { const a = POS.gl[0] - 1, b = POS.gr[0] + 1, x = a + (b - a) * q; M.push(`linear-gradient(90deg,#000 ${x - .4}%,transparent ${x + .4}%) 0 0/100% ${POS.gl[1] + 1.4}% no-repeat`); if (q > .97) M.push(`radial-gradient(26% 12% at 50% ${POS.gl[1] + 12}%,#000 60%,transparent)`); }
  const hell = $('#hell'); hell.style.webkitMask = hell.style.mask = M.length ? M.join(',') : 'linear-gradient(transparent,transparent)';
  const L = LS.js('om8-last-' + MODE, null), los = $('#los'), ok = L && MOD[L.m]; let ziel, t1, t2;
  if (ok) { ziel = L.m + '/' + L.h; t1 = lehr ? 'Weiter unterrichten' : 'Weiterlernen'; t2 = MOD[L.m].n + (L.t ? ': ' + L.t : ''); } else { const e = (naechst || steine[0]).L[0]; ziel = e.m + '/' + e.h; t1 = summe(V, S)[0] ? 'Weitergehen' : 'Den ersten Stein nehmen'; t2 = MOD[e.m].n + ': ' + e.t; }
  los.textContent = t1; const k = document.createElement('small'); k.textContent = t2; los.append(k); los.onclick = () => go(ziel);
  steine.forEach(s => s.b.classList.toggle('jetzt', !lehr && (ok ? s.L.some(e => e.m === L.m && e.h === basis(L.m, L.h)) : s === naechst)));
  $$('[data-s]').forEach(e => { const m = e.dataset.s, [a, b] = summe(V.filter(x => x.m === m), S), txt = { huette: 'Aufgaben zum Integral', glockner: 'Aufgaben zur Wahrscheinlichkeit', t2: 'Punkte in 28 langen Aufgaben' }[m]; e.textContent = (lehr || !a ? b + ' ' : a + ' von ' + b + ' ') + txt; });
}
$$('[data-z]').forEach(b => b.onclick = () => go(b.dataset.z));

/* Stationen und Suche */
const st = $('#stat'), sq = $('#sq'), sl = $('#sl'); let TAB = 'integral';
const norm = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/−/g, '-');
Object.keys(MOD).forEach(m => { const b = document.createElement('button'); b.type = 'button'; b.dataset.m = m; b.textContent = MOD[m].kurz; b.onclick = () => { TAB = m; sq.value = ''; zeig(); }; $('#reiter').append(b); });
function zeile(e, S, mitModul) {
  const b = document.createElement('button'), i = document.createElement('i'), t = document.createElement('span'), s = document.createElement('small'), w = document.createElement('span'), q = wie(e, S);
  b.type = 'button'; i.textContent = e.n; t.append(e.t); s.textContent = mitModul ? MOD[e.m].n + ' · ' + e.g : e.z; if (s.textContent) t.append(s); w.className = 'st'; if (q && MODE === 'S') { w.textContent = q[1] === 1 ? (q[0] ? 'angesehen' : '') : q[0] ? q[0] + ' / ' + q[1] : ''; w.classList.toggle('voll', q[0] === q[1]); }
  b.append(i, t, w); if (CUR === e.m && basis(CUR, H) === e.h) b.setAttribute('aria-current', 'true'); b.onclick = () => { st.close(); go(e.m + '/' + e.h); }; return b;
}
function zeig() {
  const S = stand(), w = norm(sq.value).split(/\s+/).filter(Boolean); sl.textContent = ''; $$('#reiter button').forEach(b => b.setAttribute('aria-pressed', String(!w.length && b.dataset.m === TAB)));
  if (w.length) { const T = V.map(e => { const a = norm(e.t), b = norm([e.t, e.z, e.q || '', e.g, MOD[e.m].n].join(' ')); return w.every(x => b.includes(x)) ? [e, w.reduce((s, x) => s + (a.startsWith(x) ? 3 : a.includes(x) ? 2 : 0), 0)] : null; }).filter(Boolean).sort((a, b) => b[1] - a[1]).slice(0, 30); if (!T.length) { const p = document.createElement('p'); p.textContent = `Zu „${sq.value.trim()}“ gibt es hier keine Station. Versuch ein kürzeres Wort.`; sl.append(p); } T.forEach(([e]) => sl.append(zeile(e, S, true))); return; }
  const u = document.createElement('button'); u.type = 'button'; u.innerHTML = '<i></i><span></span>'; u.lastChild.textContent = 'Überblick ' + MOD[TAB].n; u.onclick = () => { st.close(); go(TAB); }; sl.append(u);
  let g = null; V.filter(e => e.m === TAB).forEach(e => { if (e.g !== g) { g = e.g; const h = document.createElement('h3'); h.textContent = g; sl.append(h); } sl.append(zeile(e, S)); });
  const c = $('[aria-current]', sl); sl.scrollTop = 0; if (c) c.scrollIntoView({ block: 'center' });
}
function statAuf(suche) { TAB = CUR || TAB; sq.value = ''; if (!st.open) st.showModal(); zeig(); if (suche) sq.focus(); else $('#sx').focus(); }
sq.oninput = zeig; $('#sx').onclick = () => st.close(); $('#ort').onclick = () => statAuf(); $('#such').onclick = () => statAuf(true);
sq.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const b = $('button', sl); if (b && sq.value.trim()) b.click(); } };
addEventListener('keydown', e => { if (e.key === '/' && !document.querySelector('dialog[open]')) { e.preventDefault(); statAuf(true); } });

/* Einstellungen: gelten in allen Modulen */
const ein = $('#ein'); $('#rad').onclick = () => { setz(); ein.showModal(); };
function setz() { $('#fw').textContent = Math.round(FZ[FI] * 100) + ' %'; $('#fm').disabled = FI === 0; $('#fp').disabled = FI === FZ.length - 1; $$('#farbe button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === TH))); $('#voll').textContent = document.fullscreenElement ? 'Beenden' : 'Einschalten'; }
const schrift = d => { FI = Math.max(0, Math.min(FZ.length - 1, FI + d)); LS.set('om-fz', FI); setz(); sag({ fz: FZ[FI], fi: FI }); };
$('#fm').onclick = () => schrift(-1); $('#fp').onclick = () => schrift(1);
$$('#farbe button').forEach(b => b.onclick = () => { TH = b.dataset.t; LS.set('om-theme', TH); setz(); leiste(); sag({ th: TH }); });
$('#vollz').hidden = !document.fullscreenEnabled; $('#voll').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); }; addEventListener('fullscreenchange', setz);
const lo = $('#loesch'); lo.onclick = () => {
  if (!lo.dataset.ja) { lo.dataset.ja = 1; lo.textContent = 'Wirklich alles löschen?'; setTimeout(() => { delete lo.dataset.ja; lo.textContent = 'Löschen'; }, 4000); return; }
  try { Object.keys(localStorage).filter(k => /^(om-nv2-|om-i3-|omlz-|om-huettentour-8-|om-glocknerrunde-8-|om-integral-t2-|om-probesa8-|om8-last)/.test(k) && !/(theme|fz|-z|mode)$/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (_) { }
  delete lo.dataset.ja; lo.textContent = 'Löschen'; ein.close(); if (location.hash) history.replaceState(null, '', location.pathname + location.search); zuhause();
};
[st, ein].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
addEventListener('pageshow', e => { if (e.persisted && !CUR) malen(); });
if (!('DecompressionStream' in window)) $('.rede p').textContent = 'Dieser Browser ist zu alt für die Module. Bitte Safari oder Chrome aktualisieren.';
weg();
})();
