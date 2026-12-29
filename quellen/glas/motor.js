'use strict';
/* Bühne der Integralstationen: links Graph oder Aufgabenblatt, rechts das Glas.
   Eine Station besteht aus Ansichten (siehe station-N.js). Eine Ansicht liefert:
   an() Anfangszustand in S · formel() Schreibweise oben · bild() Graph · glas() Marken und Schichten · fuss() Knöpfe und Satz */
const $ = s => document.querySelector(s), NS = 'http://www.w3.org/2000/svg', ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LEHR = (window.OM8 || {}).mode === 'L';
const LS = { js(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (_) { return {}; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { } } };
const klemm = (v, a, b) => Math.max(a, Math.min(b, v)), rund = (v, s) => Math.round(Math.round(v / s) * s * 1e6) / 1e6;
const nf = new Intl.NumberFormat('de-AT', { maximumFractionDigits: 2, useGrouping: false });
const zahl = (v, st = 1) => { const p = 10 ** st; v = Math.round(v * p + (v < 0 ? -1e-9 : 1e-9)) / p; return nf.format(v || 0).replace('-', '−'); };
const mische = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[L[i], L[j]] = [L[j], L[i]]; } return L; };

/* ---------- Funktionen: z(t) mit exakter Stammfunktion Z(t) ---------- */
const poly = (...c) => ({ z: t => c.reduceRight((s, k) => s * t + k, 0), Z: t => c.reduceRight((s, k, i) => s * t + k / (i + 1), 0) * t });
const zug = p => { /* Streckenzug durch die Punkte [t, z] */ const z = t => { let i = 1; while (i < p.length - 1 && t > p[i][0]) i++; const [a, u] = p[i - 1], [b, v] = p[i]; return u + (v - u) * (t - a) / (b - a); }; return { z, Z: t => { let s = 0; for (let i = 1; i < p.length; i++) { const a = p[i - 1][0], b = Math.min(t, p[i][0]); if (b > a) s += (p[i - 1][1] + z(b)) / 2 * (b - a); } return s; } }; };
const menge = (f, a, b) => f.Z(b) - f.Z(a);
/* Zwischen ganzen Minuten fließen halbe oder ganze Liter */
const BOGEN = poly(1 / 6, 3, -.5), WECHSEL = poly(35 / 6, -4, .5), RAMPE = poly(0, 1), GLEICH = poly(2);
function teile(f, a, b) { let h = 0, r = 0; const n = 2400; for (let i = 0; i < n; i++) { const m = menge(f, a + (b - a) * i / n, a + (b - a) * (i + 1) / n); m > 0 ? h += m : r -= m; } return [h, r]; }

/* ---------- Schreibweise ---------- */
const INT = (a, b, kern = '<i>z</i>(<i>t</i>) d<i>t</i>', rest = '', kl = '') => `<span class="int ${kl}"><span class="z">∫</span><span class="gz"><span>${b}</span><span>${a}</span></span><span>${kern}</span>${rest}</span>`;
const GRL = t => t.toFixed(1).replace('.', ','); /* obere Grenze, solange das Wasser läuft: wandert mit der Zeit mit */
const M = t => `<span class="m">${t}</span>`, BR = (z, n) => `<span class="br"><span>${z}</span><span>${n}</span></span>`;
const ERG = (v, e = 'Liter', st = 1) => `<span class="w${v < -.04 ? ' neg' : ''}">= <b>${typeof v === 'number' ? zahl(v, st) : v}</b> <b class="e">${e}</b></span>`;

