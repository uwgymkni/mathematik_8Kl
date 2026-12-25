/* Aus dem Modul der 7. Klasse übernommen (Zeichnen, Bühne, Tipps, Rundgang, Kurzcheck). Inhalte stehen in den Dateien station-*.js. */

'use strict';
/* ================= Grundwerkzeuge ================= */
const NS = 'http://www.w3.org/2000/svg';
const RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const flat = a => a.flat(Infinity);
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of flat(kids)) { if (k == null || k === false) continue; e.append(k.nodeType ? k : document.createTextNode(k)); }
  return e;
}
function S(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in (attrs || {})) { const v = attrs[k]; if (v == null) continue; if (k === 'text') e.textContent = v; else e.setAttribute(k, v); }
  if (parent) parent.appendChild(e); return e;
}
function setA(e, a) { for (const k in a) e.setAttribute(k, a[k]); return e; }
const _nf = {};
function fmt(v, d = 2, sign = false) {
  if (v == null || !isFinite(v)) return '–';
  if (Math.abs(v) < Math.pow(10, -d) / 2) v = 0;
  const f = _nf[d] || (_nf[d] = new Intl.NumberFormat('de-AT', { maximumFractionDigits: d, minimumFractionDigits: 0, useGrouping: false }));
  let r = f.format(v); if (sign && v > 0) r = '+' + r; return r.replace('-', '−');
}
function fmtf(v, d = 1) {
  if (!isFinite(v)) return '–'; if (Math.abs(v) < Math.pow(10, -d) / 2) v = 0;
  return v.toFixed(d).replace('.', ',').replace('-', '−');
}
function parseNum(s) { s = String(s || '').trim().replace(/\s/g, '').replace(/−/g, '-').replace(',', '.'); const m = s.match(/^(-?\d*\.?\d+)\/(-?\d*\.?\d+)$/); if (m) return m[1] / m[2]; return /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN; }
const M = s => `<span class="m">${s}</span>`;
const fr = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
const lim = sub => `<span class="limx"><span>lim</span><small>${sub}</small></span>`;
const pz = v => v < 0 ? `(${fmt(v)})` : fmt(v);
function niceStep(range, target = 7) { const raw = range / target, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; }
const nd = (f, x, e = 1e-4) => (f(x + e) - f(x - e)) / (2 * e);
const nd2 = (f, x, e = 1e-3) => (f(x + e) - 2 * f(x) + f(x - e)) / (e * e);

/* ================= Animation ================= */
let CURRENT = null; const TICKS = [];
let _lt = 0;
function _frame(t) { const dt = _lt ? Math.min(.05, (t - _lt) / 1000) : 0; _lt = t; for (const s of TICKS) if (s.id === CURRENT) { try { s.fn(dt, t / 1000); } catch (e) { console.error(e); } } requestAnimationFrame(_frame); }
requestAnimationFrame(_frame);
function tween(dur, fn, done) {
  if (RM.matches || dur <= 0) { fn(1); done && done(); return { stop() { } }; }
  let t0 = null, st = false;
  const step = t => { if (st) return; if (t0 == null) t0 = t; const u = clamp((t - t0) / (dur * 1000), 0, 1); fn(u); if (u < 1) requestAnimationFrame(step); else done && done(); };
  requestAnimationFrame(step); return { stop() { st = true; } };
}

/* ================= Plot ================= */
let _pid = 0, PLOT_K = 1; /* Höhenfaktor der Bühne, gesetzt in scn.js */
class Plot {
  constructor(o) {
    Object.assign(this, { x0: -1, x1: 5, y0: -1, y1: 5, W: 820, H: 430, pl: 44, pr: 18, pt: 16, pb: 32 }, o);
    if (PLOT_K !== 1 && this.W >= 500 && !o.raw) this.H = Math.round(this.H * PLOT_K);
    const id = 'pc' + (++_pid);
    this.svg = S('svg', { viewBox: `0 0 ${this.W} ${this.H}`, class: 'plot', role: 'img' });
    this.clipR = S('rect', {}, S('clipPath', { id }, S('defs', {}, this.svg))); this.cid = `url(#${id})`;
    this.svg._pl = this; this.g = {}; for (const n of ['grid', 'under', 'curve', 'over', 'top']) this.g[n] = S('g', (n === 'grid' || n === 'top') ? {} : { 'clip-path': this.cid }, this.svg);
    setA(this.clipR, { x: this.pl, y: this.pt, width: this.W - this.pl - this.pr, height: this.H - this.pt - this.pb });
  }
  range(x0, x1, y0, y1) { Object.assign(this, { x0, x1, y0, y1 }); if (this.ao) this.axes(this.ao); }
  X(x) { return this.pl + (x - this.x0) / (this.x1 - this.x0) * (this.W - this.pl - this.pr); }
  Y(y) { return this.H - this.pb - (y - this.y0) / (this.y1 - this.y0) * (this.H - this.pt - this.pb); }
  ix(px) { return this.x0 + (px - this.pl) / (this.W - this.pl - this.pr) * (this.x1 - this.x0); }
  iy(py) { return this.y0 + (this.H - this.pb - py) / (this.H - this.pt - this.pb) * (this.y1 - this.y0); }
  axes(o = {}) {
    this.ao = o; const g = this.g.grid; g.innerHTML = '';
    const xt = o.xt || niceStep(this.x1 - this.x0, 7), yt = o.yt || niceStep(this.y1 - this.y0, 6);
    const xf = o.xf || (v => fmt(v, 3)), yf = o.yf || (v => fmt(v, 3));
    const L = this.pl, R = this.W - this.pr, T = this.pt, B = this.H - this.pb;
    const ya = (this.y0 <= 0 && this.y1 >= 0) ? this.Y(0) : B, xa = (!o.left && this.x0 <= 0 && this.x1 >= 0) ? this.X(0) : L;
    for (let x = Math.ceil(this.x0 / xt - 1e-9) * xt; x <= this.x1 + 1e-9; x += xt) {
      if (o.grid !== false) S('line', { x1: this.X(x), x2: this.X(x), y1: T, y2: B, class: 'gr' }, g);
      if (o.labels !== false && !(Math.abs(x) < 1e-9 && xa !== L)) S('text', { x: this.X(x), y: Math.min(ya + 18, this.H - 5), 'text-anchor': 'middle', text: xf(x) }, g);
    }
    for (let y = Math.ceil(this.y0 / yt - 1e-9) * yt; y <= this.y1 + 1e-9; y += yt) {
      if (o.grid !== false) S('line', { x1: L, x2: R, y1: this.Y(y), y2: this.Y(y), class: 'gr' }, g);
      if (o.labels !== false && !(Math.abs(y) < 1e-9 && ya !== B)) S('text', { x: xa - 7, y: this.Y(y) + 4, 'text-anchor': 'end', text: yf(y) }, g);
    }
    S('line', { x1: L, x2: R, y1: ya, y2: ya, class: 'ax' }, g); S('line', { x1: xa, x2: xa, y1: T, y2: B, class: 'ax' }, g);
    if (o.xl) S('text', { x: R - 2, y: ya - 8, 'text-anchor': 'end', class: 'lb ' + (o.xc || 'mi') }, g).innerHTML = o.xl;
    if (o.yl) S('text', { x: xa + 8, y: T + 12, class: 'lb ' + (o.yc || 'mi') }, g).innerHTML = o.yl;
    return this;
  }
  d(f, a = this.x0, b = this.x1, n = 420) {
    const lo = this.y0 - (this.y1 - this.y0) * 3, hi = this.y1 + (this.y1 - this.y0) * 3; let d = '', pen = false;
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); if (!isFinite(y) || y < lo || y > hi) { pen = false; continue; } d += (pen ? 'L' : 'M') + this.X(x).toFixed(1) + ' ' + this.Y(y).toFixed(1); pen = true; }
    return d;
  }
  area(f, a, b, base = 0, n = 200) { let d = `M${this.X(a).toFixed(1)} ${this.Y(base).toFixed(1)}`; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; d += 'L' + this.X(x).toFixed(1) + ' ' + this.Y(f(x)).toFixed(1); } return d + `L${this.X(b).toFixed(1)} ${this.Y(base).toFixed(1)}Z`; }
  path(layer, attrs) { const p = S('path', Object.assign({ fill: 'none', 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, attrs), this.g[layer]); p.f = (f, a, b, n) => { p.setAttribute('d', this.d(f, a, b, n)); return p; }; return p; }
  line(layer, attrs) {
    const l = S('line', Object.assign({ 'stroke-width': 2 }, attrs), this.g[layer]);
    l.to = (x1, y1, x2, y2) => setA(l, { x1: this.X(x1), y1: this.Y(y1), x2: this.X(x2), y2: this.Y(y2) });
    l.thru = (x, y, k) => l.to(this.x0, y + k * (this.x0 - x), this.x1, y + k * (this.x1 - x));
    return l;
  }
  dot(layer, attrs) { const c = S('circle', Object.assign({ r: 7, stroke: 'var(--halo)', 'stroke-width': 2.5 }, attrs), this.g[layer]); c.at = (x, y) => setA(c, { cx: this.X(x), cy: this.Y(y) }); return c; }
  text(layer, attrs) { const t = S('text', attrs || {}, this.g[layer]); t.at = (x, y, s, dx = 0, dy = 0) => { setA(t, { x: this.X(x) + dx, y: this.Y(y) + dy }); if (s != null) t.innerHTML = s; return t; }; return t; }
  ptOf(e) { const p = this.svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = this.svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; const q = p.matrixTransform(m.inverse()); return { x: this.ix(q.x), y: this.iy(q.y), px: q.x, py: q.y }; }
  drag(fn, end) {
    const sv = this.svg; sv.classList.add('drag'); let id = null;
    sv.addEventListener('pointerdown', e => { if (e.button > 0) return; id = e.pointerId; try { sv.setPointerCapture(id); } catch (_) { } e.preventDefault(); fn(this.ptOf(e), true); });
    sv.addEventListener('pointermove', e => { if (e.pointerId !== id) return; fn(this.ptOf(e), false); });
    const up = e => { if (e.pointerId === id) { id = null; end && end(); } };
    sv.addEventListener('pointerup', up); sv.addEventListener('pointercancel', up);
  }
}
/* Steigungsdreieck in Datenkoordinaten */
function slopeTri(pl, layer) {
  const a = pl.line(layer, { stroke: 'var(--dx)', 'stroke-width': 3 }), b = pl.line(layer, { stroke: 'var(--dy)', 'stroke-width': 3 });
  const ta = pl.text('top', { 'text-anchor': 'middle', class: 'lb', style: 'fill:var(--dx)' }), tb = pl.text('top', { class: 'lb', style: 'fill:var(--dy)' });
  return { set(x1, y1, x2, y2, la, lb) { a.to(x1, y1, x2, y1); b.to(x2, y1, x2, y2); ta.at((x1 + x2) / 2, y1, la ?? '', 0, y2 >= y1 ? 17 : -8); tb.at(x2, (y1 + y2) / 2, lb ?? '', 8, 4); }, hide(v) { for (const e of [a, b, ta, tb]) e.style.display = v ? 'none' : ''; } };
}
/* ================= UI-Bausteine ================= */
const ICON = {
  play: '<svg viewBox="0 0 14 14"><path d="M3 1.5v11l9-5.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 14 14"><path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" fill="currentColor"/></svg>',
  lupe: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><circle cx="10" cy="10" r="6.5" stroke="currentColor" stroke-width="2"/><path d="M15 15l5.5 5.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'
};
function btn(label, on, cls = '') { return h('button', { class: 'btn ' + cls, type: 'button', onclick: on, html: label }); }
function playBtn(label, onToggle) {
  const b = h('button', { class: 'btn primary', type: 'button' }); let on = false;
  const set = v => { on = v; b.innerHTML = (on ? ICON.pause + 'Pause' : ICON.play + label); };
  b.addEventListener('click', () => { set(!on); onToggle(on); }); set(false); b.set = set; b.isOn = () => on; return b;
}
function seg(opts, val, on, label) {
  const el = h('div', { class: 'seg', role: 'group', 'aria-label': label || '' });
  const bs = opts.map(([v, t]) => { const b = h('button', { type: 'button', 'aria-pressed': String(v === val), html: t }); b.onclick = () => { set(v); on(v); }; el.append(b); return [v, b]; });
  const set = v => { val = v; bs.forEach(([k, b]) => b.setAttribute('aria-pressed', String(k === v))); };
  el.set = set; el.get = () => val; return el;
}
function slider(label, min, max, step, val, on, f = v => fmt(v, 2)) {
  const inp = h('input', { type: 'range', min, max, step, value: val, 'aria-label': label.replace(/<[^>]+>/g, '') });
  const out = h('output', { html: f(val) });
  inp.addEventListener('input', () => { out.innerHTML = f(+inp.value); on(+inp.value); });
  const el = h('label', { class: 'rng' }, h('span', { html: label }), inp, out);
  el.set = v => { inp.value = v; out.innerHTML = f(+inp.value); }; el.get = () => +inp.value; return el;
}
function lcd(rows) {
  const el = h('div', { class: 'lcd' }), map = {};
  rows.forEach(r => { if (r.cap) { el.append(h('div', { class: 'cp' }, r.cap)); return; } const v = h('span', { class: 'v ' + (r.c || '') }, '–'); map[r.k] = v; el.append(h('div', { class: 'row' }, h('span', { class: 'k', html: r.l }), v)); });
  el.set = (k, t) => { if (map[k]) map[k].innerHTML = t; }; return el;
}
const TAGS = { entdecke: 'Entdecke', probiere: 'Probiere', verstehe: 'Verstehe', denke: 'Denke', matura: 'Matura', rechne: 'Gemeinsam rechnen' };
function block(kind, title, ...kids) { return h('section', { class: 'block' }, kind ? h('div', { class: 'tag ' + kind }, h('i'), TAGS[kind] || kind) : null, title ? h('h3', { html: title }) : null, ...kids); }
function P(html) { return h('p', { html }); }
function prose(...ps) { return h('div', { class: 'prose' }, ps.map(p => typeof p === 'string' ? P(p) : p)); }
function rule(title, html, cls = '') { return h('div', { class: 'def ' + cls }, h('b', { html: title }), h('div', { class: 'f', html })); }
function merke(...cards) { return block('verstehe', 'Merke', h('div', { class: cards.length > 1 ? 'grid2' : '' }, ...cards)); }
function stage(...kids) { return h('div', { class: 'stage' }, ...kids); }
function dstage(...kids) { return h('div', { class: 'stage dark' }, ...kids); }
function toolbar(...kids) { return h('div', { class: 'toolbar' }, ...kids); }
const sp = () => h('span', { class: 'sp' });
function table(head, rows, cls = '') { return h('div', { class: 'tw' }, h('table', { class: 'rt ' + cls }, h('thead', {}, h('tr', {}, head.map(c => h('th', { html: c })))), h('tbody', {}, rows.map(r => h('tr', {}, r.map(c => h('td', { html: c }))))))); }