/* ---------- Graph ---------- */
const g = $('#g'); let S = {}, V = null, STN = null, GR = [], NR = '';
const el = (n, a, p = g) => { const e = document.createElementNS(NS, n); for (const k in a) k === 'x_' ? e.textContent = a[k] : e.setAttribute(k, a[k]); p.append(e); return e; };
const farben = p => { const d = el('defs', {}, p); [['wp', '#5FB3C6', '#1C7F98'], ['wn', '#C2495E', '#8E2436'], ['wg', '#F6CB6B', '#D9962B']].forEach(([id, a, b]) => { const q = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, d); el('stop', { offset: 0, 'stop-color': a, 'stop-opacity': .84 }, q); el('stop', { offset: 1, 'stop-color': b, 'stop-opacity': .92 }, q); }); };
/* am Handy ist der Graph rund 280 px breit: Ränder schmäler, damit die Einheiten breit genug zum Ziehen bleiben */
const eng = (r, W, p) => p !== g || W > 340 ? r : [r[0] === 58 ? 40 : r[0], r[1], r[2] === W - 26 ? W - 12 : r[2], r[3]];
/* Koordinatensystem im Rechteck r = [links, oben, rechts, unten] */
function koord(o, p = g) {
  const [x0, x1] = o.x, [y0, y1] = o.y, W = p.clientWidth || 290, H = p.clientHeight || 200, r = eng(o.r || [58, W < 600 ? 92 : 128, W - 26, H - 56], W, p), q = o.rand == null ? .25 : o.rand, kx = (r[2] - r[0]) / (x1 - x0 + q), ky = (r[3] - r[1]) / (y1 - y0);
  const K = { X: t => r[0] + (t - x0) * kx, Y: v => r[3] - (v - y0) * ky, tx: x => (x - r[0]) / kx + x0, ty: y => (r[3] - y) / ky + y0, kx, ky, x0, x1, y0, y1, r, p, W, H };
  let xs = o.xs || 1; if (o.glocke && o.xs && kx * xs < 31) xs *= 2; const ys = o.glocke ? 1e9 : o.ys || (ky < 17 ? 2 : 1), nl = klemm(0, y0, y1), T = (x, y, t, a) => el('text', { x, y, 'text-anchor': a, x_: String(t).replace('-', '−').replace('.', ',') }, p);
  for (let t = o.xs === 0 ? x1 + 1 : Math.ceil(x0 / xs) * xs; t <= x1 + 1e-9; t = rund(t + xs, .001)) { el('line', { x1: K.X(t), x2: K.X(t), y1: r[1], y2: r[3], class: 'gr' }, p); if (t || x0 < 0 && y0 >= 0) if (!(o.xl2 && t !== 0 && t % o.xl2)) T(K.X(t), (o.xu ? r[3] : K.Y(nl)) + 21, t, 'middle'); }
  for (let v = Math.ceil(y0 / ys) * ys; v <= y1 + 1e-9; v = rund(v + ys, .001)) { el('line', { x1: r[0], x2: r[2], y1: K.Y(v), y2: K.Y(v), class: 'gr' }, p); if (v || y0 < 0 && x0 >= 0) if (v < y1 || o.ganz) T(K.X(klemm(0, x0, x1)) - (W <= 340 ? 5 : 9), K.Y(v) + 5, v, 'end'); }
  if (y0 >= 0 && x0 >= 0 && !o.glocke) T(r[0] - 9, K.Y(0) + 21, '0', 'end');
  K.achsen = () => { el('line', { x1: r[0], x2: r[2], y1: K.Y(nl), y2: K.Y(nl), class: 'ax' }, p); if (o.glocke) return; const x = K.X(klemm(0, x0, x1)); el('line', { x1: x, x2: x, y1: r[1], y2: r[3], class: 'ax' }, p); };
  if (o.xl) T((r[0] + r[2]) / 2, o.xy || H - 10, o.xl, 'middle'); if (o.yl) { const m = (r[1] + r[3]) / 2, x = p === g && W <= 340 ? 12 : 17, t = T(x, m, r[3] - r[1] < 250 && o.yk || o.yl, 'middle'); t.setAttribute('transform', `rotate(-90 ${x} ${m})`); }
  return K;
}
const kurve = (K, f, a = K.x0, b = K.x1, c = 'kv') => { let d = '', an = 0; const n = 240, m = (K.y1 - K.y0) * .02; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n, v = f(t); if (v > K.y1 + m || v < K.y0 - m || isNaN(v)) { an = 0; continue; } d += (an ? 'L' : 'M') + K.X(t).toFixed(1) + ' ' + K.Y(v).toFixed(1); an = 1; } return el('path', { d, class: c }, K.p); };
const zwischen = (K, f, h, a, b, fill, m = Math.max) => { if (b <= a) return; const n = 120, A = [], B = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n, u = h(t), v = m === Math.max ? Math.max(f(t), u) : Math.min(f(t), u); A.push(K.X(t).toFixed(1) + ' ' + K.Y(v).toFixed(1)); B.unshift(K.X(t).toFixed(1) + ' ' + K.Y(u).toFixed(1)); } return el('path', { d: 'M' + A.concat(B).join('L') + 'Z', fill }, K.p); };
const flaeche = (K, f, a, b) => { zwischen(K, f, () => 0, a, b, 'url(#wp)'); if (K.y0 < 0) zwischen(K, f, () => 0, a, b, 'url(#wn)', Math.min); };
const kasten = (K, a, b, u, o, fill, x = {}) => el('rect', Object.assign({ x: K.X(a), width: Math.max(0, K.X(b) - K.X(a)), y: K.Y(o), height: Math.max(0, K.Y(u) - K.Y(o)), fill }, x), K.p);
const punkt = (K, t, v, f = '#B87412', r = 10) => { if (lauf && t === S.t && K.p === g) lauf.K = K; return el('circle', { cx: K.X(t), cy: K.Y(v), r, fill: f, stroke: '#fff', 'stroke-width': 3 }, K.p); };
const senk = (K, t, a, b, x = {}) => el('line', Object.assign({ x1: K.X(t), x2: K.X(t), y1: K.Y(a), y2: K.Y(b), stroke: 'var(--tinte)', 'stroke-width': 2.5 }, x), K.p);
function schild(x, y, t, W = g.clientWidth, f = '#5E3A05') { const q = el('g', {}), w0 = document.createElementNS(NS, 'rect'); q.append(w0); const tx = el('text', { x: 0, y: 6, 'text-anchor': 'middle', style: 'fill:#fff;font-size:17px;font-weight:700', x_: t }, q), w = tx.getComputedTextLength() + 24; for (const [k, v] of Object.entries({ x: -w / 2, y: -17, width: w, height: 34, rx: 10, fill: f })) w0.setAttribute(k, v); q.setAttribute('transform', `translate(${klemm(x, w / 2 + 6, W - w / 2 - 6)} ${Math.max(y, 24)})`); return q; }
const literkasten = (K, t, v) => { if (K.W < 600) return; kasten(K, t, t + 1, v, v + 1, '#F6DFA9', { stroke: '#B87412', 'stroke-width': 2, rx: 6 }); el('text', { x: K.X(t + .5), y: K.Y(v + .5) + 5, 'text-anchor': 'middle', style: 'fill:#6B4207;font-weight:800', x_: '1 Liter' }); };
/* Ziehbarer Griff. o: k Schlüssel, t Beschriftung, x y Pixel, xy Bewegungsrichtungen, wert, name, zieh(x, y), taste(richtung) */
function griff(o) {
  let q = el('g', { transform: `translate(${o.x} ${o.y})`, tabindex: o.fest ? -1 : 0, role: 'slider', 'aria-label': o.name || o.t, 'aria-valuenow': o.wert, 'aria-valuetext': zahl(o.wert || 0), 'data-g': o.k, style: o.fest ? 'cursor:default' : '' });
  if (!o.fest) { GR.push(o); q.onkeydown = e => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (s) { e.preventDefault(); o.taste(s, /Up|Down/.test(e.key)); g.querySelector(`[data-g="${o.k}"]`)?.focus(); } }; }
  const kl = g.clientWidth <= 340 ? .8 : 1; el('circle', { r: 30, fill: 'transparent' }, q); const q0 = q; q = el('g', { transform: `scale(${kl})` }, q0); el('circle', { r: 22, fill: o.fest ? '#6F858C' : 'var(--tinte)', stroke: 'var(--karte)', 'stroke-width': 3 }, q);
  const pf = { x: ['M-41 0l12-10v20z', 'M41 0l-12-10v20z'], y: ['M0-41l-10 12h20z', 'M0 41l-10-12h20z'] }; if (!o.fest) (o.xy || 'x').split('').forEach(a => pf[a].forEach(d => el('path', { d, fill: 'var(--tinte)' }, q)));
  if (o.t) el('text', { y: 8, 'text-anchor': 'middle', class: 'i', x_: o.t }, q); return q0;
}
const griffAb = (K, k, wert, zieh, o = {}) => { const s = o.s || 1; senk(K, wert, K.y0, K.y1, o.fest ? { 'stroke-dasharray': '3 7', opacity: .6 } : {}); return griff(Object.assign({ k, t: k, x: K.X(wert), y: o.y == null ? K.r[3] - 36 : o.y, wert, name: k === 'a' ? 'untere Grenze' : k === 'b' ? 'obere Grenze' : 'Marke', zieh: x => zieh(rund(K.tx(x), s)), taste: r => zieh(rund(wert + r * s, s)) }, o)); };
let GZ = null, zug0 = null, ZW = null; /* ZW: zwei Griffe liegen aufeinander, die Richtung entscheidet */
const stelle = e => { const r = g.getBoundingClientRect(); return [(e.clientX - r.left) * g.clientWidth / r.width, (e.clientY - r.top) * g.clientHeight / r.height]; };
/* Zurückspulen: Solange Wasser läuft, hält ein Finger im Graphen die Zeit an und verschiebt sie */
const spule = x => { const o = lauf; S.t = klemm(o.K.tx(x), Math.min(o.a, o.b), Math.max(o.a, o.b)); stand = soll = o.hoehe(S.t); malen(); frisch = true; };
g.addEventListener('pointerdown', e => {
  const [x, y] = stelle(e), t = e.target.closest('[data-g]');
  if (lauf) { if (lauf.frei && t) { lauf = null; S.t = null; neu(); } else { if (!lauf.K || ruhig) return; g.setPointerCapture(e.pointerId); lauf.halt = lauf.zieht = 1; spule(x); return fuss(); } }
  if (!GR.length && !V.tipp) return; let o = t && GR.find(q => q.k === t.dataset.g); if (!o && V.tipp) { zug0 = 'tipp'; g.setPointerCapture(e.pointerId); return V.tipp(x, y, true); }
  o = o || GR.slice().sort((a, b) => Math.hypot(a.x - x, a.xy === 'xy' || a.xy === 'y' ? a.y - y : 0) - Math.hypot(b.x - x, b.xy === 'xy' || b.xy === 'y' ? b.y - y : 0))[0]; g.setPointerCapture(e.pointerId);
  if (!o.xy && GR.some(q => q !== o && !q.xy && Math.abs(q.x - o.x) < 2)) { ZW = { x, L: GR.filter(q => !q.xy && Math.abs(q.x - o.x) < 2) }; return; }
  GZ = o.k; if (!t) o.zieh(x, y);
});
g.addEventListener('pointermove', e => {
  if (lauf) { if (lauf.zieht) spule(stelle(e)[0]); return; } if (zug0) return V.tipp && V.tipp(...stelle(e));
  if (ZW) { const d = stelle(e)[0] - ZW.x; if (Math.abs(d) < 5) return; GZ = (d > 0 ? ZW.L[ZW.L.length - 1] : ZW.L[0]).k; ZW = null; }
  if (!GZ) return; const o = GR.find(q => q.k === GZ); if (o) o.zieh(...stelle(e));
});
['pointerup', 'pointercancel'].forEach(n => g.addEventListener(n, () => { if (lauf && lauf.zieht) { lauf.zieht = 0; return fuss(); } const w = GZ, z = zug0; GZ = zug0 = ZW = null; if (z && V.tippEnde) V.tippEnde(); if (w && V.los) V.los(w); }));

/* Rollen: Passt eine Ansicht nicht auf den Schirm, rollt die Seite auch vom Graphen aus. Nur auf Griffen und beim Ziehen bleibt sie stehen */
g.addEventListener('touchstart', e => { if (e.target.closest('[data-g],[role=slider]')) e.preventDefault(); }, { passive: false });
const rollt = () => { const d = document.scrollingElement; $('#s').classList.toggle('rollt', d.scrollHeight > innerHeight + 4); };

/* ---------- Glas: drei gerenderte Bilder, dazwischen beliebiger Wasserstand ---------- */
const PT = /*PUNKTE*/, BILD = /*BILDER*/;
const cv = $('#c'), x = cv.getContext('2d'), BI = {}, L = 20, BW = 800, BH = 1280, py = l => (PT.null[1] + (PT.voll[1] - PT.null[1]) * l / L) * BH, ex = (PT.rechts[0] - PT.links[0]) * BW / 2, ey = (PT.vorn[1] - PT.null[1]) * BH, mx = PT.null[0] * BW;
let stand = 0, soll = 0, strahl = 0, streif = null, wellen = 0, GL = { k: 1, oy: 0 }, dunkel = document.documentElement.dataset.theme === 'dark';
const QUER = () => innerWidth >= 900 && innerWidth >= innerHeight;
function holen() { const B = BILD[dunkel ? 'nacht' : 'tag'] || BILD.tag; return Promise.all(['leer', 'halb', 'voll'].map(n => new Promise(r => { const i = new Image(); i.onload = () => { BI[n] = i; r(); }; i.onerror = r; i.src = B[n]; }))).then(() => { const h = 84, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = BW; c.height = h; q.drawImage(BI.halb, 0, py(10) - h / 2, BW, h, 0, 0, BW, h); q.globalCompositeOperation = 'destination-in'; const v = q.createLinearGradient(0, 0, 0, h);[[0, 'transparent'], [.12, '#000'], [.86, '#000'], [1, 'transparent']].forEach(s => v.addColorStop(...s)); q.fillStyle = v; q.fillRect(0, 0, BW, h); streif = c; frisch = true; }); }
/* Höhe eines Wasserstands im Graphen, damit Kurve und Wasserspiegel auf einer Linie liegen */
const glasY = l => { const a = cv.getBoundingClientRect(), b = g.getBoundingClientRect(), z = b.height / g.clientHeight || 1; return (a.top - b.top) / z + GL.oy + py(l) * GL.k; };
function masse() { const W = cv.clientWidth, H = cv.clientHeight, hoch = !QUER(), schm = hoch && W < 260, y0 = hoch ? .06 * BH : 0, si = hoch ? .94 * BH : BH * .985, k = hoch ? Math.min(H / (si - y0 + 10), W / (schm ? 385 : 500)) : Math.min(H / si, (W - 62) / 690); GL = { W, H, k, schm, ox: hoch ? W / 2 - mx * k : W - BW * k, oy: H - (si + (hoch ? 10 : 0)) * k }; }
const glasBild = () => S.fluss != null ? { skala: '-', ein: 0, aus: 0, marken: [[10, 'Ziel', '#A3243B'], [S.fluss, 'du']] } : V && V.glas ? V.glas() : {};
function wasser() {
  if (KISTE && kistbar(glasBild())) return kiste(glasBild()); masse(); const { W, H, k, ox, oy } = GL, D = Math.min(2, (devicePixelRatio || 1) * (cv.getBoundingClientRect().height / (H || 1) || 1)); if (!W || !streif) return; if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = dunkel ? '#052935' : '#F4E3C9'; x.fillRect(0, 0, cv.width, cv.height); x.setTransform(D * k, 0, 0, D * k, D * ox, D * oy); x.imageSmoothingQuality = 'high';
  /* Hintergrund nach allen Seiten verlängern, damit kein Rand des Bildes zu sehen ist */ if (oy > 1) { x.drawImage(BI.leer, 0, 0, BW, 3, 0, -6000, BW, 6003); x.drawImage(BI.leer, 0, 0, 40, 3, -4000, -6000, 4040, 6003); x.drawImage(BI.leer, BW - 30, 0, 30, 3, BW - 30, -6000, 4000, 6003); } x.drawImage(BI.leer, 0, 0, 40, BH, -4000, 0, 4040, BH); x.drawImage(BI.leer, BW - 30, 0, 30, BH, BW - 30, 0, 4000, BH); x.drawImage(BI.leer, 0, 0); const y = py(stand), G = glasBild();
  if (stand > .01) { x.save(); x.globalAlpha = Math.min(1, stand / .25); x.beginPath(); x.rect(mx - ex - 14, 0, 2 * ex + 28, py(0)); x.ellipse(mx, py(0), ex + 14, ey + 12, 0, 0, Math.PI); x.clip(); const t = y + 30; if (t < BH) x.drawImage(BI.voll, 0, t, BW, BH - t, 0, t, BW, BH - t); x.drawImage(streif, 0, y - 42); x.restore(); }
  (G.baender || []).forEach(([a, b, f]) => { const o = py(b), u = py(a); x.fillStyle = f; x.beginPath(); x.ellipse(mx, o, ex - 2, ey, 0, Math.PI, 0, true); x.lineTo(mx + ex - 2, u); x.ellipse(mx, u, ex - 2, ey, 0, 0, Math.PI); x.closePath(); x.fill(); });
  const sk = G.skala || 'l', leer = dunkel ? 'rgba(220,236,240,.66)' : 'rgba(16,48,58,.62)'; x.textBaseline = 'middle'; x.textAlign = 'left';
  if (sk !== '-') for (let l = 0; l <= L; l++) { const gr = l % 5 === 0, w = gr ? 44 : 20, yy = py(l) + ey * .55; x.strokeStyle = l <= stand ? 'rgba(255,255,255,.95)' : leer; x.lineWidth = gr ? 4 : 2.4; x.beginPath(); x.moveTo(mx - ex + 26, yy); x.lineTo(mx - ex + 26 + w, yy); x.stroke(); if (gr) { x.font = GL.schm ? `700 ${W < 130 ? 44 : 34}px H,sans-serif` : '700 27px H,sans-serif'; x.fillStyle = x.strokeStyle; x.fillText(sk === '%' ? l * 5 + (l === 20 ? ' %' : '') : l === 20 ? '20 ' + sk : l, mx - ex + 82, yy + 1); } }
  /* Ringe um das Glas. Liegen zwei zu nah, rückt das obere Schild hinauf */
  const R = (G.marken || []).slice().sort((a, b) => a[0] - b[0]); let vor = 1e9, links = 1e9; const fs0 = GL.schm ? (W < 130 ? 13.5 : 16.5) / k : klemm(17 / k, 28, 40), pl = GL.schm ? W / k - 8 : 1e9;
  R.forEach(([l, t, f = '#10303A']) => { const yy = py(l), c = dunkel && f === '#10303A' ? '#DCEBEF' : f; x.strokeStyle = c; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.ellipse(mx, yy, ex + 13, ey + 2, 0, 0, Math.PI); x.stroke(); x.lineCap = 'butt'; if (!t) return; let fs = fs0; x.font = `800 ${fs}px H,sans-serif`; if (x.measureText(t).width + fs * .7 > pl) { fs *= pl / (x.measureText(t).width + fs * .7); x.font = `800 ${fs}px H,sans-serif`; } const h = fs * 1.75, w = x.measureText(t).width + fs * (GL.schm ? .7 : 1), sy = Math.min(yy, vor - h - 5), sx = Math.min(mx + ex + 10, (W - ox) / k - w - (GL.schm ? 4 : 8)); vor = sy; links = Math.min(links, sx); x.fillStyle = c; x.beginPath(); x.roundRect(sx, sy - h / 2, w, h, 14); x.fill(); x.fillStyle = c === '#DCEBEF' ? '#10303A' : '#fff'; x.fillText(t, sx + fs * (GL.schm ? .35 : .5), sy + 2); });
  if (G.griff != null) { const yy = py(G.griff), gx = Math.min(mx, links - 44); /* am Handy links neben die Schilder */ x.fillStyle = dunkel ? '#EAF1F2' : '#10303A'; x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.arc(gx, yy + ey, 38, 0, 7); x.fill(); x.stroke(); x.fillStyle = dunkel ? '#10303A' : '#fff'; x.beginPath(); x.moveTo(gx, yy + ey - 25); x.lineTo(gx - 14, yy + ey - 6); x.lineTo(gx + 14, yy + ey - 6); x.moveTo(gx, yy + ey + 25); x.lineTo(gx - 14, yy + ey + 6); x.lineTo(gx + 14, yy + ey + 6); x.fill(); }
  const strahlen = (px, a, b, br, zit) => { const w = 7 + br * 5.2, q = x.createLinearGradient(px - w / 2, 0, px + w / 2, 0);[[0, 'rgba(10,92,112,.85)'], [.3, 'rgba(190,232,238,.92)'], [.55, 'rgba(48,140,162,.8)'], [1, 'rgba(8,80,98,.9)']].forEach(s => q.addColorStop(...s)); x.fillStyle = q; x.beginPath(); const n = 26, R = []; for (let i = 0; i <= n; i++) { const yy = a + (b - a) * i / n, s = w / 2 * (1 - .22 * i / n) + Math.sin(i * .9 - zit * 22) * Math.min(1.6, w * .06); x[i ? 'lineTo' : 'moveTo'](px - s, yy); R.push([px + s, yy]); } R.reverse().forEach(p => x.lineTo(...p)); x.closePath(); x.fill(); };
  const ein = G.ein == null ? strahl : G.ein, aus = G.aus == null ? -strahl : G.aus;
  if (ein > .03) { strahlen(mx, PT.hahn[1] * BH - 6, y + 4, Math.min(ein, 9), wellen); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 2.5; for (let i = 0; i < 3; i++) { let q = (Math.abs(wellen) * 1.5 + i / 3) % 1; if (wellen < 0) q = 1 - q; x.globalAlpha = (1 - q) * .9; x.beginPath(); x.ellipse(mx, y + 2, 14 + q * ex * .7, (14 + q * ex * .7) * ey / ex, 0, 0, 7); x.stroke(); } x.globalAlpha = 1; }
  if (aus > .03) strahlen(PT.ablass[0] * BW, PT.ablass[1] * BH - 4, PT.gully[1] * BH, Math.min(aus, 7), wellen);
  if (G.tuch) { const o = py(20) - 95, u = py(0) + ey + 6, w = ex + 30, q = x.createLinearGradient(mx - w, 0, mx + w, 0); [[0, '#7D1A2E'], [.18, '#B23A50'], [.34, '#8C2036'], [.52, '#BC4459'], [.7, '#8C2036'], [.86, '#A93348'], [1, '#741729']].forEach(z => q.addColorStop(...z)); x.fillStyle = q; x.beginPath(); x.moveTo(mx - w + 18, o + 20); x.quadraticCurveTo(mx, o - 22, mx + w - 18, o + 20); x.lineTo(mx + w, u); for (let i = 0; i < 8; i++) { const a = mx + w - (i + .5) * w / 4, b = mx + w - (i + 1) * w / 4; x.quadraticCurveTo(a, u + (i % 2 ? 4 : 26), b, u); } x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.92)'; x.font = '800 150px H,sans-serif'; x.textAlign = 'center'; x.fillText('?', mx, (o + u) / 2); x.textAlign = 'left'; }
  cv.setAttribute('aria-label', G.tuch ? 'Glasgefäß unter einem Tuch' : sk === '%' ? `Glasgefäß, ${zahl(stand * 5)} Prozent` : `Glasgefäß, ${zahl(stand)} ${sk === 'l' ? 'Liter' : ''}`);
}
/* Dieselbe Zahl als Kiste mit 100 Flaschen: „37 von 100“. Tippen zieht eine zufällige Kiste */
let KISTE = LS.js('om8g-ein').kiste || 0, KI = null, ZUF = null; const kistbar = G => G.skala === '%' && !G.nurGlas;
function kiste(G) {
  const W = cv.clientWidth, H = cv.clientHeight, D = Math.min(2, devicePixelRatio || 1); if (!W) return; if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
  const hoch = !QUER(), li = hoch ? 12 : 84, br = W - li - 16, a = Math.min(br, H - (hoch ? 70 : 190)), x0 = li + (br - a) / 2, y0 = hoch ? 8 : Math.max(74, (H - a) / 2 - 30), z = a / 10, T = dunkel ? '#EAF1F2' : '#10303A', p = stand / 20, voll = ZUF ? 0 : stand * 5;
  x.setTransform(D, 0, 0, D, 0, 0); const v = x.createLinearGradient(0, 0, 0, H); [[0, dunkel ? '#04232F' : '#F3DFC1'], [1, dunkel ? '#0A2F3E' : '#F7EBD9']].forEach(q => v.addColorStop(...q)); x.fillStyle = v; x.fillRect(0, 0, W, H);
  x.fillStyle = dunkel ? '#5A3B12' : '#C58A3A'; x.beginPath(); x.roundRect(x0 - 9, y0 - 9, a + 18, a + 18, 10); x.fill(); x.fillStyle = dunkel ? '#0C3341' : '#FFF6E6'; x.fillRect(x0, y0, a, a);
  for (let i = 0; i < 100; i++) { const cx = x0 + (i % 10 + .5) * z, u = y0 + a - Math.floor(i / 10) * z - z * .1, h = z * .8, b = z * .46, f = ZUF ? +ZUF.L[i] : klemm(voll - i, 0, 1), form = () => { x.beginPath(); x.moveTo(cx - b / 2, u); x.lineTo(cx - b / 2, u - h * .55); x.quadraticCurveTo(cx - b / 2, u - h * .7, cx - b * .2, u - h * .76); x.lineTo(cx - b * .2, u - h); x.lineTo(cx + b * .2, u - h); x.lineTo(cx + b * .2, u - h * .76); x.quadraticCurveTo(cx + b / 2, u - h * .7, cx + b / 2, u - h * .55); x.lineTo(cx + b / 2, u); x.closePath(); }; form(); x.fillStyle = dunkel ? '#164656' : '#E9DCC4'; x.fill(); if (f > 0) { x.save(); form(); x.clip(); x.fillStyle = ZUF ? '#B87412' : '#1C7F98'; x.fillRect(cx - b, u - h * f, 2 * b, h * f); x.restore(); } }
  const um = (l, f) => { const n = Math.round(l * 5), r = Math.floor(n / 10), s = n % 10; x.strokeStyle = f; x.lineWidth = 4; x.beginPath(); const Y = i => y0 + a - i * z; x.moveTo(x0, Y(r + (s ? 1 : 0))); if (s) { x.lineTo(x0 + s * z, Y(r + 1)); x.lineTo(x0 + s * z, Y(r)); } x.lineTo(x0 + a, Y(r)); x.stroke(); };
  const M_ = (G.marken || []).filter(m => m[2]); M_.forEach(([l, , f]) => um(l, dunkel ? '#F08A9A' : f)); if (G.griff != null && !M_.length) um(G.griff, '#A3243B');
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = T; x.font = `800 ${hoch ? 21 : 26}px H,sans-serif`; const n = ZUF ? ZUF.n : Math.round(voll), my = y0 + a + (hoch ? 36 : 44); x.fillText(`${n} von 100`, x0 + a / 2, my); x.font = '600 15px H,sans-serif'; x.globalAlpha = .8; if (!hoch) x.fillText(ZUF ? `zufällig gezogen, erwartet ${zahl(p * 100)}` : G.griff != null ? 'Zieh die Linie.' : 'Tippen: 100 zufällige Flaschen', x0 + a / 2, my + 24); x.globalAlpha = 1; x.textAlign = 'left';
  KI = { x0, y0, a, z }; cv.setAttribute('aria-label', `Kiste, ${n} von 100 Flaschen`);
}
function ziehKiste() { const p = stand / 20, L = Array.from({ length: 100 }, () => Math.random() < p); ZUF = { L, n: L.filter(Boolean).length, bis: performance.now() + 3200 }; frisch = true; }
/* Marke am Glas ziehen */
let GG = false; const lit = e => { const r = cv.getBoundingClientRect(), y = (e.clientY - r.top) * cv.clientHeight / r.height; if (KISTE && KI && kistbar(glasBild())) return klemm(rund((KI.y0 + KI.a - y) / KI.a * 20, 1), 0, 20); return klemm(rund(((y - GL.oy) / GL.k - ey - py(0)) / (py(20) - py(0)) * 20, 1), 0, 20); };
cv.addEventListener('pointerdown', e => { if (lauf) return; if (!V.marke || !V.glas || V.glas().griff == null) { if (KISTE && kistbar(glasBild())) ziehKiste(); return; } GG = true; cv.setPointerCapture(e.pointerId); V.marke(lit(e)); });
cv.addEventListener('pointermove', e => { if (GG && !lauf) V.marke(lit(e)); });['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { GG = false; }));

/* ---------- Ablauf ---------- */
let letzt = 0, lauf = null, frisch = false;
/* Wasser laufen lassen: von a bis b, rate(t) Strahl, hoehe(t) Wasserstand, danach ende() */
function fliess(o) { lauf = Object.assign({ v: Math.max(1.1, Math.abs(o.b - o.a) / 4.2) }, o); if (ruhig) lauf.v = 999; S.t = o.a; stand = soll = o.hoehe(o.a); fuss(); }
function takt(ms) {
  const dt = Math.min(.05, (ms - letzt) / 1000 || 0); letzt = ms; let neu = frisch; frisch = false;
  if (ZUF && ms > ZUF.bis) { ZUF = null; neu = true; }
  if (lauf && lauf.halt) { strahl = lauf.zieht || lauf.halt ? lauf.rate(S.t) : 0; }
  else if (lauf) { const o = lauf, r = o.b < o.a ? -1 : 1; S.t = r > 0 ? Math.min(o.b, S.t + dt * o.v) : Math.max(o.b, S.t - dt * o.v); wellen += dt * r; strahl += (o.rate(S.t) - strahl) * Math.min(1, dt * 14); stand = soll = o.hoehe(S.t); malen(); neu = true; if (S.t === o.b) { lauf = null; S.t = null; o.ende(); } }
  else {
    const s = V && V.strahl ? V.strahl() : 0;
    if (Math.abs(soll - stand) > .004) { stand += (soll - stand) * (ruhig ? 1 : Math.min(1, dt * 8)); neu = true; } else if (stand !== soll) { stand = soll; neu = true; }
    if (Math.abs(s - strahl) > .02) { strahl += (s - strahl) * Math.min(1, dt * 10); neu = true; } else if (strahl !== s) { strahl = s; neu = true; } if (s) { wellen += dt; neu = true; }
    if (S.ani) { S.ani(dt); neu = true; }
  }
  ton(); if (neu) wasser(); requestAnimationFrame(takt);
}
function malen() { if (V.bild) { GR = []; const W = g.clientWidth, H = g.clientHeight; if (W && H) { g.innerHTML = ''; g.setAttribute('viewBox', `0 0 ${W} ${H}`); farben(g); masse(); V.bild(W, H); } } const f = $('#formel'), h = V.formel ? V.formel() : ''; if (f.dataset.h !== h) { f.dataset.h = h; f.innerHTML = h; } }
/* Fuß: { tun, satz, klein }. tun: [Text, Aktion, gesperrt], { wahl } Antworten, { um } Umschalter, { st } Schrittzähler */
/* Weiter: der Reihe nach. Vor dem Check und am Ende der Station zuerst, was übersprungen wurde (wer über „Deine Glocke“ einsteigt, beginnt dann vorn). Am Ende die Fragen von früher, dann die nächste Station */
const naechste = () => {
  const L = STN.v, d = geschafft(NR), i = L.indexOf(V), v = L[i + 1], u = L.slice(0, Math.max(i, 0)).find(q => !d.includes(q.id)), K = reihe(), n = NR === '7' ? 'n1' : K[K.indexOf(NR) + 1], a = v => ({ t: v.t, los: () => zeig(v) }), s = n && { t: STATION[n].t, los: () => geh(n) };
  if (V === TROPFEN) { const o = L.find(q => !d.includes(q.id)); return o ? a(o) : s || a(L[0]); } if (u && (!v || v.id === 'check')) return a(u); if (v) return a(v); const f = faellig().length; return f && TRO ? { t: f === 1 ? 'eine Frage von früher' : f + ' Fragen von früher', los: () => zeig(TROPFEN) } : s;
};
/* Solange Wasser läuft: anhalten. Am Ende einer Ansicht: weiter zur nächsten, „Noch einmal“ daneben */
function wege(F) {
  if (lauf && !ruhig) { const h = lauf.halt; return Object.assign({}, F, { tun: [[h ? 'Weiter laufen' : 'Anhalten', () => { if (!lauf) return; lauf.halt = h ? 0 : 1; fuss(); }, 0, 1]], klein: h && lauf.K ? 'Zieh im Bild nach links und rechts, dann läuft die Zeit vor und zurück.' : F.klein }); }
  const i = (F.tun || []).findIndex(k => k[0] === 'Noch einmal'); const n = naechste(), nm = () => zeig(V, 1), W = n && [`Weiter<small>${n.t}</small>`, n.los];
  if (i < 0) { if (S.ende && n && !(F.tun || []).some(k => /^Weiter|^Neuer/.test(k[0]))) F.tun = (F.tun || []).concat([W]); return F; } /* Ansicht geschafft, aber ohne eigenen Abschluss */ if (V === TROPFEN) { F.tun = [W]; return F; } if (!n) { F.tun[i] = ['Noch einmal', nm]; return F; }
  F.tun.splice(i, 1, W, { um: [['Noch einmal', nm]] }); return F;
}
function fuss() {
  const F = wege(V.fuss ? V.fuss() : {}), t = $('#tun'), hat = t.contains(document.activeElement); t.innerHTML = '';
  $('#fuss').classList.toggle('ob', !!(F.tun || []).some(k => k.wahl));
  (F.tun || []).forEach(k => {
    if (k.wahl) { const d = document.createElement('div'); d.className = 'wahl' + (k.wahl.length > 6 ? ' eng' : ''); k.wahl.forEach(([n, fn, aus]) => { const b = document.createElement('button'); b.innerHTML = n; b.disabled = !!aus; b.onclick = fn; d.append(b); }); return t.append(d); }
    if (k.um) { const d = document.createElement('div'); d.className = 'um' + (k.quer ? ' quer' : ''); d.setAttribute('role', 'group'); k.um.forEach(([n, fn, an]) => { const b = document.createElement('button'); b.innerHTML = n; b.setAttribute('aria-pressed', String(!!an)); b.disabled = !!lauf; b.onclick = fn; d.append(b); }); return t.append(d); }
    if (k.st) { const d = document.createElement('div'); d.className = 'st'; const kn = (z, n, r) => { const b = document.createElement('button'); b.textContent = z; b.setAttribute('aria-label', k.st + ' ' + n); b.disabled = !!lauf; b.onclick = () => k.auf(r); return b; }, s = document.createElement('span'); s.innerHTML = `<small>${k.st}</small>${k.w}`; d.append(kn('−', 'kleiner', -1), s, kn('+', 'größer', 1)); return t.append(d); }
    const b = document.createElement('button'); b.className = 'los'; b.innerHTML = k[0]; b.disabled = !k[3] && (!!lauf || !!k[2]); b.onclick = k[1]; t.append(b);
  });
  $('#satz').innerHTML = (F.satz || '') + (F.klein ? `<small>${F.klein}</small>` : ''); if (hat) t.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
}
function neu() { const q = V.sinn ? V.sinn() : ''; $('#sinn').innerHTML = q; if (V.soll && !lauf) soll = klemm(S.fluss != null ? S.fluss : V.soll(), 0, L); if (!lauf) merke(); ZUF = null; $('#kiste').hidden = !kistbar(glasBild()); fuss(); malen(); $('#glas').classList.toggle('zieh', !!(V.glas && V.glas().griff != null)); frisch = true; }

/* ---------- Lernstand und Wege ---------- */
/* Kapitel: Integral 1 bis 7, Normalverteilung n1 bis n5 */
const STATION = {}, KAPITEL = [['1', '2', '3', '4', '5', '6', '7'], ['n1', 'n2', 'n3', 'n4', 'n5']], PK = 'om8g-prog', reihe = () => KAPITEL.find(k => k.includes(NR)), stationen = (n, t, o) => { STATION[n] = Object.assign({ n, t }, o); };
const geschafft = n => (LS.js(PK)[n] || {}).d || [];
/* h: im Check nicht alles auf Anhieb gewusst, der Tropfen bleibt halb */
function fertig() { S.ende = 1; if (V === TROPFEN) return reiter(); const P = LS.js(PK), e = P[NR] || { d: [] }, h = new Set(e.h || []); if (!e.d.includes(V.id)) e.d.push(V.id); if (S.pr || V.id === 'teil1') h[(S.pr ? S.punkt : S.auf) < S.n0 - .01 ? 'add' : 'delete'](V.id); e.h = [...h]; P[NR] = e; LS.set(PK, P); reiter(); }
/* Zwischenstand je Ansicht: Wer nachschauen geht oder neu lädt, macht dort weiter */
const SK = 'om8g-s', rein = v => v === null || /number|string|boolean/.test(typeof v) || Array.isArray(v) && v.every(rein) || typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype && Object.values(v).every(rein);
const SPEICH = (() => { try { return JSON.parse(sessionStorage.getItem(SK)) || {}; } catch (_) { return {}; } })();
function merke() {
  if (!V || V.ohne || V === TROPFEN) return; const k = NR + '/' + V.id, o = {}; if (S.ende) delete SPEICH[k];
  else { for (const [n, v] of Object.entries(S)) if (!/^(L|alle|t|an)$/.test(n) && rein(v)) o[n] = v; if (S.L) o._L = S.L.map(q => [q.nr, q.seed, q.P || null, q.w2 || 0]); SPEICH[k] = o; }
  try { sessionStorage.setItem(SK, JSON.stringify(SPEICH)); } catch (_) { }
}
function hole() { const o = SPEICH[NR + '/' + V.id]; if (!o || V.ohne) return; const { _L, ...r } = o; try { if (V.auf && r.nr) V.auf(r.nr); if (_L) S.L = _L.map(([nr, seed, P, w2]) => Object.assign(mach(S.alle[nr], nr, seed, P), { w2 })); Object.assign(S, r, { fluss: null, rot: 0 }); } catch (_) { S = {}; V.an(); } }
let TRO = 0; const ansichten = () => STN.v.concat(TRO && (V === TROPFEN || faellig().length) ? [TROPFEN] : []), offen = () => { const d = geschafft(NR); return STN.v.find(v => !d.includes(v.id)) || STN.v[0]; };
function reiter() {
  const d = geschafft(NR), h = (LS.js(PK)[NR] || {}).h || [], t = $('#tabs'), L = ansichten(), n = d.includes(V.id) || V === TROPFEN ? L.slice(L.indexOf(V) + 1).concat(L).find(v => v !== TROPFEN && !d.includes(v.id)) : null; t.innerHTML = '';
  L.forEach(v => { const b = document.createElement('button'), i = document.createElement('i'), f = d.includes(v.id); b.append(i, v === TROPFEN && V !== v ? `${v.t} (${faellig().length})` : v.t); if (v === TROPFEN) b.dataset.tro = 1; b.className = (f ? h.includes(v.id) ? 'halb' : 'voll' : '') + (v === n ? ' next' : ''); b.setAttribute('aria-pressed', String(v === V)); if (f) b.setAttribute('aria-label', v.t + (h.includes(v.id) ? ', zur Hälfte gewusst' : ', geschafft')); b.onclick = () => zeig(v); t.append(b); });
}
function zeig(v, frei) { lauf = null; GZ = zug0 = ZW = null; if (V && S.an) S.an = 0; if (V && V !== v && $('#buch').open) $('#buch').close(); V = v; S = {}; if (v !== TROPFEN) history.replaceState(null, '', `#${NR}/${v.id}`); const hb = !!v.blatt; $('#s').classList.toggle('hb', hb); $('#blatt').hidden = !hb; if (hb) g.innerHTML = ''; g.style.display = hb ? 'none' : ''; $('#blatt').innerHTML = ''; v.an(); if (frei) delete SPEICH[NR + '/' + v.id]; else hole(); g.setAttribute('aria-label', v.label || 'Graph des Zuflusses'); reiter(); neu(); if (hb) blatt(); if (v.gleich) v.gleich(); $('#s').scrollTop = 0; scrollTo(0, 0); rollt(); }
function weg() {
  const [n, id] = location.hash.replace(/^#\/?/, '').split('/'), k = STATION[n] ? n : '1'; if (k === NR && V && V.id === id) return; NR = k; STN = STATION[k]; TRO = faellig().length ? 1 : 0; $('#titel').textContent = STN.t; const K = reihe(), i = K.indexOf(k); $('#nr').textContent = `Station ${i + 1} von ${K.length}`; $('#zur').disabled = !i; $('#vor').disabled = i === K.length - 1; document.title = STN.t;
  const w = STN.v.find(v => v.id === id); zeig(w || offen());
}
const geh = n => { location.hash = '#' + n; };
const schritt = r => { const K = reihe(), z = K[K.indexOf(NR) + r]; if (z) geh(z); };
$('#zur').onclick = () => schritt(-1); $('#vor').onclick = () => schritt(1); addEventListener('hashchange', weg);
$('#merk').textContent = LEHR ? 'Regie' : 'Merken';
/* Merken für alle. Regie: schmales Fenster rechts unten, der Hinweis für die Lehrkraft klein und erst nach dem Tippen, damit ihn am Beamer nicht alle mitlesen */
const fenster = (h, regie) => { $('#buchtext').innerHTML = h; $('#buch').classList.toggle('regie', !!regie); regie ? $('#buch').show() : $('#buch').showModal(); $('#buch').scrollTop = 0; };
$('#merk').onclick = () => { if ($('#buch').open) return $('#buch').close(); const L_ = LEHR && V.regie; fenster(`${L_ ? `<details><summary>Hinweis für die Lehrkraft</summary><p>${V.regie}</p></details>` : ''}<h2>${STN.satz}</h2><p>${STN.mehr}</p><h3>${STN.neu[0]}</h3><p>${STN.neu[1]}</p>`, L_); };
$('#buch .zu').onclick = () => $('#buch').close(); $('#buch').onclick = e => { if (e.target === $('#buch')) $('#buch').close(); };

/* ---------- Aufgabenblatt: Fragen mit Auswahl, Zahl oder Zeilen. Jede richtige Antwort füllt das Glas ---------- */
/* Frage: q, dazu o (richtige zuerst, r = Anzahl richtiger) mit w (Rückmeldung je falscher) | n (tol Toleranz) mit e, f { falscher Wert: Hinweis } | reihen [{ t, o, r }]; e Erklärung; fig(p) Skizze; fmt Antwortformat; z Zeile in der Rechenkette */
/* Dazu: neu(r) dieselbe Frage mit neuen Zahlen · bild(p, v) Skizze, sobald etwas falsch war (v: die falsche Antwort) oder gelöst ist · frei { G, nicht, muster } selbst schreiben · bau: der Satz wächst aus den Zeilen */
const Fr = () => S.L && S.L[S.i];
const wuerfel = seed => { let a = seed >>> 0; const z = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, r = (u, o) => u + Math.floor(z() * (o - u + 1)); r.aus = L => L[r(0, L.length - 1)]; return r; };
const mach = (q, nr, seed, P) => { const x = Object.assign({}, q, seed && q.neu ? q.neu(wuerfel(seed)) : {}, { nr, seed: seed || 0 }); if (x.o) x.P = P || mische(x.o.map((t, i) => i)); return x; };
const saat = () => 1 + Math.floor(Math.random() * 1e9);
function fragen(L, o = {}) { S = Object.assign({ alle: L, L: L.map((q, i) => mach(q, i, 0)), n0: L.length, i: 0, auf: 0, ok: 0, ein: '', falsch: [], wahl: [], txt: '', erst: true, punkt: 0, nach: [], fluss: null, letzt: null }, o); }
function richtig(t) {
  const q = Fr(); if (S.erst) S.auf++; S.punkt += q.w2 ? .5 : S.erst ? 1 : .5; S.fluss = null; S.letzt = null; S.ok = 1; S.txt = t;
  if (S.pr && !S.erst) { if (!q.w2) { fehlerbuch(q.src || NR + ':' + q.nr, 1); if (q.neu && !q.src) S.nach.push(q.nr); } } else if (q.src) fehlerbuch(q.src, 0);
  if (S.i === S.L.length - 1 && S.nach.length) { S.L.push(...S.nach.map(n => Object.assign(mach(S.alle[n], n, saat()), { w2: 1 }))); S.nach = []; }
  if (S.i === S.L.length - 1) { if (S.schluss) S.schluss(); else fertig(); } neu(); blatt();
}
function daneben(t) { S.erst = false; S.txt = `<span class="n">Noch nicht.</span> ${t}`; neu(); blatt(); }
function waehle(i) {
  const f = Fr(), r = f.r || 1; if (S.ok || S.falsch.includes(i)) return;
  if (r === 1) { if (i === 0) return richtig(f.e); S.falsch.push(i); S.letzt = i; return daneben((f.w || [])[i - 1] || f.tipp || ''); }
  S.wahl = S.wahl.includes(i) ? S.wahl.filter(k => k !== i) : S.wahl.concat(i).slice(-r); if (S.wahl.length < r) return blatt();
  const s = S.wahl.find(k => k >= r); if (s == null) return richtig(f.e); S.falsch.push(s); S.wahl = S.wahl.filter(k => k !== s); daneben(f.w[s - r]);
}
function pruefe() {
  const f = Fr(); if (S.ok) return; if (!/\d/.test(S.ein)) { S.txt = 'Tipp zuerst eine Zahl ein.'; return fuss(); } const v = parseFloat(S.ein.replace(',', '.').replace('−', '-')); if (Math.abs(v - f.n) < (f.tol || .006)) return richtig(f.e);
  /* Die falsche Zahl läuft ein: Ring in halber Höhe ist die richtige Menge */
  S.rot = 1; S.letzt = v; S.fluss = f.n > 0 && v >= 0 && (/Liter|^m$/.test(f.einh) || /class="int/.test(f.q)) ? klemm(10 * v / f.n, 0, 20) : null; /* nur Mengen laufen ins Glas */ S.zuviel = v > f.n;
  daneben((f.f || {})[v] || f.tipp || (Math.sign(v) === -Math.sign(f.n) && Math.abs(v + f.n) < .006 ? 'Die Zahl passt, das Vorzeichen nicht.' : f.n > 0 && f.n < 1 && (v < 0 || v > 1) && /P\(/.test(f.q) ? 'Eine Wahrscheinlichkeit liegt immer zwischen 0 und 1.' : S.fluss == null ? `Dein Wert ist zu ${S.zuviel ? 'groß' : 'klein'}. Rechne noch einmal nach.` : S.zuviel ? 'Das ist zu viel. Schau auf das Glas.' : 'Das ist zu wenig. Schau auf das Glas.'));
}
function taste(k) { if (S.ok) return; if (S.rot) { S.rot = 0; S.ein = ''; if (S.fluss != null) { S.fluss = null; neu(); } } if (k === '⌫') S.ein = S.ein.slice(0, -1); else if (k === '−') S.ein = S.ein.startsWith('−') ? S.ein.slice(1) : '−' + S.ein; else if (S.ein.length < 7 && !(k === ',' && S.ein.includes(','))) S.ein += k; blatt(); }
/* Selbst geschriebener Satz: nur eine Vorprüfung auf die Bausteine, danach der Mustersatz */
function pruefSatz() { const f = Fr().frei; if (S.ok) return; if (!S.ein.trim()) { S.txt = 'Schreib zuerst einen Satz.'; return fuss(); } const x = f.pruef(SN(S.ein)); if (x) daneben(x); else richtig('Alle Bausteine sind da. Vergleich mit dem Mustersatz.'); }
function zeile(j, i) { const f = Fr(); if (S.ok) return; S.wahl[j] = i; blatt(); if (f.reihen.every((_, k) => S.wahl[k] != null)) { const d = f.reihen.findIndex((q, k) => S.wahl[k] !== q.r); if (d < 0) richtig(f.e); else { const w = f.reihen[d].w; daneben((w && w[S.wahl[d]]) || `Schau dir Zeile ${d + 1} noch einmal an.`); S.wahl[d] = null; blatt(); } } }
function weiter() { if (S.i < S.L.length - 1) { Object.assign(S, { i: S.i + 1, ok: 0, ein: '', falsch: [], wahl: [], txt: '', erst: true, rot: 0, letzt: null }); neu(); blatt(); $('#blatt').scrollTop = 0; } }
function blatt() {
  const B = $('#blatt'), f = Fr(); if (!f) return; const kn = document.createElement('div'), k = (t, c, fn, aus) => { const b = document.createElement('button'); b.innerHTML = t; b.className = c; b.disabled = !!aus; b.onclick = fn; return b; };
  const fig = f.fig || S.fig || (S.ok || !S.erst) && f.bild, zi = f.n != null, li = document.createElement('div'), re = document.createElement('div'); li.className = 'bl'; re.className = 'br2'; B.innerHTML = '';
  if (S.kette) { const u = document.createElement('ol'); u.className = 'kette'; u.innerHTML = [S.kette].concat(S.L.slice(0, S.i + (S.ok ? 1 : 0)).map(q => q.z).filter(Boolean)).map(t => `<li>${t}</li>`).join(''); li.append(u); }
  if (!(S.kette && S.ok)) {
    if (f.fmt) { const p = document.createElement('p'); p.className = 'fmt'; p.textContent = f.fmt; li.append(p); }
    const h = document.createElement('h2'); h.innerHTML = f.q; li.append(h); if (f.tab) li.insertAdjacentHTML('beforeend', f.tab);
    if (f.o) { kn.className = 'opt' + (f.zwei ? ' zwei' : ''); f.P.forEach(i => { const r = i < (f.r || 1); kn.append(k(f.o[i], S.ok && r ? 'ja' : S.falsch.includes(i) ? 'nein' : S.wahl.includes(i) ? 'an' : '', () => waehle(i), S.ok || S.falsch.includes(i))); }); li.append(kn); }
    if (f.reihen) f.reihen.forEach((q, j) => { const d = document.createElement('div'), o = document.createElement('div'); d.className = 'reihe'; o.className = 'opt'; d.innerHTML = `<p>${q.t}</p>`; q.o.forEach((t, i) => o.append(k(t, S.ok && i === q.r ? 'ja' : S.wahl[j] === i ? 'an' : '', () => zeile(j, i), S.ok))); d.append(o); li.append(d); });
    if (f.bau) { const p = document.createElement('p'); p.className = 'bau'; p.innerHTML = f.reihen.map((q, j) => S.ok || S.wahl[j] != null ? `<b>${q.o[S.ok ? q.r : S.wahl[j]]}</b>` : '<i>…</i>').join(' ') + '.'; li.insertBefore(p, h.nextSibling); }
    if (f.frei) { const a = document.createElement('textarea'); a.value = S.ein; a.rows = 3; a.placeholder = 'Dein Satz'; a.setAttribute('aria-label', 'Dein Satz'); a.setAttribute('lang', 'de'); a.readOnly = !!S.ok; a.oninput = () => { S.ein = a.value; merke(); }; li.append(a); const d = document.createElement('div'); d.className = 'frei'; if (S.ok) d.innerHTML = `<p><small>Mustersatz</small>${f.frei.muster}</p>`; else { d.append(k('Prüfen', 'los', pruefSatz)); if (!S.erst) d.append(k('Mustersatz zeigen', 'text', () => richtig('Vergleich: Zeitraum oder Anteil, Größe, Wert mit Einheit, Richtung.'))); } li.append(d); }
    if (zi) li.insertAdjacentHTML('beforeend', `<div class="feldz ${S.ok ? 'ja' : S.rot ? 'nein' : ''}"><b aria-live="polite">${S.ein || '&nbsp;'}</b>${f.einh || ''}</div>`);
  }
  if (fig) { const p = document.createElementNS(NS, 'svg'); p.setAttribute('class', 'fig'); p.setAttribute('viewBox', '0 0 290 200'); re.append(p); const v = S.letzt; requestAnimationFrame(() => { farben(p); fig(p, v); }); }
  if (zi && !S.ok) { const p = document.createElement('div'); p.className = 'pad'; '7 8 9 ⌫ 4 5 6 − 1 2 3 , 0'.split(' ').forEach(t => { const b = k(t, '', () => taste(t)); if (t === '⌫') b.setAttribute('aria-label', 'löschen'); if (t === '0') b.style.gridColumn = 'span 2'; p.append(b); }); const b = k('Prüfen', 'ok', pruefe); b.style.gridColumn = 'span 2'; p.append(b); re.append(p); }
  B.className = 'blatt' + (re.children.length ? '' : ' ohne'); B.append(li); if (re.children.length) B.append(re);
}
addEventListener('keydown', e => { if (!V || !V.blatt || !S.L || $('#buch').open && !$('#buch').classList.contains('regie') || Fr().n == null || S.ok || e.ctrlKey || e.metaKey) return; const t = { Backspace: '⌫', '-': '−', '.': ',', ',': ',' }[e.key] || (/^\d$/.test(e.key) ? e.key : ''); if (t) { e.preventDefault(); taste(t); } else if (e.key === 'Enter' && document.activeElement === document.body) { e.preventDefault(); pruefe(); } });
/* Ansicht „Check“: fünf Fragen, jede bringt vier Liter. Was nicht auf Anhieb gelingt, zählt halb und kommt mit neuen Zahlen wieder */
const PRUEF = (o) => Object.assign({ t: 'Check', blatt: 1, soll: () => 20 * S.punkt / S.n0, glas: () => ({ skala: '-' }), fuss() {
  const n = S.n0, z = S.i === S.L.length - 1, voll = S.punkt > n - .01, w = Fr().w2; if (S.ok && z) return { tun: [['Noch einmal']], satz: S.txt, klein: `${S.auf} von ${S.L.length} auf Anhieb richtig. ${S.auf === S.L.length && S.L.length === n ? 'Randvoll, ohne einen Tropfen zu verschütten.' : voll ? 'Beim zweiten Mal hat es geklappt. Morgen fragt die Station noch einmal nach.' : 'Was fehlt, kommt morgen noch einmal.'}` };
  return { tun: S.ok ? [['Weiter', weiter]] : [], satz: S.txt || (w ? 'Dieselbe Frage mit neuen Zahlen' : `Frage ${S.i + 1} von ${n}`), klein: S.txt ? S.fluss != null ? `Dein Ergebnis läuft ein${S.fluss === 20 ? ' und über' : ''}. Der rote Ring ist die richtige Menge.` : '' : w ? 'Jetzt füllt sich, was vorhin gefehlt hat.' : 'Was auf Anhieb stimmt, füllt das Glas ganz.' }; } }, o);
const CHECK = L => PRUEF({ id: 'check', L, regie: 'Alle stimmen gleichzeitig ab (Finger für die Antwort), erst danach tippen. Die Rückmeldung zu einer falschen Antwort nennt den Denkfehler dahinter, und das Glas zeigt, ob das Ergebnis zu groß oder zu klein war.', an() { const O = S.o || mische(L.map((_, i) => i)); fragen(L, { pr: 1 }); S.L = O.map(i => mach(L[i], i, 0)); } });

/* ---------- Drei Tropfen von gestern: Was in einem Check falsch war, kommt an einem anderen Tag mit neuen Zahlen wieder ---------- */
const HEUTE = () => { const d = new Date(); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); }, ein = o => LS.set('om8g-ein', Object.assign(LS.js('om8g-ein'), o)), FB = 'om8g-falsch';
function fehlerbuch(k, falsch) { const F = LS.js(FB); if (falsch) F[k] = HEUTE(); else delete F[k]; LS.set(FB, F); const [n] = k.split(':'), P = LS.js(PK); if (!falsch && P[n] && !Object.keys(F).some(q => q.startsWith(n + ':'))) { P[n].h = (P[n].h || []).filter(v => v !== 'check'); LS.set(PK, P); } }
const holeFrage = k => { const [n, i] = k.split(':'), c = STATION[n] && STATION[n].v.find(v => v.id === 'check'); return c && c.L[i]; };
const faellig = () => Object.entries(LS.js(FB)).filter(([k, d]) => d < HEUTE() && holeFrage(k)).sort((a, b) => a[1] - b[1]).slice(0, 3).map(q => q[0]);
const TROPFEN = PRUEF({ id: 'gestern', t: 'Von früher', ohne: 1, an() { const F = faellig(), L = F.map(holeFrage); fragen(L, { pr: 1 }); S.L = L.map((q, i) => Object.assign(mach(q, i, saat()), { src: F[i] })); }, fuss() { const z = S.i === S.L.length - 1, l = S.L.length; if (S.ok && z) return { tun: [['Noch einmal']], satz: S.txt, klein: S.auf === l ? 'Alles gewusst. Diese Fragen sind erledigt.' : `${S.auf} von ${l} gewusst. Der Rest kommt noch einmal.` }; return { tun: S.ok ? [['Weiter', weiter]] : [], satz: S.txt || `Das war neulich noch schwierig. ${l === 1 ? 'Klappt es jetzt?' : `Frage ${S.i + 1} von ${l}`}`, klein: S.txt ? '' : `Aus der Station „${STATION[Fr().src.split(':')[0]].t}“, mit neuen Zahlen, wo es geht.` }; } });

/* ---------- Ton: Rauschen, dessen Höhe mit dem Wasserstand steigt wie in einem echten Glas. Voreinstellung aus ---------- */
let TON = null;
function ton() { if (!TON) return; const s = lauf && lauf.halt ? 0 : Math.abs(strahl), t = TON.c.currentTime; TON.g.gain.setTargetAtTime(s > .05 ? Math.min(.16, .035 + s * .02) : 0, t, .05); TON.f.frequency.setTargetAtTime(strahl < 0 ? 260 : 343 / (4 * (.05 + .3 * (1 - stand / 20))), t, .06); }
function tonUm() { const b = $('#ton'); if (TON) { TON.c.close(); TON = null; } else { try { const c = new (window.AudioContext || window.webkitAudioContext)(), n = c.createBufferSource(), B = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), D = B.getChannelData(0), f = c.createBiquadFilter(), q = c.createGain(); for (let i = 0; i < D.length; i++) D[i] = Math.random() * 2 - 1; n.buffer = B; n.loop = true; f.type = 'bandpass'; f.Q.value = 5; q.gain.value = 0; n.connect(f).connect(q).connect(c.destination); n.start(); c.resume && c.resume(); TON = { c, f, g: q }; } catch (_) { return; } } b.setAttribute('aria-pressed', String(!!TON)); b.setAttribute('aria-label', TON ? 'Ton ausschalten' : 'Ton einschalten'); }

function start() {
  const o = new ResizeObserver(() => { if (V) { malen(); frisch = true; } }); o.observe($('#bild')); o.observe(cv); new ResizeObserver(rollt).observe($('#s'));
  addEventListener('resize', () => { const d = document.documentElement.dataset.theme === 'dark'; if (d !== dunkel) { dunkel = d; holen(); } if (V) { malen(); frisch = true; } });
  $('#ton').onclick = tonUm; const kn = $('#kiste'), kt = () => { kn.textContent = KISTE ? 'Glas' : 'Kiste'; kn.setAttribute('aria-label', KISTE ? 'Als Glas zeigen' : 'Als Kiste mit 100 Flaschen zeigen'); }; kn.onclick = () => { KISTE = KISTE ? 0 : 1; ein({ kiste: KISTE }); kt(); neu(); }; kt();
  weg(); holen(); requestAnimationFrame(takt); document.fonts?.ready.then(() => { malen(); frisch = true; }); window.GLASTEST = m => { neu(); blatt(); m ? waehle((Fr().r || 1) > 1 ? 0 : 1) : pruefe(); }; window.GLAS = { get S() { return S; }, get V() { return V; }, STATION, menge, griffe: () => GR, laeuft: () => !!lauf, get stand() { return stand; }, get lauf() { return lauf; }, mach, wuerfel, faellig, TROPFEN };
}