/* kleines Funktionsbild */
function mini(f, o = {}) {
  const pl = new Plot(Object.assign({ W: 240, H: 150, pl: 6, pr: 6, pt: 6, pb: 6, x0: -3, x1: 3, y0: -3, y1: 3 }, o));
  S('line', { x1: 6, x2: pl.W - 6, y1: pl.Y(0), y2: pl.Y(0), class: 'ax' }, pl.g.grid); S('line', { x1: pl.X(0), x2: pl.X(0), y1: 6, y2: pl.H - 6, class: 'ax' }, pl.g.grid);
  pl.path('curve', { stroke: o.col || 'var(--ink)', 'stroke-width': 2.6 }).f(f); return pl.svg;
}


/* ================= Aufgaben-Bausteine mit Rückmeldung an den Pfad ================= */
/* Frage an die Klasse: erst festlegen, dann auflösen */
function predict(q, opts, correct, explain, onRes) {
  let sel = null; const res = h('div', { class: 'res', hidden: true, html: explain });
  const bs = opts.map((o, i) => { const b = h('button', { class: 'opt', type: 'button', 'aria-pressed': 'false', html: o }); b.onclick = () => { if (!res.hidden) return; sel = i; bs.forEach((x, j) => x.setAttribute('aria-pressed', String(j === i))); go.disabled = false; }; return b; });
  const c = Array.isArray(correct) ? correct : [correct];
  const go = btn('Auflösen', () => { res.hidden = false; go.hidden = true; bs.forEach((b, i) => { if (c.includes(i)) b.classList.add('ok'); else if (i === sel) b.classList.add('no'); }); root.classList.add('open'); onRes && onRes(sel, c.includes(sel)); root.dispatchEvent(new CustomEvent('gelöst')); }, 'primary');
  if (opts.length) go.disabled = true;
  const note = h('span', { class: 'pnote' }, opts.length ? 'Zuerst eine Antwort wählen' : '');
  const root = h('div', { class: 'predict' }, h('div', { class: 'pl' }, h('span', { class: 'only-l' }, 'Frage an die Klasse'), h('span', { class: 'only-s' }, 'Was glaubst du?')), h('p', { class: 'q', html: q }), opts.length ? h('div', { class: 'opts' }, bs) : null, h('div', { class: 'ansrow' }, go, note), res); return root;
}
/* Ankreuzaufgabe (x aus n) */
function mc(q, items, pick, expl, onOk) {
  const sel = new Set(), fb = h('div', { class: 'fb' }), why = h('div', { class: 'hint', hidden: true, html: expl || '' });
  const bs = items.map((it, i) => { const b = h('button', { class: 'chk', type: 'button', 'aria-pressed': 'false' }, h('span', { class: 'bx' }), h('span', { html: it[0] })); b.onclick = () => { if (sel.has(i)) sel.delete(i); else { if (pick === 1) sel.clear(); sel.add(i); } bs.forEach((x, j) => { x.setAttribute('aria-pressed', String(sel.has(j))); x.classList.remove('ok', 'no'); }); fb.textContent = ''; }; return b; });
  const chk = btn('Überprüfen', () => {
    if (sel.size !== pick) { fb.className = 'fb no'; fb.textContent = pick === 1 ? 'Kreuze genau eine Antwort an.' : `Kreuze genau ${pick} Antworten an.`; return; }
    let ok = true; bs.forEach((b, j) => { const r = items[j][1]; if (sel.has(j)) { b.classList.add(r ? 'ok' : 'no'); if (!r) ok = false; } else if (r) ok = false; });
    fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? 'Richtig.' : 'Noch nicht ganz. Die Begründung hilft weiter.'; if (expl) why.hidden = false; if (ok && onOk) onOk();
  }, 'primary');
  return h('div', { class: 'exc' }, h('p', { class: 'q', html: q }), bs, chk, fb, why);
}
/* Zahleneingabe mit Toleranz */
function numq(q, fields, sol, onOk) {
  const fb = h('div', { class: 'fb' }), why = h('div', { class: 'hint', hidden: true, html: sol || '' });
  const ins = fields.map(f => h('input', { class: 'num', type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': f.l.replace(/<[^>]+>/g, '') }));
  let tries = 0;
  const check = () => {
    let ok = true, bad = false; fields.forEach((f, i) => { const v = parseNum(ins[i].value); if (!isFinite(v)) bad = true; else if (Math.abs(v - f.a) > (f.tol ?? .011)) ok = false; });
    if (bad) { fb.className = 'fb no'; fb.textContent = 'Bitte in jedes Feld eine Zahl eingeben.'; return; }
    tries++; fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? 'Richtig.' : tries < 2 ? 'Noch nicht. Versuch es noch einmal oder öffne den Lösungsweg.' : 'Noch nicht. Der Lösungsweg steht jetzt darunter.';
    if (ok || tries >= 2) why.hidden = false; if (ok && onOk) onOk();
  };
  ins.forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') check(); }));
  return h('div', { class: 'exc' }, h('p', { class: 'q', html: q }), h('div', { class: 'ansrow' }, fields.map((f, i) => [h('span', { html: f.l }), ins[i], f.u ? h('span', { html: f.u }) : null]), btn('Prüfen', check, 'primary')), fb, why);
}
function denkfalle(claim, resolve, onOpen) { return felix(claim, resolve, onOpen); }
function felix(claim, resolve, onOpen) {
  const res = h('div', { class: 'fxr', hidden: true }, resolve.map(r => typeof r === 'string' ? P(r) : r));
  const b = btn('Stimmt das? Auflösen', () => { res.hidden = !res.hidden; b.textContent = res.hidden ? 'Stimmt das? Auflösen' : 'Auflösung ausblenden'; if (!res.hidden && onOpen) onOpen(); }, 'ghost');
  return h('div', { class: 'felix denkfalle' }, h('div', { class: 'fxh' }, h('span', { html: ICON.lupe }), 'Denkfalle'), h('p', { class: 'fxc', html: claim }), b, res);
}
function anna(html) { return h('div', { class: 'anna' }, h('b', {}, 'Anna fragt nach'), h('p', { html })); }
/* Rechnung Schritt für Schritt. DEC[Schritt][Zeile] = [Frage, falsch 1, falsch 2, Begründung]: Dort entscheidet man, wie es weitergeht. */
const DEC = {};
function stepper(steps, onEnd) {
  let k = 1, asked = new Set(); const dec = DEC[BUILD_ID] || {}, eqs = h('div', { class: 'eqs' }), dots = h('div', { class: 'dots' }), ask = h('div', { class: 'dec' });
  const bP = btn('Zurück', () => { k = Math.max(1, k - 1); draw(); }), bN = btn('Nächste Zeile', () => { k = Math.min(steps.length, k + 1); draw(); }, 'primary nx');
  const open = () => dec[k] && !asked.has(k);
  function choice() {
    ask.innerHTML = ''; if (!open()) return; const [q, w1, w2, why] = dec[k], fb = h('p', { class: 'decf', hidden: true });
    const bs = shuffle([[steps[k][0], 1], [w1, 0], [w2, 0]]).map(([t, ok]) => { const b = h('button', { class: 'opt deco', type: 'button', html: t }); if (ok) b.dataset.ok = '1'; b.onclick = () => { if (ok) { asked.add(k); k++; draw(); } else { b.classList.add('no'); b.disabled = true; fb.hidden = false; fb.innerHTML = why; } }; return b; });
    ask.append(h('p', { class: 'decq', html: q }), h('div', { class: 'opts' }, bs), fb);
  }
  function draw() { eqs.innerHTML = ''; steps.slice(0, k).forEach((s, i) => eqs.append(h('div', { class: 'eq' + (i === k - 1 ? ' last' : '') }, h('div', { class: 'e', html: s[0] }), s[1] ? h('div', { class: 'w', html: s[1] }) : null))); for (let j = k; j < steps.length; j++) eqs.append(h('div', { class: 'eq ghost', 'aria-hidden': 'true' })); dots.innerHTML = ''; steps.forEach((_, i) => dots.append(h('i', { class: i < k ? 'on' : '' }))); bP.disabled = k === 1; choice(); bN.hidden = !!open(); bN.disabled = k === steps.length; if (k === steps.length && onEnd) onEnd(); }
  draw(); return h('div', { class: 'steps' }, eqs, ask, h('div', { class: 'nav' }, bP, dots, bN));
}
/* Zuordnen: links antippen, dann rechts */
function pair(q, items, opts, onOk) {
  // items: [[html, key]], opts: [[html, key]]
  let sel = null; const done = new Set(), fb = h('div', { class: 'fb' }), cols = ['var(--dx)', 'var(--dy)', 'var(--left)', 'var(--right)', 'var(--rise)', 'var(--gold)'];
  const L = items.map(([t, k], i) => { const b = h('button', { class: 'pr', type: 'button', html: t }); b.onclick = () => { if (done.has(i)) return; sel = i; L.forEach((x, j) => x.classList.toggle('sel', j === i)); fb.textContent = 'Jetzt rechts das Passende antippen.'; fb.className = 'fb'; }; return b; });
  const used = new Set();
  const R = opts.map(([t, k], j) => { const b = h('button', { class: 'pr', type: 'button', html: t }); b.onclick = () => {
    if (sel == null) { fb.className = 'fb'; fb.textContent = 'Zuerst links etwas antippen.'; return; }
    if (items[sel][1] === k && !used.has(j)) { const c = cols[done.size % cols.length]; done.add(sel); used.add(j); [L[sel], b].forEach(x => { x.classList.add('ok'); x.classList.remove('sel'); x.style.setProperty('--pc', c); x.dataset.n = done.size; }); sel = null; fb.className = 'fb ok'; fb.textContent = done.size === items.length ? 'Alles richtig zugeordnet.' : 'Passt.'; if (done.size === items.length && onOk) onOk(); }
    else { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); fb.className = 'fb no'; fb.textContent = 'Das passt nicht. Versuch ein anderes.'; }
  }; return b; });
  return h('div', { class: 'exc' }, q ? h('p', { class: 'q', html: q }) : null, h('div', { class: 'pairs' }, h('div', { class: 'pcol' }, L), h('div', { class: 'pcol' }, R)), fb);
}
/* Graph auswählen */
function pickGraph(q, f, opts, o, onOk) {
  const fb = h('div', { class: 'hint', hidden: true }), bs = opts.map(([g, ok, why]) => { const b = h('button', { class: 'opt gopt', type: 'button' }, mini(g, Object.assign({ col: 'var(--dx)' }, o))); b.onclick = () => { bs.forEach(x => x.classList.remove('ok', 'no')); b.classList.add(ok ? 'ok' : 'no'); fb.hidden = false; fb.innerHTML = (ok ? '<b>Richtig.</b> ' : '<b>Noch nicht.</b> ') + why; if (ok && onOk) onOk(); }; return b; });
  return h('div', { class: 'exc' }, h('p', { class: 'q', html: q }), h('div', { class: 'gpick' }, h('div', {}, mini(f, o), h('div', { class: 'cap', style: 'padding:4px 0' }, 'Graph von f')), h('div', { class: 'opts', style: 'margin:0' }, bs)), fb);
}
/* kleine Toast-Meldung */
function toast(html) {
  let t = document.querySelector('.toast'); if (!t) { t = h('div', { class: 'toast', role: 'status' }); document.body.append(t); }
  t.innerHTML = html; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2600);
}

/* ================= Entdeckungen: versteckte Fenster ================= */
const XK = {
  geschichte: ['Geschichte', '<svg viewBox="0 0 24 24" fill="none"><path d="M4 20h16M6 20V9M10 20V9M14 20V9M18 20V9M3 9l9-5 9 5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'],
  trivia: ['Wusstest du?', '<svg viewBox="0 0 24 24" fill="none"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'],
  video: ['Video', '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M10 9v6l5-3z" fill="currentColor"/></svg>'],
  podcast: ['Podcast', '<svg viewBox="0 0 24 24" fill="none"><rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'],
  warum: ['Warum stimmt das?', '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17.2v.3" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'],
  tueftler: ['Für Tüftler', '<svg viewBox="0 0 24 24" fill="none"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>']
};
const EXT_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* Geprüfte Links */
/* Geprüfte Quellen: yt = YouTube-ID, mp3 = Audiodatei, prev = eigene Vorschau-Animation */
const LNK = {};
function ext(kind, title, o = {}) { return Object.assign({ kind, title }, o); }
const PLAY = '<svg viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="31" fill="rgba(255,255,255,.95)"/><path d="M26 19v26l21-13z" fill="#0B1D1D"/></svg>';
const canStream = () => /^https?:$/.test(location.protocol);
/* YouTube: eigenes Vorschaubild, beim Klick der Player. Wo die Umgebung das nicht erlaubt, ein klarer Hinweis mit Link. */
function ytBox(L) {
  const box = h('div', { class: 'media vid' }); let thumb = false;
  const poster = () => {
    box.innerHTML = ''; const b = h('button', { class: 'mposter' + (thumb ? ' thumb' : ''), type: 'button', style: thumb ? `background-image:url(https://i.ytimg.com/vi/${L.yt}/hqdefault.jpg)` : '' }, h('span', { class: 'mplay', html: PLAY }), h('span', { class: 'mcap' }, h('small', {}, L.src + (L.dur ? ' · ' + L.dur : '')), h('b', {}, L.t)));
    b.onclick = () => {
      if (canStream() && thumb) { box.innerHTML = ''; box.append(h('iframe', { src: `https://www.youtube-nocookie.com/embed/${L.yt}?autoplay=1&rel=0&cc_load_policy=1`, title: L.t, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' })); }
      else { b.querySelector('.mcap small').textContent = 'In dieser Ansicht lässt sich das Video nicht einbetten'; b.querySelector('.mcap b').textContent = 'Unten auf „Auf YouTube ansehen“ tippen.'; b.classList.add('blocked'); }
    };
    box.append(b);
  };
  const im = new Image(); im.onload = () => { if (im.naturalWidth > 200) { thumb = true; if (!box.querySelector('iframe')) poster(); } }; im.src = `https://i.ytimg.com/vi/${L.yt}/hqdefault.jpg`;
  poster(); box._reset = () => { if (box.querySelector('iframe')) poster(); }; return box;
}
function audioBox(L) {
  const a = h('audio', { controls: true, preload: 'none', src: L.mp3 }), note = h('div', { class: 'lkn', hidden: true }, 'In dieser Ansicht lässt sich die Folge nicht abspielen. Über „Folge öffnen“ geht es zum Original.');
  a.addEventListener('error', () => { note.hidden = false; });
  const box = h('div', { class: 'media aud' }, h('div', { class: 'pod' }, h('span', { class: 'podi', html: XK.podcast[1] }), h('div', {}, h('small', {}, L.src + (L.dur ? ' · ' + L.dur : '')), h('b', {}, L.t))), a, note);
  box._reset = () => { try { a.pause(); } catch (_) { } }; return box;
}
/* Vorschau-Animationen für Artikel */
const PREV = {
  monster(sv, t) {
    const W = 320, H = 180, z = Math.pow(3, (t * .35) % 3), cx = .3, w = 1.4 / z, f = x => { let s = 0; for (let n = 0; n < 14; n++) s += Math.pow(.5, n) * Math.cos(Math.pow(3, n) * Math.PI * x); return s; }, y0 = f(cx);
    let d = ''; for (let i = 0; i <= 600; i++) { const x = cx - w + 2 * w * i / 600, y = f(x); d += (i ? 'L' : 'M') + (i / 600 * W).toFixed(1) + ' ' + (H / 2 - (y - y0) / w * 55).toFixed(1); }
    sv.innerHTML = `<rect width="${W}" height="${H}" fill="#102726"/><path d="${d}" fill="none" stroke="#5FD4E6" stroke-width="2"/><text x="14" y="26" fill="#F2C14E" font-weight="800" font-size="18">${fmt(z, 1)}×</text><text x="14" y="168" fill="#93ABA5" font-size="10">Weierstraß-Funktion, ständig vergrößert</text>`;
  },
  barrel(sv, t) {
    const u = (Math.sin(t * 1.2) + 1) / 2, L = 40 + u * 175;
    sv.innerHTML = `<rect width="320" height="180" fill="#102726"/><path d="M70 40Q160 18 250 40Q266 90 250 140Q160 162 70 140Q54 90 70 40Z" fill="#6B4A2B" stroke="#C99A60" stroke-width="3"/>${[90, 130, 170, 210].map(x => `<path d="M${x} ${33 - Math.abs(x - 160) * .02}Q${x + (x < 160 ? -8 : 8)} 90 ${x} ${147 + Math.abs(x - 160) * .02}" stroke="#4A3220" stroke-width="2" fill="none"/>`).join('')}<circle cx="160" cy="31" r="5" fill="#102726" stroke="#C99A60" stroke-width="2"/><line x1="160" y1="31" x2="${160 - L * .55}" y2="${31 + L * .83}" stroke="#F2C14E" stroke-width="4" stroke-linecap="round"/><text x="160" y="172" text-anchor="middle" fill="#93ABA5" font-size="10">Der Händler misst mit einem einzigen schrägen Stab</text>`;
  },
  quant(sv, t) {
    const k = (t * .5) % 1, a = Math.exp(-3 * k), b = Math.exp(-.35 * k), fl = (t * 6) % 1 < .25;
    sv.innerHTML = `<rect width="320" height="180" fill="#102726"/><text x="20" y="34" fill="#B3C6BF" font-size="13">ohne Beobachtung</text><rect x="20" y="44" width="280" height="22" rx="6" fill="#1B2A38"/><rect x="20" y="44" width="${280 * a}" height="22" rx="6" fill="#F58BBB"/><text x="20" y="104" fill="#B3C6BF" font-size="13">ständig gemessen</text><rect x="20" y="114" width="280" height="22" rx="6" fill="#1B2A38"/><rect x="20" y="114" width="${280 * b}" height="22" rx="6" fill="#5FD4E6"/>${fl ? '<circle cx="290" cy="100" r="9" fill="#F2C14E"/>' : ''}<text x="300" y="166" text-anchor="end" fill="#93ABA5" font-size="10">Anteil der noch nicht zerfallenen Teilchen (Schema)</text>`;
  },
  fall(sv, t) {
    const T = typeof STR !== 'undefined' ? STR : null, tt = T ? (t * 18) % T.Tm : 0, hh = T ? sat(T.HH, tt) : 39000 * (1 - (t % 5) / 5), v = T ? sat(T.VV, tt) * 3.6 : 0, y = 20 + (39000 - hh) / 39000 * 140;
    sv.innerHTML = `<defs><linearGradient id="fg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#060D14"/><stop offset="1" stop-color="#2A5F92"/></linearGradient></defs><rect width="320" height="180" fill="url(#fg)"/><line x1="110" x2="110" y1="20" y2="160" stroke="rgba(255,255,255,.25)" stroke-dasharray="3 4"/><circle cx="110" cy="${y}" r="7" fill="#F2C14E"/><text x="150" y="70" fill="#EEF2EA" font-size="30" font-weight="800">${fmt(v, 0)} km/h</text><text x="150" y="96" fill="#93ABA5" font-size="13">Höhe ${fmt(hh / 1000, 1)} km</text><text x="150" y="150" fill="#93ABA5" font-size="10">Modellrechnung dieser Station</text>`;
  },
  eps(sv, t) {
    const e = .25 + .2 * Math.sin(t), X = x => 40 + x * 120, Y = y => 160 - y * 30; let d = ''; for (let i = 0; i <= 100; i++) { const x = i / 50; d += (i ? 'L' : 'M') + X(x) + ' ' + Y(x * x + .2); }
    const dl = Math.sqrt(1.2 + e - .2) - 1;
    sv.innerHTML = `<rect width="320" height="180" fill="#102726"/><rect x="0" y="${Y(1.2 + e)}" width="320" height="${Y(1.2 - e) - Y(1.2 + e)}" fill="#5BD6A2" opacity=".2"/><rect x="${X(1 - dl)}" y="0" width="${X(1 + dl) - X(1 - dl)}" height="180" fill="#8398F6" opacity=".2"/><path d="${d}" fill="none" stroke="#EEF2EA" stroke-width="2.5"/><text x="14" y="24" fill="#5BD6A2" font-size="14" font-weight="700">ε = ${fmt(e, 2)}</text><text x="14" y="44" fill="#8398F6" font-size="14" font-weight="700">δ = ${fmt(dl, 2)}</text>`;
  }
};
function prevBox(key, dlg) {
  const sv = S('svg', { viewBox: '0 0 320 180', class: 'prev', role: 'img', 'aria-label': 'Vorschau' });
  const loop = t => { if (!sv.isConnected) return; if (dlg.open) PREV[key](sv, RM.matches ? 2 : t / 1000); requestAnimationFrame(loop); };
  PREV[key](sv, 2); requestAnimationFrame(loop); return sv;
}
function linkCard(L, look, dlg) {
  const media = L.yt ? ytBox(L) : L.mp3 ? audioBox(L) : L.prev ? h('a', { class: 'prevlink', href: L.u, target: '_blank', rel: 'noopener' }, prevBox(L.prev, dlg), h('span', { class: 'prevtag' }, 'Artikel öffnen ', h('span', { html: EXT_ICON }))) : null;
  const card = h('div', { class: 'lkc' }, media, h('div', { class: 'lkx' }, h('div', { class: 'lks' }, L.src + ' · ' + [L.lang, L.dur].filter(Boolean).join(' · ')), media && (L.yt || L.mp3) ? null : h('div', { class: 'lkt' }, L.t),
    look ? h('p', { class: 'lkl', html: '<b>Worauf achten:</b> ' + look }) : null,
    h('a', { class: 'btn' + (media && !L.prev ? '' : ' primary'), href: L.u, target: '_blank', rel: 'noopener', html: (L.yt ? 'Auf YouTube ansehen ' : L.mp3 ? 'Folge auf detektor.fm öffnen ' : 'Original öffnen ') + EXT_ICON })));
  card._reset = () => media && media._reset && media._reset(); return card;
}
function finds(list, key) {
  const wrap = h('div', { class: 'finds' }), row = h('div', { class: 'frow' });
  const cnt = h('span', { class: 'fcnt' });
  const upd = () => { const n = list.filter((_, i) => FOUND.has(key + ':' + i)).length; cnt.textContent = `${n} von ${list.length} entdeckt`; };
  list.forEach((x, i) => {
    const [lab, ico] = XK[x.kind], id = key + ':' + i;
    const body = h('div', { class: 'sbd' }); if (x.html) body.innerHTML = x.html;
    const dlg = h('dialog', { class: 'sheet' + (x.link && (LNK[x.link].yt) ? ' wide' : '') }, h('div', { class: 'shd' }, h('div', { class: 'sk ' + x.kind, html: ico + lab }), h('h4', { html: x.title }), x.when ? h('p', { class: 'when' }, x.when) : null), body, h('div', { class: 'sft' }, btn('Schließen', () => dlg.close())));
    let built = false, card = null;
    const b = h('button', { class: 'fchip ' + x.kind + (FOUND.has(id) ? ' seen' : ''), type: 'button', title: lab }, h('span', { class: 'fi', html: ico }), h('span', { class: 'ft' }, h('small', {}, lab), h('span', { html: x.title })));
    b.onclick = () => {
      if (!built) { built = true; if (x.build) { const el = h('div', { class: 'xbuild' }); body.prepend(el); x.build(el, dlg); } if (x.link) { card = linkCard(LNK[x.link], x.look, dlg); if (LNK[x.link].yt || LNK[x.link].mp3 || LNK[x.link].prev) body.prepend(card); else body.append(card); } }
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      if (!FOUND.has(id)) { FOUND.add(id); LS.set('om8i-found', [...FOUND]); b.classList.add('seen'); upd(); updRail(); }
    };
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { if (card) card._reset(); });
    row.append(b, dlg);
  });
  upd();
  wrap.append(h('div', { class: 'fhd' }, h('span', { class: 'fkey', html: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' }), h('b', {}, 'Für Neugierige'), cnt), row);
  return wrap;
}

/* ================= Der Pfad: Kapitel, Stationen, Schritte, Fortschritt ================= */
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { } } };
let PROG = LS.get('om8i-prog', {}); const FOUND = new Set(LS.get('om8i-found', []));
const CHAPS = [], PARTS = [], ST = []; let CHB = null, ACH = null;
let MODE = /[?&]schueler/.test(location.search) ? 's' : /[?&]lehrer/.test(location.search) ? 'l' : LS.get('om8i-mode', 's'), TOUR_ON = false;
function chapter(def) { def.nr = CHAPS.length + 1; CHAPS.push(def); CHB = def; }
function part(nr, title, sub) { PARTS.push({ ch: CHB.id, nr, title, sub }); }
function station(def) { def.ch = CHB.id; ST.push(def); def.nr = ST.filter(d => d.ch === def.ch).length; }
const chOf = id => CHAPS.find(c => c.id === id);
const chST = ch => ST.filter(d => d.ch === ch), chParts = ch => PARTS.filter(p => p.ch === ch);
const pg = id => PROG[id] || (PROG[id] = { d: [], l: 0 });
const isDone = (id, i) => pg(id).d.includes(i);
const ratio = def => Math.min(1, pg(def.id).d.length / def.steps.length);
const strip = s => String(s).replace(/<[^>]+>/g, '');
const KIND = { frage: 'Frage an die Klasse', entdecke: 'Entdecken', probiere: 'Ausprobieren', denke: 'Nachdenken', rechne: 'Gemeinsam rechnen', verstehe: 'Festhalten', matura: 'Matura', spiel: 'Herausforderung' };
const GOAL_ICON = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/></svg>';
const OK_ICON = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7 12.5l3.2 3.2L17 9" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let BUILD_ID = ''; const CTX = {}, BUILT = {}; let CUR = null; const CHPAGE = {}; let COVER = null;
const TOTAL = ch => chST(ch).reduce((s, d) => s + d.steps.length, 0), DONE = ch => chST(ch).reduce((s, d) => s + pg(d.id).d.length, 0);

function go(id, i) { location.hash = id + '/' + (i + 1); }
function buildStation(def) {
  const main = document.querySelector('main'), pt = PARTS.find(p => p.ch === def.ch && p.nr === def.part);
  const sec = h('section', { class: 'page st', id: 'pg-' + def.id });
  const stars = h('span', { class: 'hstars only-s' });
  const regie = def.regie ? h('aside', { class: 'regie only-l' }, h('b', {}, 'Regie für die Lehrperson'), h('ul', {}, def.regie.map(r => h('li', { html: r })))) : null;
  const trail = h('ol', { class: 'trail' });
  const nodes = def.steps.map((s, i) => { const b = h('button', { type: 'button', class: 'tn', title: strip(s.t) }, h('i', {}, h('span', {}, i + 1)), h('span', { class: 'tl', html: s.t })); b.onclick = () => go(def.id, i); trail.append(h('li', {}, b)); return b; });
  const box = h('div', { class: 'stepbox' });
  const prev = h('button', { class: 'nb prev', type: 'button' }), next = h('button', { class: 'nb next', type: 'button' }), info = h('div', { class: 'ninfo' });
  prev.onclick = () => stepBy(-1); next.onclick = () => stepBy(1);
  sec.append(...[regie, trail, box, h('nav', { class: 'stepnav' }, prev, info, next)].filter(Boolean)); main.append(sec);
  return BUILT[def.id] = { sec, trail, nodes, box, prev, next, info, stars, panels: [] };
}
/* Merksatz: erscheint erst nach dem Auftrag oder auf Knopfdruck */
function merkBox(html, cid) {
  const body = h('div', { class: 'mk-b', hidden: true, html });
  const b = h('button', { class: 'mk-btn', type: 'button' }, h('span', { class: 'mk-i', html: '<svg viewBox="0 0 24 24" fill="none"><path d="M6 3h12v18l-6-4-6 4z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>' }), 'Merksatz zeigen');
  const box = h('div', { class: 'merk' }, b, body);
  const open = v => { body.hidden = !v; box.classList.toggle('open', v); b.lastChild.textContent = v ? 'Merksatz ausblenden' : 'Merksatz zeigen'; };
  b.onclick = () => open(body.hidden); box.open = open; return box;
}
/* Bühne (scn.js): baut den Schritt auf und ordnet ihn auf einem Bildschirm an */
function buildStep(def, B, i) { return typeof sceneStep === 'function' ? sceneStep(def, B, i) : rawStep(def, B, i); }
function rawStep(def, B, i) {
  const s = def.steps[i], n = def.steps.length, cid = def.id + '/' + i;
  const pan = h('div', { class: 'sp' });
  const tourB = s.tour ? h('button', { class: 'tourbtn only-s', type: 'button' }, h('span', { html: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="M10 8.5v7l6-3.5z" fill="currentColor"/></svg>' }), 'Erklär mir das') : null;
  pan.append(h('div', { class: 'sp-h' }, h('div', { class: 'sp-k' }, h('span', { class: 'sp-n' }, `Schritt ${i + 1} von ${n}`), s.kind ? h('span', { class: 'sp-kind ' + s.kind }, KIND[s.kind]) : null, tourB), h('h2', { html: s.t }), s.why ? h('p', { class: 'why', html: s.why }) : null));
  let goal = null;
  if (s.task) { goal = h('div', { class: 'goal' }, h('span', { class: 'gi', html: GOAL_ICON }), h('div', { class: 'gt' }, h('b', {}, h('span', { class: 'only-s' }, 'Dein Auftrag'), h('span', { class: 'only-l' }, 'Auftrag')), h('p', { html: s.task })), h('span', { class: 'gs' }, 'offen')); pan.append(goal); }
  const body = h('div', { class: 'sp-b' }); pan.append(body);
  const ctx = CTX[cid] = { id: cid, pan, tick: fn => TICKS.push({ id: cid, fn }), shown: [], hidden: [], goal, done: msg => { if (CTX[cid] === ctx) markDone(def, i, msg); } };
  B.box.append(pan);
  BUILD_ID = cid; try { s.build(body, ctx); } catch (e) { console.error(e); body.append(h('p', { class: 'fb no' }, 'Fehler beim Aufbau: ' + e.message)); }
  if (typeof stuStep === 'function') stuStep(def, i, pan, goal, ctx);
  if (s.merk) { ctx.merk = merkBox(s.merk, cid); pan.append(ctx.merk); if (isDone(def.id, i) && MODE === 's') ctx.merk.open(true); }
  if (s.ext && s.ext.length) pan.append(finds(s.ext, cid));
  if (typeof stuEnd === 'function' && i === n - 1) stuEnd(def, pan);
  if (tourB) tourB.onclick = () => runTour(def, i, ctx);
  if (goal && isDone(def.id, i)) setGoal(goal, false);
  return pan;
}
function setGoal(goal, anim) {
  if (!goal || goal.classList.contains('ok')) return;
  goal.classList.add('ok'); goal.querySelector('.gi').innerHTML = OK_ICON; goal.querySelector('.gs').textContent = 'geschafft';
  if (anim && !RM.matches) { goal.classList.add('pop'); const gi = goal.querySelector('.gi'); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, d = 34 + Math.random() * 26, sp = h('i', { class: 'spark', style: `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--c:var(--${['dx', 'dy', 'gold', 'rise'][k % 4]})` }); gi.append(sp); setTimeout(() => sp.remove(), 900); } }
}
function markDone(def, i, msg) {
  if (TOUR_ON) return;
  const p = pg(def.id); if (p.d.includes(i)) return; p.d.push(i); LS.set('om8i-prog', PROG);
  const cid = def.id + '/' + i, c = CTX[cid], goal = c && c.goal;
  if (goal) setGoal(goal, true);
  if (c && c.onDone) c.onDone(msg, true); else if (c && c.merk && MODE === 's') setTimeout(() => c.merk.open(true), 700);
  if (CUR && CUR.def === def) { updTrail(def, CUR.i); updNav(def, CUR.i); }
  updRail(); updTop();
  const all = p.d.length === def.steps.length;
  if (all || (goal && !(c && c.onDone))) toast(all ? `<b>Station ${def.nr} geschafft.</b> ${def.steps.length} von ${def.steps.length} Schritten erledigt.` : (msg || '<b>Auftrag erfüllt.</b> Weiter geht es mit dem nächsten Schritt.'));
}
function updTrail(def, i) { const B = BUILT[def.id]; B.nodes.forEach((b, j) => { b.classList.toggle('cur', j === i); b.classList.toggle('done', isDone(def.id, j)); b.setAttribute('aria-current', j === i ? 'step' : 'false'); }); }
function updNav(def, i) {
  const B = BUILT[def.id], n = def.steps.length, s = def.steps[i], L = chST(def.ch), k = L.indexOf(def), pS = L[k - 1], nS = L[k + 1];
  B.prev.innerHTML = i > 0 ? `<small>Zurück</small><span>${strip(def.steps[i - 1].t)}</span>` : pS ? `<small>Vorige Station</small><span>${pS.short}</span>` : '<small>Zurück</small><span>Zum Kapitelüberblick</span>';
  B.next.innerHTML = i < n - 1 ? `<small>Weiter zu Schritt ${i + 2}</small><span>${strip(def.steps[i + 1].t)}</span>` : nS ? `<small>Nächste Station</small><span>${nS.short}</span>` : '<small>Kapitel geschafft</small><span>Zum Kapitelüberblick</span>';
  const ready = !s.task || isDone(def.id, i); B.next.classList.toggle('ready', ready);
  B.info.innerHTML = `<b>${pg(def.id).d.length} / ${n}</b><span>Schritte erledigt</span>`;
}
function stepBy(dir) {
  if (!CUR) { const L = chST(ACH || CHAPS[0].id); if (dir > 0 && CURRENT && CURRENT.startsWith('k-')) go(L[0].id, 0); return; }
  const { def, i } = CUR, L = chST(def.ch), k = L.indexOf(def), n = def.steps.length;
  if (dir > 0) { if (i < n - 1) go(def.id, i + 1); else if (L[k + 1]) go(L[k + 1].id, 0); else location.hash = 'k-' + def.ch; }
  else { if (i > 0) go(def.id, i - 1); else if (L[k - 1]) go(L[k - 1].id, L[k - 1].steps.length - 1); else location.hash = 'k-' + def.ch; }
}
function leaveCurrent() { if (typeof stopTour === 'function') stopTour(); if (CURRENT && CTX[CURRENT]) CTX[CURRENT].hidden.forEach(f => f()); }
function setChapter(ch) { if (ACH === ch) return; ACH = ch; buildRail(); }
function show(id, i) {
  const def = ST.find(d => d.id === id); if (!def) return showCover();
  i = clamp(i | 0, 0, def.steps.length - 1); setChapter(def.ch);
  const B = BUILT[def.id] || buildStation(def), same = CUR && CUR.def === def, dir = same ? Math.sign(i - CUR.i) : 0;
  leaveCurrent();
  if (!B.panels[i]) B.panels[i] = buildStep(def, B, i);
  document.querySelectorAll('.page.on').forEach(p => p.classList.remove('on')); B.sec.classList.add('on'); B.sec.classList.toggle('s1', i === 0);
  B.panels.forEach((p, j) => { if (p) p.classList.toggle('on', j === i); });
  const pan = B.panels[i]; pan.classList.remove('fw', 'bw'); void pan.offsetWidth; if (dir) pan.classList.add(dir > 0 ? 'fw' : 'bw');
  CUR = { def, i }; CURRENT = def.id + '/' + i; pg(def.id).l = i; pg(def.id).t = Date.now(); LS.set('om8i-prog', PROG);
  if (!def.steps[i].task && !isDone(def.id, i)) markDone(def, i);
  updTrail(def, i); updNav(def, i); updRail(); updTop();
  document.querySelector('.tb-n').textContent = def.nr; document.querySelector('.tb-t').innerHTML = `<b>${def.short}</b>${def.hook ? `<span>${def.hook.q}</span>` : ''}`;
  document.title = def.short + ' · ' + chOf(def.ch).title; document.body.classList.remove('menu');
  if (location.hash !== `#${def.id}/${i + 1}`) history.replaceState(null, '', `#${def.id}/${i + 1}`);
  window.scrollTo(0, 0); { const t = B.trail, n = B.nodes[i]; if (t.scrollWidth > t.clientWidth) t.scrollLeft = n.offsetLeft - t.clientWidth / 2 + 22; }
  requestAnimationFrame(() => CTX[CURRENT] && CTX[CURRENT].shown.forEach(f => f()));
}
function updTop() { const ch = ACH; document.querySelector('.prog').style.width = ch ? (100 * DONE(ch) / TOTAL(ch)) + '%' : '0'; if (typeof stuTop === 'function') stuTop(); }

/* ---------- Schiene links ---------- */
let RAIL = [];
function buildRail() {
  const rail = document.querySelector('.rail'), c = chOf(ACH); rail.innerHTML = ''; RAIL = [];
  rail.append(h('a', { class: 'brand', href: '#k-' + c.id }, h('span', { class: 'bico', html: c.icon }), h('b', {}, c.title), h('span', {}, c.sub + ' · OpenMath, 7. Klasse AHS')));
  rail.append(h('a', { class: 'allch', href: '#start' }, h('span', { html: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' }), 'Alle Kapitel der 7. Klasse'));
  chParts(c.id).forEach(pt => {
    rail.append(h('h2', {}, `Teil ${pt.nr} · ${pt.title}`)); const ol = h('ol', { class: 'rtrail' });
    chST(c.id).filter(d => d.part === pt.nr).forEach(d => { const a = h('a', { class: 'st', href: '#' + d.id, 'data-id': d.id }, h('span', { class: 'n' }, h('span', {}, d.nr)), h('span', { class: 'rt' }, d.short, d.d3 ? h('span', { class: 'd3' }, '3D') : null)); RAIL.push([d, a]); ol.append(h('li', {}, a)); });
    rail.append(ol);
  });
  rail.append(h('div', { class: 'rfoot' }, h('span', { class: 'rstat' }), h('button', { class: 'linkbtn', type: 'button', onclick: () => { if (confirm('Allen Fortschritt auf diesem Gerät löschen, auch im Übungsmodul?')) { ['om8i-prog', 'om8i-found', 'om8i-stars', 'om8i-entry', 'om8i-via'].forEach(k => { try { localStorage.removeItem(k); } catch (_) { } }); location.hash = 'start'; location.reload(); } } }, 'Fortschritt zurücksetzen')));
}
function updRail() {
  RAIL.forEach(([d, a]) => { const r = ratio(d); a.style.setProperty('--p', r); a.classList.toggle('full', r >= 1); a.classList.toggle('part', r > 0 && r < 1); if (CUR && CUR.def === d) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const rs = document.querySelector('.rstat'); if (rs && ACH) rs.innerHTML = `<b>${DONE(ACH)}</b> von ${TOTAL(ACH)} Schritten · <b>${FOUND.size}</b> Entdeckungen`;
}

/* ---------- Kapitelseite mit Pfadkarte ---------- */
function nextOpen(ch) { for (const d of chST(ch)) { const i = d.steps.findIndex((_, j) => !isDone(d.id, j)); if (i >= 0) return [d, i]; } return null; }
function prologBox(c) {
  const P = c.prolog, media = (P.media || []).filter(k => LNK[k]), body = h('div', { class: 'prbody' });
  const box = h('section', { class: 'prolog' }, h('div', { class: 'prhead' }, h('span', { class: 'prk' }, 'Wie alles begann · ' + P.when), h('h2', {}, P.title)), body);
  body.append(h('div', { class: 'prtxt', html: P.html }));
  if (P.ask) body.append(h('div', { class: 'prask' }, h('b', {}, 'Frage an die Klasse'), h('span', { html: P.ask })));
  if (P.widget) { const w = h('div', { class: 'prwid' }); P.widget(w); box.append(w); }
  if (media.length) box.append(h('div', { class: 'prmedia' }, media.map(k => linkCard(LNK[k], '', { open: true }))));
  return box;
}
function showChapter(id) {
  const c = chOf(id); if (!c) return showCover();
  leaveCurrent(); setChapter(id);
  const P = CHPAGE[id] || buildChapter(c), { sec, resume, mapBox, list, extra } = P;
  mapBox.innerHTML = ''; mapBox.append(mapSVG(id));
  mapBox.append(tabList([c]));
  const nx = nextOpen(id), started = DONE(id) > 0;
  resume.innerHTML = ''; resume.append(h('div', { class: 'rtxt' }, h('b', {}, nx ? (started ? 'Weiter, wo es zuletzt aufgehört hat' : 'Bereit für den ersten Schritt?') : 'Alle Stationen geschafft.'), h('span', {}, nx ? `Station ${nx[0].nr} · ${nx[0].short} · Schritt ${nx[1] + 1}` : `${TOTAL(id)} Schritte, ${FOUND.size} Entdeckungen geöffnet`)),
    typeof vChapLink === 'function' ? vChapLink(id) : null, nx ? h('a', { class: 'btn primary big', href: `#${nx[0].id}/${nx[1] + 1}` }, started ? 'Weiter' : 'Los geht’s', h('span', { html: ARROW })) : null);
  extra.innerHTML = ''; if (typeof stuChapter === 'function') stuChapter(c, extra);
  document.querySelectorAll('.page.on').forEach(p => p.classList.remove('on')); sec.classList.add('on');
  CUR = null; CURRENT = 'k-' + id; updRail(); updTop();
  document.querySelector('.tb-n').textContent = '◆'; document.querySelector('.tb-t').textContent = c.title + ' · Überblick'; document.title = c.title + ' · OpenMath 7. Klasse'; document.body.classList.remove('menu');
  window.scrollTo(0, 0);
}

/* ---------- Deckblatt: Kapitel und Modus ---------- */
let COVER_LATER = [];
function showCover() {
  if (!COVER) buildCover(); leaveCurrent();
  COVER.upd();
  document.querySelectorAll('.page.on').forEach(p => p.classList.remove('on')); COVER.sec.classList.add('on');
  CUR = null; CURRENT = 'start'; document.querySelector('.prog').style.width = '0';
  document.querySelector('.tb-n').textContent = '7'; document.querySelector('.tb-t').textContent = 'OpenMath · 7. Klasse'; document.title = 'OpenMath · 7. Klasse AHS'; document.body.classList.remove('menu');
  if (typeof stuTop === 'function') stuTop();
  window.scrollTo(0, 0);
}
function setMode(m) {
  MODE = m === 's' ? 's' : 'l'; LS.set('om8i-mode', MODE);
  const b = document.body; b.classList.toggle('ms', MODE === 's'); b.classList.toggle('ml', MODE === 'l');
  if (MODE === 's') { b.classList.remove('regie-on', 'beamer'); document.querySelectorAll('[data-a=regie],[data-a=beam]').forEach(x => x.setAttribute('aria-pressed', 'false')); }
  document.querySelectorAll('.tmode button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.m === MODE)));
  /* Merksätze im Schülermodus nach erledigtem Auftrag offen */
  Object.entries(CTX).forEach(([cid, c]) => { if (!c.merk) return; const [id, i] = cid.split('/'); if (MODE === 's' && isDone(id, +i)) c.merk.open(true); });
  updRail(); updTop();
  if (CURRENT && CURRENT.startsWith('k-')) showChapter(CURRENT.slice(2));
}
function route() {
  const hs = decodeURIComponent(location.hash.slice(1));
  if (!hs || hs === 'start') return showCover();
  if (hs.startsWith('k-')) return showChapter(hs.slice(2));
  const [id, k] = hs.split('/'), def = ST.find(d => d.id === id); if (!def) return showCover();
  const open = def.steps.findIndex((_, j) => !isDone(id, j));
  show(id, k ? (+k - 1) : (open >= 0 ? open : 0));
}
function boot() {
  ACH = null; setChapter(CHAPS[0].id);
  const root = document.documentElement, body = document.body;
  const Z = [.85, 1, 1.15, 1.3, 1.45, 1.6]; let zi = clamp(+LS.get('om-fz', 1), 0, 5);
  const setZ = i => { zi = clamp(i, 0, 5); root.style.setProperty('--fz', Z[zi]); document.querySelector('.zval').textContent = Math.round(Z[zi] * 100) + ' %'; LS.set('om-fz', zi); };
  let th = 'light'; try { th = localStorage.getItem('om-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (_) { }
  const setT = t => { th = t; root.setAttribute('data-theme', t); try { localStorage.setItem('om-theme', t); } catch (_) { } };
  const act = {
    such: () => openSearch(),
    menu: () => body.classList.toggle('menu'), zm: () => setZ(zi - 1), zp: () => setZ(zi + 1), theme: () => setT(th === 'dark' ? 'light' : 'dark'),
    regie: b => { b.setAttribute('aria-pressed', String(body.classList.toggle('regie-on'))); },
    beam: b => { const on = body.classList.toggle('beamer'); b.setAttribute('aria-pressed', String(on)); LS.set('om8i-beam', on); },
    full: b => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (_) { } }
  };
  document.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => act[b.dataset.a](b)));
  document.querySelectorAll('.tmode button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.m)));
  document.querySelector('.scrim').addEventListener('click', () => body.classList.remove('menu'));
  const layout = () => body.classList.add('nar');
  addEventListener('resize', layout); layout(); setZ(zi); setT(th); setMode(MODE);
  if (MODE === 'l' && LS.get('om8i-beam', false)) document.querySelector('[data-a=beam]').click();
  addEventListener('hashchange', route);
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,select,textarea,dialog')) return; if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); stepBy(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); stepBy(-1); }
    else if ((e.key === 'l' || e.key === 'L') && MODE === 'l') document.querySelector('[data-a=regie]').click();
    else if ((e.key === 'b' || e.key === 'B') && MODE === 'l') document.querySelector('[data-a=beam]').click();
    else if (e.key === 's' || e.key === 'S' || e.key === '/') { e.preventDefault(); openSearch(); }
    else if (e.key === 'f' || e.key === 'F') document.querySelector('[data-a=full]').click();
  });
  route();
}

/* ================= Schülerschicht: Tipps, Lösungsweg, Rundgang, Kurzcheck, Sterne, Ränge ================= */
let STARS = LS.get('om8i-stars', {}), ENTRY = LS.get('om8i-entry', {});
const LATIN = [[3, 'Summa cum laude', 'Alles richtig. Mehr Lob hat Latein nicht.'], [2, 'Magna cum laude', 'Fast alles. Ein Blick auf die Begründung, dann sitzt es.'], [1, 'Cum laude', 'Ein Anfang. Die Station noch einmal durchgehen lohnt sich.'], [0, 'Repetitio est mater studiorum', 'Wiederholung ist die Mutter des Lernens. Noch einmal durch die Station, dann klappt es.']];
const RANKS = [[0, 'Tiro', 'Frisch eingerückt. Jeder Feldherr hat so angefangen.'], [25, 'Discipulus', 'Schüler im besten Sinn: Du lernst schon mit System.'], [90, 'Calculator', 'Wer rechnen kann, wird in Rom gebraucht.'], [220, 'Quaestor', 'Dir vertraut man die Staatskasse an.'], [420, 'Consul', 'Einer von zwei an der Spitze der Republik.'], [700, 'Imperator', 'Veni, vidi, calculavi.']];
/* Eine Währung: 1 Punkt je Schritt, 2 je richtiger Kurzcheck-Frage, 4 dazu für einen Kurzcheck ohne Fehler und Tipp, dazu die Punkte aus dem Übungsmodul */
const kcMiles = d => { const st = STARS[d.id]; return st ? 2 * (st.b || 0) + (st.c ? 4 : 0) : 0; };
function miles() { return ST.reduce((m, d) => m + Math.min(d.steps.length, pg(d.id).d.length) + kcMiles(d), 0) + (typeof VS !== 'undefined' ? VS.m : 0); }
function rankOf() { const m = miles(); let r = RANKS[0], nx = null; RANKS.forEach((x, i) => { if (m >= x[0]) { r = x; nx = RANKS[i + 1] || null; } }); return { r, nx, m }; }
function laurel(n) {
  let lv = ''; for (let k = 0; k < 7; k++) { const a = (200 + k * 19) * Math.PI / 180, b = (340 - k * 19) * Math.PI / 180; [[a, 1], [b, -1]].forEach(([t, sg]) => { const x = 60 + 44 * Math.cos(t), y = 62 + 44 * Math.sin(t) * -1; lv += `<ellipse cx="${x.toFixed(1)}" cy="${(124 - y).toFixed(1)}" rx="5" ry="11" transform="rotate(${(t * 180 / Math.PI + (sg > 0 ? 90 : -90)).toFixed(0)} ${x.toFixed(1)} ${(124 - y).toFixed(1)})" fill="#3DBB88" opacity=".9"/>`; }); }
  return `<svg viewBox="0 0 120 120" width="96" height="96" aria-hidden="true">${lv}<circle cx="60" cy="62" r="30" fill="#F2C14E"/><text x="60" y="58" text-anchor="middle" font-weight="800" font-size="20" fill="#0B1D1D">${n}</text><text x="60" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="#0B1D1D">★</text></svg>`;
}
function rankBox() {
  const R = rankOf(), f = R.nx ? (R.m - R.r[0]) / (R.nx[0] - R.r[0]) : 1;
  return h('div', { class: 'rank' }, h('b', {}, `${R.r[1]} · ${R.m} ${R.m === 1 ? 'Punkt' : 'Punkte'}`), h('p', {}, R.r[2]), h('div', { class: 'rbar' }, h('i', { style: `width:${Math.round(100 * f)}%` })), h('span', { class: 'rn' }, R.nx ? `Noch ${R.nx[0] - R.m} Punkte bis ${R.nx[1]}. Punkte gibt es für jeden Schritt, jeden Kurzcheck und jede gelöste Aufgabe.` : 'Alle Ränge erreicht.'));
}
function stuTop() { const t = document.querySelector('.tstars'); if (!t) return; const R = rankOf(); t.textContent = `${R.m} ${R.m === 1 ? 'Punkt' : 'Punkte'} · ${R.r[1]}`; }

/* ---------- Tipps und Lösungsweg im Auftrag ---------- */
function solWay(lines) {
  const out = h('div', { class: 'eqs' }), info = h('p', { class: 'swi' }, 'Zwei Möglichkeiten: zusehen oder selbst mitdenken.'), ctl = h('div', { class: 'swc' });
  let timer = null; const stop = () => { clearTimeout(timer); timer = null; };
  const line = k => h('div', { class: 'eq' }, h('div', { class: 'e', html: lines[k][0] }), lines[k][1] ? h('div', { class: 'w', html: lines[k][1] }) : null);
  const reset = () => { stop(); out.innerHTML = ''; ctl.innerHTML = ''; ctl.append(bShow, bWith); info.textContent = 'Zwei Möglichkeiten: zusehen oder selbst mitdenken.'; };
  const bShow = btn('Zeig es mir', () => { reset(); ctl.innerHTML = ''; info.textContent = 'Zeile für Zeile:'; let k = 0; const nx = () => { out.append(line(k)); k++; if (k < lines.length) timer = setTimeout(nx, RM.matches ? 0 : 1900); else { info.textContent = 'Das war der ganze Weg.'; ctl.append(btn('Noch einmal', reset, 'ghost')); } }; nx(); }, 'primary');
  const bWith = btn('Ich rechne mit', () => {
    reset(); ctl.innerHTML = ''; let k = 0, mine = 0;
    const ask = () => {
      if (k >= lines.length) { info.innerHTML = `<b>${mine} von ${lines.length}</b> Zeilen hattest du selbst. ${mine === lines.length ? 'Stark.' : mine >= lines.length / 2 ? 'Gut, den Rest schaffst du beim nächsten Mal.' : 'Sieh dir die Zeilen noch einmal in Ruhe an.'}`; ctl.innerHTML = ''; ctl.append(btn('Noch einmal', reset, 'ghost')); return; }
      info.innerHTML = `Überleg dir Zeile ${k + 1}, am besten auf Papier.`; ctl.innerHTML = '';
      const b = btn('Zeile zeigen', () => { out.append(line(k)); ctl.innerHTML = ''; info.textContent = 'Hattest du das auch?'; ctl.append(btn('Ja', () => { mine++; k++; ask(); }, 'primary'), btn('Nein', () => { k++; ask(); })); });
      b.disabled = true; ctl.append(b); timer = setTimeout(() => { b.disabled = false; }, RM.matches ? 0 : 2500);
    }; ask();
  });
  reset();
  const el = h('div', { class: 'solway steps' }, h('div', { class: 'swh' }, h('b', {}, 'Lösungsweg'), info), out, ctl); el.stop = stop; return el;
}
function stuStep(def, i, pan, goal, ctx) {
  const s = def.steps[i]; if (!goal || !(s.tips || s.sol)) return;
  const tips = s.tips || [], box = h('div', { class: 'tipbox only-s' }), area = h('div', { class: 'tiparea' });
  let lv = 0, sw = null; const labs = ['Denkanstoß', 'Ansatz'];
  const b = h('button', { class: 'tipbtn', type: 'button' });
  const lab = () => { b.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>' + (lv < tips.length ? (lv ? 'Noch ein Tipp' : 'Tipp') : 'Zum Lösungsweg'); b.hidden = lv > tips.length || (lv === tips.length && !s.sol); };
  b.onclick = () => {
    if (lv < tips.length) area.append(h('div', { class: 'tip' }, h('small', {}, labs[lv] || 'Tipp'), h('p', { html: tips[lv] })));
    else if (s.sol && !sw) { sw = solWay(s.sol); area.append(sw); ctx.hidden.push(() => sw.stop()); }
    lv++; lab(); ctx.usedTip = true;
  };
  lab(); box.append(b, area); goal.querySelector('.gt').append(box);
}

/* ---------- Kurzcheck ---------- */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function qWidget(q, onAns, opt = {}) {
  /* q: {q, o:[...], a} oder {q, n, tol, l, u}; dazu tip, why */
  const box = h('div', { class: 'kq' }), fb = h('div', { class: 'kfb', hidden: true }); let answered = false, usedTip = false;
  box.append(h('p', { class: 'kqq', html: q.q }));
  const fin = ok => { if (answered) return; answered = true; fb.hidden = false; fb.className = 'kfb ' + (ok ? 'ok' : 'no'); fb.innerHTML = (ok === null ? '<b>Kein Problem.</b> ' : ok ? '<b>Richtig.</b> ' : '<b>Leider nicht.</b> ') + (q.why || ''); if (tb) tb.hidden = true; onAns(ok, usedTip); };
  if (q.o) { const bs = q.o.map((o, k) => { const b = h('button', { class: 'opt', type: 'button', html: o }); b.onclick = () => { if (answered) return; bs[q.a].classList.add('ok'); if (k !== q.a) b.classList.add('no'); fin(k === q.a); }; return b; }); box.append(h('div', { class: 'opts' }, bs)); }
  else { const inp = h('input', { class: 'num', type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Antwort' }); const go = () => { const v = parseNum(inp.value); if (!isFinite(v)) { inp.focus(); return; } const ok = Math.abs(v - q.n) <= (q.tol ?? .011); inp.classList.add(ok ? 'ok' : 'no'); if (!ok) fb.dataset.sol = q.n; fin(ok); if (!ok) fb.insertAdjacentHTML('afterbegin', `Richtig wäre <b>${fmt(q.n, 4)}</b>. `); }; inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); box.append(h('div', { class: 'ansrow' }, q.l ? h('span', { html: q.l }) : null, inp, q.u ? h('span', { html: q.u }) : null, btn('Prüfen', go, 'primary'))); }
  const tb = q.tip && !opt.noTip ? btn('Tipp', () => { usedTip = true; tb.replaceWith(h('div', { class: 'tip' }, h('small', {}, 'Tipp'), h('p', { html: q.tip }))); }, 'ghost') : null;
  if (opt.dunno) box.append(btn('Weiß ich nicht', () => fin(null), 'ghost'));
  if (tb) box.append(tb); box.append(fb); return box;
}
function sheet(title, kicker) {
  const body = h('div', { class: 'sbd kbody' }), foot = h('div', { class: 'sft' });
  const dlg = h('dialog', { class: 'sheet kc' }, h('div', { class: 'shd' }, h('div', { class: 'sk trivia' }, kicker), h('h4', { html: title })), body, foot);
  dlg.addEventListener('close', () => setTimeout(() => dlg.remove(), 50)); document.body.append(dlg); dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '');
  return { dlg, body, foot };
}
function runCheck(def, after) {
  const pool = shuffle(def.check).slice(0, 3).map(g => typeof g === 'function' ? g() : g);
  const { dlg, body, foot } = sheet('Kurzcheck: ' + def.short, 'Drei Fragen, jedes Mal neue Zahlen');
  let k = 0, right = 0, tipUsed = false; const dots = h('div', { class: 'kdots' }, pool.map(() => h('i')));
  const nextB = btn('Nächste Frage', () => { k++; ask(); }, 'primary'); nextB.hidden = true;
  foot.append(dots, nextB, btn('Schließen', () => dlg.close(), 'ghost'));
  const ask = () => {
    body.innerHTML = ''; nextB.hidden = true;
    if (k >= pool.length) return result();
    body.append(h('p', { class: 'kn' }, `Frage ${k + 1} von ${pool.length}`), qWidget(pool[k], (ok, t) => { if (t) tipUsed = true; if (ok) right++; dots.children[k].className = ok ? 'ok' : 'no'; nextB.hidden = false; nextB.textContent = k < pool.length - 1 ? 'Nächste Frage' : 'Auswertung'; }));
  };
  const result = () => {
    const st = STARS[def.id] || (STARS[def.id] = { b: 0, c: false }), before = kcMiles(def);
    st.b = Math.max(st.b || 0, right); if (right === pool.length && !tipUsed) st.c = true; LS.set('om8i-stars', STARS);
    const L = LATIN.find(x => right >= x[0]), gain = kcMiles(def) - before;
    body.append(h('div', { class: 'kres' }, h('span', { class: 'kl', html: laurel(right) }), h('div', {}, h('small', {}, `${right} von ${pool.length} richtig${tipUsed ? ', mit Tipp' : ''}`), h('b', {}, L[1]), h('p', {}, L[2]), h('p', { class: 'kst' }, gain > 0 ? `+${gain} Punkte` : 'Keine neuen Punkte, dein bestes Ergebnis zählt.'), right === pool.length && tipUsed ? h('p', { class: 'kn' }, 'Vier Punkte mehr gibt es, wenn alles ohne Tipp klappt.') : null)));
    nextB.hidden = false; nextB.textContent = 'Noch ein Durchgang'; nextB.onclick = () => { dlg.close(); runCheck(def, after); };
    updRail(); updTop(); after && after();
  };
  ask();
}
function stuEnd(def, pan) {
  if (!def.check) return;
  const st = h('span', { class: 'kcst' }), upd = () => { const b = STARS[def.id]; st.textContent = b ? `bisher ${b.b} von 3` : ''; };
  const el = h('div', { class: 'kcbox only-s' }, h('div', {}, h('b', {}, 'Kurzcheck zur Station'), h('p', {}, 'Drei Fragen mit neuen Zahlen')), st, btn('Kurzcheck starten', () => runCheck(def, upd), 'primary'));
  upd(); pan.append(el);
}

/* ---------- Wo stehe ich? ---------- */
function stuChapter(c, extra) {
  const list = chST(c.id).filter(d => d.check), any = list.some(d => d.id in ENTRY);
  const sum = h('div', { class: 'eres' });
  if (any) { const ok = list.filter(d => ENTRY[d.id] === true), no = list.filter(d => ENTRY[d.id] === false); sum.append(h('p', {}, h('b', {}, 'Sitzt schon: '), ok.length ? ok.map(d => d.short).join(', ') : 'noch nichts'), h('p', {}, h('b', {}, 'Üben: '), no.length ? no.map(d => d.short).join(', ') : 'nichts, sehr gut'), no.length ? h('a', { class: 'btn', href: '#' + no[0].id }, 'Einsteigen bei ' + no[0].short, h('span', { html: ARROW })) : null); }
  extra.append(h('div', { class: 'entry' }, h('div', {}, h('b', {}, 'Wo stehe ich?'), h('p', {}, `Eine Frage pro Station, ${list.length} insgesamt. „Weiß ich nicht“ ist erlaubt. Danach siehst du, wo du einsteigen solltest.`)), btn(any ? 'Noch einmal prüfen' : 'Einstiegscheck starten', () => runEntry(c), 'primary'), sum));
}
function runEntry(c) {
  const list = chST(c.id).filter(d => d.check); let k = 0;
  const { dlg, body, foot } = sheet('Wo stehe ich?', c.title + ' · Einstiegscheck');
  const nextB = btn('Weiter', () => { k++; ask(); }, 'primary'); nextB.hidden = true; foot.append(nextB, btn('Schließen', () => dlg.close(), 'ghost'));
  const ask = () => {
    body.innerHTML = ''; nextB.hidden = true;
    if (k >= list.length) { LS.set('om8i-entry', ENTRY); const no = list.filter(d => ENTRY[d.id] === false); body.append(h('p', {}, h('b', {}, `${list.length - no.length} von ${list.length}`), ' Stationen sitzen schon.'), no.length ? h('p', {}, 'Am besten einsteigen bei ', h('b', {}, no[0].short), '. Die anderen sind auf der Karte rosa beschriftet.') : h('p', {}, 'Alles sitzt. Hol dir mit den Kurzchecks die Punkte.')); nextB.hidden = false; nextB.textContent = no.length ? 'Zur Station ' + no[0].nr : 'Fertig'; nextB.onclick = () => { dlg.close(); if (no.length) location.hash = no[0].id; else showChapter(c.id); }; dlg.addEventListener('close', () => { if (CURRENT === 'k-' + c.id) showChapter(c.id); }); return; }
    const d = list[k], g = d.check[0], q = typeof g === 'function' ? g() : g;
    body.append(h('p', { class: 'kn' }, `Station ${d.nr} von ${list.length} · ${d.short}`), qWidget(q, ok => { ENTRY[d.id] = ok === true; nextB.hidden = false; }, { dunno: true, noTip: true }));
  };
  ask();
}

/* ---------- Erklär mir das: Rundgang ---------- */
let TOUR = null;
function stopTour() { if (TOUR) TOUR.end(true); }
function runTour(def, i, ctx) {
  stopTour();
  const s = def.steps[i], lines = s.tour, pan = ctx.pan; TOUR_ON = true; let acted = false;
  const finger = h('div', { class: 'tfinger' }), frame = h('div', { class: 'tframe' }), txt = h('p', { class: 'tt' }), dots = h('div', { class: 'tdots' }, lines.map(() => h('i')));
  const bP = btn('Pause', () => { paused ? resume() : pause(); }), bN = btn('Weiter', () => { clearTimeout(tm); step(); }, 'primary'), bX = btn('Beenden', () => end(false), 'ghost');
  const bar = h('div', { class: 'tbar', role: 'status' }, h('div', { class: 'tlab' }, 'Erklär mir das'), txt, h('div', { class: 'tctl' }, dots, bP, bN, bX));
  document.body.append(frame, finger, bar); document.body.classList.add('touring');
  let k = -1, paused = false, tm = null, cur = null, raf = 0;
  const follow = () => { if (cur && cur.isConnected) { const r = cur.getBoundingClientRect(); setA(frame, { style: `left:${r.left - 6}px;top:${r.top - 6}px;width:${r.width + 12}px;height:${r.height + 12}px;opacity:1` }); } raf = requestAnimationFrame(follow); }; follow();
  const fingerTo = (x, y) => { finger.style.opacity = 1; finger.style.left = x + 'px'; finger.style.top = y + 'px'; };
  const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const vis = e => e.getClientRects().length > 0, btnsOf = t => [...pan.querySelectorAll('button,a.btn,.opt,.chk,.pr')].filter(b => !b.closest('.pgs,.sfoot,.scn-hr') && !b.disabled && strip(b.innerHTML).replace(/\s+/g, ' ').includes(t)), findBtn = t => { const l = btnsOf(t); return l.find(vis) || l[0]; };
  /* liegt das Ziel auf einer anderen Seite des Schritts, wird umgeblättert */
  const toPage = el => { if (!el || vis(el) || !ctx.pages) return el; const k = ctx.pages.findIndex(q => q.s.contains(el) || (q.m.contains(el) && !q.tipp && !q.info)); if (k >= 0) ctx.goPage(k); return el; };
  if (ctx.pages && ctx.pages[ctx.page()].tipp) ctx.goPage(ctx.pages.findIndex(q => !q.tipp));
  function resolve(tg) { return toPage(find(tg)); }
  function find(tg) {
    const [ty, ...rest] = tg.split(':'), arg = rest.join(':');
    if (ty === 'ok' || arg === 'Nächste Zeile') return pan.querySelector('.dec .deco[data-ok]') || findBtn('Nächste Zeile');
    if (ty === 'x') return [...pan.querySelectorAll('.scn-m svg')].filter(v => v._pl)[+arg.split('=')[0]] || null;
    if (ty === 'pg') { if (ctx.goPage) ctx.goPage(+arg); return null; }
    if (ty === 'b' || ty === 'pb') return findBtn(arg);
    if (ty === 'h' || ty === 'c') { const [sel, n] = arg.split('@'); return pan.querySelectorAll(sel)[+(n || 0)] || null; }
    if (ty === 'd') { const [sel] = arg.split('='), [s2, n] = sel.split('@'); return pan.querySelectorAll(s2)[+(n || 0)] || null; }
    if (ty === 'r') { const [n] = arg.split('='); return pan.querySelectorAll('input[type=range]')[+n] || null; }
    if (ty === 'st') return [...pan.querySelectorAll('.mfig,.mhtml,.mask')].find(vis) || pan.querySelector('.scn-m');
    if (ty === 'goal') return pan.querySelector('.goal');
    return null;
  }
  const ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 7, button: 0, isPrimary: true, pointerType: 'mouse' }));
  function act(tg, el) {
    const ty = tg.split(':')[0];
    if (ty === 'b' || ty === 'c' || ty === 'ok') { setTimeout(() => { if (!TOUR || paused) return; finger.classList.add('tap'); setTimeout(() => finger.classList.remove('tap'), 300); acted = true; el.click ? el.click() : el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, 900); }
    else if (ty === 'x') { /* im Diagramm ziehen: x:Nummer=x0,y0>x1,y1 (Koordinaten des Diagramms) */
      const [a, b] = tg.split('=')[1].split('>').map(p => p.split(',').map(Number)), P = el._pl, M = el.getScreenCTM(), at = (x, y) => { const p = el.createSVGPoint(); p.x = P.X(x); p.y = P.Y(y); const q = p.matrixTransform(M); return [q.x, q.y]; }, [x0, y0] = at(...a), [x1, y1] = at(...(b || a)); acted = true; fingerTo(x0, y0);
      setTimeout(() => { if (!TOUR) return; ptr(el, 'pointerdown', x0, y0); tween(1.4, u => { const x = lerp(x0, x1, ease(u)), y = lerp(y0, y1, ease(u)); fingerTo(x, y); ptr(el, 'pointermove', x, y); }, () => ptr(el, 'pointerup', x1, y1)); }, 500); }
    else if (ty === 'r') { const v = +tg.split('=')[1], a = +el.value, f = el.closest('.rng') || el; acted = true; tween(1.2, u => { el.value = a + (v - a) * ease(u); el.dispatchEvent(new Event('input', { bubbles: true })); }); }
    else if (ty === 'd') { const [dx, dy] = tg.split('=')[1].split(',').map(Number), svg = el.ownerSVGElement || el.closest('svg') || el, W = svg.getBoundingClientRect().width, [x0, y0] = center(el); acted = true; ptr(svg, 'pointerdown', x0, y0); tween(1.4, u => { const x = x0 + dx * W * ease(u), y = y0 + dy * W * ease(u); fingerTo(x, y); ptr(svg, 'pointermove', x, y); }, () => ptr(svg, 'pointerup', x0 + dx * W, y0 + dy * W)); }
  }
  function step() {
    k++; if (k >= lines.length) return finish();
    const [tg, t] = lines[k]; txt.innerHTML = t; [...dots.children].forEach((d, j) => d.className = j < k ? 'past' : j === k ? 'cur' : '');
    const el = tg ? resolve(tg) : null; cur = el && !['p'].includes(tg) ? el : null; if (!cur) { frame.style.opacity = 0; finger.style.opacity = 0; }
    if (el) { const r = el.getBoundingClientRect(); if (r.top < 56 || r.bottom > innerHeight - 90) el.scrollIntoView({ block: 'center', behavior: RM.matches ? 'auto' : 'smooth' }); setTimeout(() => { if (!TOUR) return; const [x, y] = center(el); fingerTo(x, y); act(tg, el); }, 420); }
    const dur = Math.max(3200, strip(t).split(/\s+/).length * 330) + (tg && /^([bcdrx]|ok):/.test(tg) ? 1300 : 0);
    tm = setTimeout(() => { if (!paused) step(); }, dur * (window.TOUR_SPEED || 1));
  }
  function finish() {
    clearTimeout(tm); frame.style.opacity = 0; finger.style.opacity = 0; cur = null;
    txt.innerHTML = '<b>Jetzt du.</b> ' + (s.task || 'Probiere es selbst aus.'); [...dots.children].forEach(d => d.className = 'past');
    bP.hidden = true; bN.textContent = 'Los geht’s'; bN.onclick = () => end(false);
  }
  function pause() { paused = true; bP.textContent = 'Fortsetzen'; clearTimeout(tm); bar.classList.add('paused'); }
  function resume() { paused = false; bP.textContent = 'Pause'; bar.classList.remove('paused'); tm = setTimeout(step, 600); }
  const onUser = e => { if (e.isTrusted && TOUR && !paused && !bar.contains(e.target)) pause(); };
  pan.addEventListener('pointerdown', onUser, true);
  function end(silent) {
    if (!TOUR) return; clearTimeout(tm); cancelAnimationFrame(raf); TOUR = null;
    pan.removeEventListener('pointerdown', onUser, true); [frame, finger, bar].forEach(e => e.remove()); document.body.classList.remove('touring');
    if (acted) rebuildStep(def, i, silent); TOUR_ON = false;
  }
  TOUR = { end }; step();
}
/* Nach einem Rundgang, der etwas bedient hat, beginnt der Schritt frisch */
function rebuildStep(def, i, silent) {
  const B = BUILT[def.id], old = B.panels[i], cid = def.id + '/' + i; if (!old) return;
  for (let k = TICKS.length - 1; k >= 0; k--) if (TICKS[k].id === cid) TICKS.splice(k, 1);
  if (CTX[cid]) CTX[cid].hidden.forEach(f => { try { f(); } catch (_) { } });
  const fresh = buildStep(def, B, i); old.replaceWith(fresh); B.panels[i] = fresh;
  const on = CUR && CUR.def === def && CUR.i === i; fresh.classList.toggle('on', !!on);
  if (on && !silent) requestAnimationFrame(() => CTX[cid] && CTX[cid].shown.forEach(f => f()));
}

/* ================= Bühne: ein Schritt, ein Bildschirm =================
   Links das Bild so groß wie möglich, rechts ein Fenster mit Auftrag, Bedienung und Ergebnis.
   SCN[id/n]  = { lay: 'row'|'tall'|'stack', k: false (Bild nicht strecken), wide: true (Aufgabe groß), first: 'aufgabe' }
   TIPP[id/n] = [Frage, [Antworten], richtige, Begründung]  zuerst tippen, dann ausprobieren
   ANTW[id]   = [Schritt, Antwort auf die Leitfrage]
   (n beginnt bei 1) */
const SCN = {}, TIPP = {}, ANTW = {}, MSG = {}; const SEEN_HOOK = new Set();
const isLand = () => innerWidth >= 940 && innerWidth > innerHeight * 1.05;
function sceneSize() {
  const cs = getComputedStyle(document.documentElement), rem = parseFloat(cs.fontSize) || 17, rail = 0;
  const vw = innerWidth - rail, land = isLand(), side = land ? clamp(.31 * vw, 20 * rem, 27 * rem) : vw;
  return land ? [Math.min(vw, 1720) - side - 44, innerHeight - 68 - 26] : [vw - 28, clamp(innerHeight * .44, 260, 620)];
}
const isBigFig = e => { const vb = (e.getAttribute && e.getAttribute('viewBox') || '').split(/\s+/); return e.tagName.toLowerCase() === 'svg' && +vb[2] >= 260; };
const FIGBOX = '.rel,.cangrid,.map3';
function sortKids(root, out, dark) {
  for (const c of [...root.childNodes]) {
    if (c.nodeType !== 1) continue;
    const st = c.matches('.stage'), dk = dark || c.matches('.dark'), task = c.matches('.exc,.steps,.felix,.predict'), hasFig = !task && [...c.querySelectorAll('svg')].some(v => isBigFig(v) && !v.closest('button')) || !task && !!c.querySelector('canvas');
    const flat = [...c.children].every(x => x.matches('.toolbar,.seg,.say,.say2,.lcd,.cap,.ticks'));
    if (st && !hasFig && !flat) { c.querySelectorAll(':scope>.toolbar').forEach(t => { if (t.childElementCount) out.push({ e: t, t: 'ctl', dk }); t.remove(); }); out.push({ e: c, t: 'html', dk }); continue; }
    if (!isBigFig(c) && !c.matches(FIGBOX) && !task && !c.matches('.q3box') && (st || hasFig || c.matches('.cols,.block,.side') || (c.tagName === 'DIV' && !c.className && c.querySelector('.stage,.cols,.side,.block,.exc,.steps,.felix,.predict')))) { if (window.WATCHBOX) window.WATCHBOX(c); sortKids(c, out, dk); continue; }
    const t = c.matches('.tag') || c.matches('.toolbar') && !c.childElementCount ? 'drop' : isBigFig(c) || c.matches(FIGBOX) ? 'fig' : c.matches('svg') ? 'mini' : c.matches('.exc,.steps,.felix') ? 'ask' : c.matches('.predict') ? 'pre' : c.matches('.toolbar,.seg,.ticks,.rounds,.btn,.q3box') ? 'ctl' : c.matches('.grid2,.def,.tw,.more') ? 'wide' : 'txt';
    out.push({ e: c, t, dk });
  }
  return out;
}
/* Inhalt ohne Bild: so groß setzen, wie es das Feld erlaubt */
function fitZoom(box) {
  const inn = box.firstElementChild; if (!inn || !isLand()) return; const Z = box.matches('.mhtml') ? [2.2, 2, 1.8, 1.6, 1.45, 1.3, 1.15, 1, .9, .8] : [1.4, 1.3, 1.2, 1.1, 1, .92, .85, .78];
  const set = z => { inn.style.zoom = z; }, ok = lim => ![...inn.querySelectorAll('*')].some(e => e.scrollWidth > e.clientWidth + 3 && e.clientWidth > 0 && getComputedStyle(e).display !== 'inline' && !e.matches('button *,svg *')) && box.scrollHeight <= box.clientHeight + 2 && inn.getBoundingClientRect().height <= (box.clientHeight - 40) * lim && box.scrollWidth <= box.clientWidth + 2;
  let z = 0; set(Z[0]); while (z < Z.length - 1 && !ok(.8)) set(Z[++z]);
  if (z === Z.length - 1 || Z[z] < 1) { z = 0; set(Z[0]); while (z < Z.length - 1 && !ok(1)) set(Z[++z]); }
  if (!box._ro && window.ResizeObserver) { box._ro = new ResizeObserver(() => { while (z < Z.length - 1 && box.clientHeight && box.scrollHeight > box.clientHeight + 2) set(Z[++z]); }); box._ro.observe(inn); }
}
const vbR = v => { const b = (v.getAttribute && v.getAttribute('viewBox') || '0 0 16 9').split(/\s+/); return b[3] / b[2]; };
/* Aufteilung der Bildfläche: gestapelt, nebeneinander oder hohes Bild links und der Rest daneben */
function layFor(cfg, R, mw, mh) {
  const n = R.length; if (cfg.lay && (n > 1 || cfg.lay === 'row')) return cfg.lay; if (n === 1) return 'stack';
  const st = Math.min(mw, mh / R.reduce((a, b) => a + b, 0)), rw = Math.min(mw / n, mh / Math.max(...R)); return rw > st * 1.05 ? 'row' : 'stack';
}
function sceneStep(def, B, i) {
  const cid = def.id + '/' + i, cfg = SCN[def.id + '/' + (i + 1)] || {};
  let pan = rawStep(def, B, i); const [mw, mh0] = sceneSize(), mh = cfg.below && isLand() ? mh0 * (+cfg.below || .66) : mh0, G = { mw, mh: mh0, land: isLand() };
  const svgs = [...pan.querySelectorAll('.sp-b svg')].filter(v => isBigFig(v) && !v.closest('button,.exc,.predict,.felix,.prev'));
  if (svgs.length && cfg.k !== false) {
    const R = svgs.map(vbR), can = v => v._pl && v._pl.W >= 500, lay = layFor(cfg, R, mw, mh); let need = null;
    if (lay === 'stack') { const f = svgs.reduce((a, v, j) => a + (can(v) ? 0 : R[j]), 0), p = svgs.reduce((a, v, j) => a + (can(v) ? R[j] : 0), 0); if (p) need = ((mh - 6 * (svgs.length - 1)) / mw - f) / p; }
    else if (lay === 'tall') { const w = mw - mh / R[0] - 6, p = svgs.slice(1).reduce((a, v, j) => a + (can(v) ? R[j + 1] : 0), 0); if (p) need = (mh - 6) / w / p; }
    else if (lay === 'duo') { if (can(svgs[0])) need = mh / (mw * .61) / R[0]; } else if (svgs.some(can)) need = mh / (mw / svgs.length) / Math.max(...R);
    if (need) { const K = clamp(need, .8, G.land ? 2.2 : 1.7); if (Math.abs(K - 1) > .06) { for (let k = TICKS.length - 1; k >= 0; k--) if (TICKS[k].id === cid) TICKS.splice(k, 1); pan.remove(); PLOT_K = K; try { pan = rawStep(def, B, i); } finally { PLOT_K = 1; } } }
  }
  try { arrange(def, i, pan, cfg, G); } catch (e) { console.error(def.id, i + 1, e); }
  return pan;
}
function arrange(def, i, pan, cfg, G) {
  const s = def.steps[i], key = def.id + '/' + (i + 1), ctx = CTX[def.id + '/' + i], body = pan.querySelector('.sp-b'), n = def.steps.length, last = i === n - 1;
  const spH = pan.querySelector('.sp-h'), why = pan.querySelector('.why'), goal = pan.querySelector('.goal'), merk = ctx.merk, finds = pan.querySelector('.finds'), kc = pan.querySelector('.kcbox'), tourB = pan.querySelector('.tourbtn');
  const items = sortKids(body, []).filter(x => x.t !== 'drop');
  const figs = items.filter(x => x.t === 'fig'), pre = items.filter(x => x.t === 'pre'), ask = items.filter(x => x.t === 'ask'), html = items.filter(x => x.t === 'html'), wide = items.filter(x => x.t === 'wide'), rest = items.filter(x => ['mini', 'ctl', 'txt'].includes(x.t));
  const head = h('div', { class: 'scn-h' }), main = h('div', { class: 'scn-m' }), side = h('div', { class: 'scn-s stage' }), scn = h('div', { class: 'scn' + (cfg.flow ? ' flow' : '') }, head, main, side);
  const dark = figs.concat(html).some(x => x.dk);
  /* Kopf */
  const right = h('div', { class: 'scn-hr' }, tourB); if (finds) { const pop = h('div', { class: 'npop', hidden: true }, finds), nb = h('button', { class: 'nbtn', type: 'button', 'aria-expanded': 'false', html: XK.trivia[1] + `<span>Für Neugierige</span><b>${s.ext.length}</b>` }); nb.onclick = () => { pop.hidden = !pop.hidden; nb.setAttribute('aria-expanded', String(!pop.hidden)); }; pan.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !nb.contains(e.target)) { pop.hidden = true; nb.setAttribute('aria-expanded', 'false'); } }); right.append(nb, pop); }
  head.append(spH.querySelector('h2'), right);
  /* Seiten */
  const pages = []; const nav = h('div', { class: 'pgs', role: 'tablist' });
  const addPage = (label, m, sd, o = {}) => { const p = Object.assign({ label, m, s: h('div', { class: 'pg' }, sd) }, o); pages.push(p); return p; };
  let figBox = null; const below = [];
  if (figs.length) {
    const R = figs.map(x => x.e.matches && x.e.matches(FIGBOX) && !x.e.getAttribute('viewBox') ? (x.e.querySelector('svg[viewBox]') && !x.e.querySelector('canvas') ? vbR(x.e.querySelector('svg[viewBox]')) : cfg.r || .8) : vbR(x.e)), lay = layFor(cfg, R, G.mw, G.mh);
    const hNeed = lay === 'stack' ? R.reduce((a, b) => a + b, 0) * G.mw : lay === 'row' ? G.mw / R.length * Math.max(...R) : G.mh, low = G.land && hNeed < G.mh * .74;
    const mf = h('div', { class: 'mfig ' + lay + (dark ? ' dark stage' : ' stage'), style: lay === 'tall' ? `grid-template-rows:repeat(${figs.length - 1},minmax(0,1fr))` : null }, figs.map((x, j) => h('div', { class: 'mf', style: `--r:${R[j].toFixed(4)}` }, x.e)));
    figBox = mf;
    if (low || cfg.below && G.land) { const pick = rest.filter(x => cfg.all && x.t !== 'ctl' || x.t === 'mini' || x.e.matches('.ninebox') || x.e.matches('.lcd,.say,.say2,.tw,.ticks,.rounds,.tunrow,.mini-wheel,.wheel')); if (pick.length) { mf.style.height = Math.round(Math.min(cfg.below ? G.mh * (+cfg.below || .66) : hNeed, G.mh * .7)) + 'px'; pick.forEach(x => { rest.splice(rest.indexOf(x), 1); below.push(x.e); }); figBox = h('div', { class: 'mlow' }, mf, h('div', { class: 'mbel' + (dark ? ' stage dark' : '') }, below)); } }
    html.forEach(x => rest.push(x));
  }
  /* Bedienung zuerst, dann Messwerte, dann Text */
  const rk = x => x.t === 'ctl' ? 0 : x.t === 'mini' ? 1 : x.e.matches('.term') ? -1 : x.e.matches('.lcd') ? 2 : x.e.matches('.say,.say2') ? 3 : 4; rest.sort((a, b) => rk(a) - rk(b));
  const mask = (kids, board) => h('div', { class: 'mask' + (board ? ' board' : '') }, h('div', { class: 'zin' }, kids)), nameOf = x => x.e.matches('.steps') ? 'Rechnung' : x.e.matches('.felix') ? 'Denkfalle' : x.e.matches('.predict') ? 'Tipp' : '';
  const wideAsk = x => x.e.matches('.steps') || !!x.e.querySelector('.pairs,.gpick') || cfg.wide;
  const tp = TIPP[key]; let tippSel = null;
  if (tp && figBox) { const bs = tp[1].map((o, k) => { const b = h('button', { class: 'opt', type: 'button', html: o }); b.onclick = () => { tippSel = k; bs.forEach((x, j) => x.setAttribute('aria-pressed', String(j === k))); setTimeout(() => goPage(1), 380); }; return b; });
    addPage('Tipp', figBox, [h('div', { class: 'tippq' }, h('div', { class: 'pl' }, h('span', { class: 'only-l' }, 'Frage an die Klasse'), h('span', { class: 'only-s' }, 'Was glaubst du?')), h('p', { class: 'q', html: tp[0] }), h('div', { class: 'opts' }, bs), h('p', { class: 'pnote2' }, 'Ob es stimmt, zeigt sich gleich beim Ausprobieren.'), btn('Ohne Tipp weiter', () => goPage(1), 'ghost'))], { tipp: true }); }
  if (figBox && pre.length) pre.forEach(x => { const p = addPage('Tipp', figBox, [x.e], { tipp: true }), nx = btn('Jetzt ausprobieren', () => goPage(pages.indexOf(p) + 1), 'primary'); nx.hidden = true; if (rest.some(r => r.t === 'ctl') || figs.length) p.s.append(nx); x.e.addEventListener('gelöst', () => { if (pages.length > pages.indexOf(p) + 1) nx.hidden = false; }); });
  if (figBox) addPage('Ausprobieren', figBox, rest.map(x => x.e).concat(wide.filter(() => !cfg.info).map(x => x.e)));
  else if (html.length) { const m = h('div', { class: 'mhtml' + (dark ? ' stage dark' : '') }, h('div', { class: 'zin' }, html.map(x => x.e))); pre.forEach(x => { const p = addPage('Tipp', m, [x.e], { tipp: true }), nx = btn('Jetzt ausprobieren', () => goPage(1), 'primary'); nx.hidden = true; p.s.append(nx); x.e.addEventListener('gelöst', () => { nx.hidden = false; }); }); addPage('Ausprobieren', m, rest.concat(wide).map(x => x.e)); }
  const asks = (figBox || html.length ? [] : pre).concat(ask);
  if (!figBox && !html.length && asks.length && (rest.length || wide.length)) { /* Text zur Aufgabe */
    if (cfg.split) { addPage('Merken', mask(rest.concat(wide).map(x => x.e)), []); addPage(nameOf(asks[0]) || 'Aufgabe', mask([asks[0].e], asks[0].e.matches('.steps')), []); }
    else addPage('Aufgabe', mask(rest.concat(wide).map(x => x.e).concat(asks[0].e), asks[0].e.matches('.steps')), []); asks.slice(1).forEach((x, k) => addPage(nameOf(x) || 'Aufgabe ' + (k + 2), mask([x.e], x.e.matches('.steps')), []));
  } else asks.forEach((x, k) => { const lab = nameOf(x) ? nameOf(x) : asks.filter(y => y.e.matches('.exc')).length > 1 ? 'Aufgabe ' + (asks.filter(y => y.e.matches('.exc')).indexOf(x) + 1) : 'Aufgabe';
    if (!figBox && !html.length || wideAsk(x)) addPage(lab, mask([x.e], x.e.matches('.steps')), []); else addPage(lab, figBox || pages[0].m, [x.e]); });
  if (cfg.rechne) { const k = pages.findIndex(p => p.label === 'Rechnung'); if (k > 0) { const [p] = pages.splice(k, 1); pages.unshift(p); } }
  if (!pages.length) addPage('Überblick', mask(items.map(x => x.e)), []);
  /* Fenster */
  const top = h('div', { class: 'stop' }), fin = h('div', { class: 'fin', hidden: true }), foot = h('div', { class: 'sfoot' });
  if (why) top.append(why); if (goal) top.append(goal); top.append(fin);
  const goB = btn('', () => goPage(cur + 1), 'primary'); let cur = 0;
  if (pages.length > 1) { pages.forEach((p, k) => { p.b = h('button', { type: 'button', role: 'tab', html: p.label }); p.b.onclick = () => goPage(k); if (p.tipp) p.b.classList.add('only-l'); nav.append(p.b); }); foot.append(goB); nav.classList.toggle('solo', pages.filter(p => !p.tipp).length < 2); }
  side.append(nav, top, ...pages.map(p => p.s), foot); if (kc) side.append(kc);
  if (merk) { const mb = h('div', { class: 'only-l merkl' }, merk); side.append(mb); }
  [...new Set(pages.map(p => p.m))].forEach(m => main.append(m));
  function goPage(k) { cur = clamp(k, 0, pages.length - 1); const p = pages[cur]; [...main.children].forEach(m => m.classList.toggle('off', m !== p.m)); pages.forEach((q, j) => { q.s.classList.toggle('on', j === cur); if (q.b) q.b.setAttribute('aria-selected', String(j === cur)); }); scn.classList.toggle('ontipp', !!p.tipp); scn.classList.toggle('onask', !p.tipp && cur > 0 && p.m === figBox); goB.hidden = p.tipp || cur >= pages.length - 1; { const q = pages[cur + 1]; goB.innerHTML = q ? (q.info ? 'Mehr dazu' : 'Weiter: ' + q.label) : ''; goB.classList.toggle('primary', !!q && !q.info); } side.scrollTop = 0; if (pan.isConnected) requestAnimationFrame(() => ctx.shown.forEach(f => f())); }
  /* Was nicht ins Fenster passt: enger setzen, dann Erklärtexte auf eine eigene Seite legen */
  const fit = () => {
    if (!G.land || !side.clientHeight) return; const p = pages[cur], over = () => side.scrollHeight - side.clientHeight > 2; side.classList.remove('eng', 'eng2'); if (!over()) return; side.classList.add('eng'); if (!over()) return;
    if (!p._fit && !p.info && p.m === figBox && !p.tipp && p.s.querySelector('.toolbar,.lcd,.say,.say2,.seg')) {
      p._fit = 1; const mv = []; [...p.s.children].reverse().some(e => { if (!e.matches('.prose,.cap,.def,.grid2,.tw,.more')) return false; mv.unshift(e); e.remove(); return !over(); });
      if (mv.length) { const q = { label: 'Mehr dazu', info: true, m: p.m, s: h('div', { class: 'pg' }, mv) }; p.s.after(q.s); pages.splice(cur + 1, 0, q); q.b = h('button', { type: 'button', role: 'tab', html: q.label }); if (!p.b) { p.b = h('button', { type: 'button', role: 'tab', html: p.label }); nav.append(p.b); } p.b.after(q.b); nav.classList.remove('solo'); if (!goB.isConnected) foot.append(goB); pages.forEach((r, k) => { r.b.onclick = () => goPage(k); }); goPage(cur); return; }
    }
    if (over()) side.classList.add('eng2');
  };
  ctx.shown.push(() => requestAnimationFrame(() => { fit(); main.querySelectorAll('.mbel').forEach(b => { if (b.clientHeight && b.scrollHeight > b.clientHeight + 2) b.classList.add('knapp'); }); main.querySelectorAll('.mask:not(.off),.mhtml:not(.off)').forEach(b => { if (!b._z && b.clientHeight) { b._z = 1; fitZoom(b); } }); }));
  /* Beschriftung in den Bildern bleibt lesbar, auch wenn das Bild klein gezeichnet wird */
  const lab = () => main.querySelectorAll('.mf svg[viewBox]').forEach(v => { const w = v.getBoundingClientRect().width, hh = v.getBoundingClientRect().height, b = v.getAttribute('viewBox').split(/\s+/), k = Math.min(w / b[2], hh / b[3]); if (k > 0) v.style.setProperty('--fs', clamp((G.land ? 13 : 11.5) / k, 14.5, 30).toFixed(1) + 'px'); });
  if (window.ResizeObserver && figs.length) new ResizeObserver(lab).observe(main);
  ctx.goPage = goPage; ctx.pages = pages; ctx.page = () => cur; ctx.refit = () => requestAnimationFrame(fit);
  /* Ergebniskarte */
  const an = ANTW[def.id], anHere = an && an[0] === i + 1;
  ctx.onDone = (msg, fresh) => {
    if (fresh && !goal) fresh = false;
    if (fresh && !msg) { msg = MSG[key]; if (!msg) (window.OHNEMSG = window.OHNEMSG || []).push(key); }
    fin.innerHTML = ''; const bits = [];
    if (fresh && tp && tippSel != null) bits.push(h('p', { class: 'ft' }, h('b', {}, tippSel === tp[2] ? 'Dein Tipp hat gestimmt. ' : 'Dein Tipp war ein anderer. '), h('span', { html: tp[3] })));
    if (fresh && (msg = msg || '<b>Erledigt.</b>')) bits.push(h('p', { class: 'fmsg', html: msg }));
    if (anHere) bits.push(h('div', { class: 'fan' }, h('small', { html: def.hook ? def.hook.q.split(/(?<=[.!?“])\s+(?=[A-ZÄÖÜ„])/).pop() : 'Leitfrage' }), h('p', { html: an[1] })));
    if (s.merk) bits.push(h('div', { class: 'fmk only-s', html: s.merk }));
    { const D = typeof vDrill === 'function' ? vDrill(key) : []; if (D.length) bits.push(h('p', { class: 'fdr' }, 'Dazu üben: ', D.map((t, k) => [k ? ', ' : '', h('a', { href: '#via/a/' + t }, VTY[t].title)]))); }
    scn.classList.add('isok'); if (!bits.length) return; fin.append(...bits); fin.hidden = false;
    if (fresh && !RM.matches) { fin.classList.remove('fpop'); void fin.offsetWidth; fin.classList.add('fpop'); } side.scrollTop = 0; ctx.refit();
  };
  if (isDone(def.id, i) || !goal) ctx.onDone('', false);
  /* Auftakt der Station */
  if (i === 0 && def.hook) { const c = auftakt(def, () => { c.classList.add('weg'); setTimeout(() => c.remove(), RM.matches ? 0 : 420); SEEN_HOOK.add(def.id); }); if (!SEEN_HOOK.has(def.id) && !window.NOHOOK) scn.append(c); }
  pan.innerHTML = ''; pan.append(scn); const lost = items.filter(x => !scn.contains(x.e)); if (lost.length) console.error('fehlt im Bild: ' + def.id + '/' + (i + 1) + ' ' + lost.map(x => x.e.className || x.e.tagName).join(' | ')); goPage(pages.length > 1 && isDone(def.id, i) ? pages.findIndex(p => !p.tipp) : 0);
}
function auftakt(def, close) {
  const go = btn('Los geht’s', close, 'primary big');
  return h('div', { class: 'auf', role: 'dialog', 'aria-label': 'Leitfrage der Station' }, h('div', { class: 'auf-road', html: roadSVG(def.steps.length, 0, true) }), h('div', { class: 'auf-in' }, h('p', { class: 'auf-n' }, `Station ${def.nr} · ${def.short}`), h('h1', { html: def.hook.q }), def.hook.t ? h('p', { class: 'auf-t', html: def.hook.t }) : null, h('div', { class: 'auf-f' }, go, def.motto ? h('span', { class: 'auf-m', html: def.motto }) : null)));
}
/* Straße mit Haken wie auf der Tabula Peutingeriana: ein Haken je Schritt */
function roadSVG(n, done, big) {
  const W = 1000, st = W / (n + 1), y = 60, k = 16; let d = `M0 ${y}`; for (let j = 1; j <= n; j++) { const x = j * st, s = j % 2 ? 1 : -1; d += `L${x - 14} ${y + (j % 2 ? 0 : k)}l6 ${-s * 14}l8 0L${x + 14} ${y + (j % 2 ? k : 0)}`; } d += `L${W} ${y + (n % 2 ? k : 0)}`;
  return `<svg viewBox="0 0 ${W} 110" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${big ? 5 : 7}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
}
/* Drehen des Geräts: andere Schritte beim nächsten Öffnen neu anordnen */
let LANDW = null; addEventListener('resize', () => { const l = isLand(); if (LANDW !== null && l !== LANDW) { Object.values(BUILT).forEach(B => B.panels.forEach((p, j) => { if (p && !p.classList.contains('on')) { p.remove(); delete B.panels[j]; } })); if (CUR && !pg(CUR.def.id).d.includes(CUR.i)) rebuildStep(CUR.def, CUR.i, false); } LANDW = l; }); LANDW = isLand();
