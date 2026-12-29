/* Hahn in der Hand: Der Hebel rechts ist der Zufluss z. Solange man ihn hält, läuft die Zeit und der Graph entsteht.
   Zwei Ansichten: HAND (Station 1, Menge treffen) und STEUERN (Station 4, eine Füllstandskurve nachfahren) */
const HANDZEIT = 6 / 15; /* Minuten pro Sekunde */
/* gemeinsame Mechanik: S.u Zeit, S.z Zufluss, S.zs Stellung des Hebels, S.l Wasserstand, S.Q Spur, S.an Finger liegt auf */
const HANDWERK = {
  strahl: () => S.an && S.u < 6 ? S.z : 0, soll: () => S.l,
  start(r, l) { Object.assign(S, { r, u: 0, z: 0, zs: 0, l, l0: l, fl: l, Q: [], an: 0, ok: 0, aus: null, txt: '' }); },
  lauf(dt) {
    if (!S.an || S.u >= 6 || S.ok || S.aus != null) return; dt = Math.min(dt * HANDZEIT, 6 - S.u); const a = S.z, m = V.max ? V.max(S.u) : 9; S.z += (Math.min(S.zs, m) - S.z) * Math.min(1, dt * 42); if (Math.abs(S.z - Math.min(S.zs, m)) < .02) S.z = Math.min(S.zs, m);
    S.u = Math.min(6, S.u + dt); const l = S.l + (a + S.z) / 2 * dt; S.fl += (a + S.z) / 2 * dt; /* Fläche: läuft weiter, auch wenn das Glas schon voll ist */ if (l < 0) { S.leer = 1; } S.l = klemm(l, 0, 20); const q = S.Q[S.Q.length - 1]; if (!q || S.u - q[0] > .035 || S.u >= 6) S.Q.push([rund(S.u, .001), rund(S.z, .001), rund(S.l, .001)]);
    stand = soll = S.l; malen(); if (S.u >= 6) { S.an = 0; V.ziel(); neu(); } },
  hebel(K, lo, hi, x, y0, y1) {
    const Y = v => y1 - (v - lo) / (hi - lo) * (y1 - y0), k = Y(S.zs); V.vonY = y => { const v = klemm(lo + (y1 - y) / (y1 - y0) * (hi - lo), lo, hi); return Math.abs(v - Math.round(v)) < .13 ? Math.round(v) : rund(v, .05); };
    el('rect', { x: x - 7, y: y0, width: 14, height: y1 - y0, rx: 7, fill: 'var(--netz)' }); el('rect', { x: x - 7, y: Math.min(Y(0), k), width: 14, height: Math.abs(Y(0) - k), rx: 7, fill: S.zs < 0 ? '#A3243B' : '#1C7F98' }); if (lo < 0) el('line', { x1: x - 16, x2: x + 16, y1: Y(0), y2: Y(0), class: 'ax' });
    const q = el('g', { transform: `translate(${x} ${k})`, tabindex: 0, role: 'slider', 'aria-label': 'Hahn', 'aria-valuenow': S.zs, 'aria-valuetext': `${zahl(S.zs)} Liter pro Minute`, style: 'cursor:grab' }); q.onkeydown = e => { const s = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (s) { e.preventDefault(); S.zs = klemm(S.zs + s * .5, lo, hi); malen(); g.querySelector('[role=slider]')?.focus(); } else if (e.key === ' ') { e.preventDefault(); S.an = S.an ? 0 : 1; malen(); g.querySelector('[role=slider]')?.focus(); } };
    el('circle', { r: 38, fill: 'transparent' }, q); el('circle', { r: 27, fill: S.an ? 'var(--rubin)' : 'var(--tinte)', stroke: 'var(--karte)', 'stroke-width': 4 }, q); ['M0-15l-8 9h16z', 'M0 15l-8-9h16z'].forEach(d => el('path', { d, fill: 'var(--auf)' }, q)); return { x, k }; },
  spur(K, i, o = {}) { if (S.Q.length > 1) return el('path', Object.assign({ d: 'M' + S.Q.map(q => K.X(q[0]).toFixed(1) + ' ' + K.Y(q[i]).toFixed(1)).join('L'), class: 'kv' }, o), K.p); },
  unter(K) { if (S.Q.length < 2) return; const f = (s, id) => el('path', { d: `M${K.X(S.Q[0][0])} ${K.Y(0)}L` + S.Q.map(q => K.X(q[0]).toFixed(1) + ' ' + K.Y(s > 0 ? Math.max(0, q[1]) : Math.min(0, q[1])).toFixed(1)).join('L') + `L${K.X(S.u)} ${K.Y(0)}Z`, fill: `url(#${id})` }, K.p); f(1, 'wp'); if (K.y0 < 0) f(-1, 'wn'); },
  tipp(x, y) { if (S.ok || S.aus != null) return; S.zs = V.vonY(y); if (!S.an) { S.an = 1; S.txt = ''; fuss(); } malen(); }, tippEnde() { S.an = 0; fuss(); malen(); frisch = true; }
};
const HTIPP = 'Halt den Hebel fest und schieb ihn. Loslassen hält die Zeit an.';
const HANDAUF = [
  { ziel: 12, t: 'Der Hahn gehört dir. Füll in 6 Minuten genau <span class="n">12 Liter</span> ein.', e: 'Die blaue Fläche ist die Wassermenge. Ihre Form ist deine Sache, ihre Größe nicht.' },
  { ziel: 12, max: u => u < 3 ? 1 : 5, t: 'Die Leitung ist 3 Minuten lang verstopft, mehr als 1 Liter pro Minute geht nicht durch. Trotzdem <span class="n">12 Liter</span>.', e: 'Was links fehlt, holst du rechts auf. Es zählt nur die Fläche insgesamt.' },
  { ziel: 10, tuch: 1, t: 'Das Glas ist zugedeckt. Füll <span class="n">10 Liter</span> ein, nur nach dem Graphen.', e: 'Du hast Fläche gezählt. Genau das macht das Integral.', k: 'Ein Kästchen ist ein Liter. ' }
];
const HAND = Object.assign({}, HANDWERK, { id: 'hand', t: 'Hahn', label: 'Graph des Zuflusses, der unter der Hand entsteht. Rechts der Hebel für den Hahn.',
  regie: 'Eine Person steuert am iPad, die Klasse sagt nach 3 Minuten voraus, wie viel es am Ende wird. Beim zugedeckten Glas zählen alle laut die Kästchen mit. Danach zwei Graphen mit gleicher Menge nebeneinander skizzieren lassen.',
  an() { V.start(0, 0); S.ani = V.lauf; }, max: u => (HANDAUF[S.r].max || (() => 9))(u),
  glas: () => { const R = HANDAUF[S.r], zu = R.tuch && !S.ok && S.aus == null; return zu ? { tuch: 1, skala: '-', ein: V.strahl(), marken: [] } : { marken: [[R.ziel, `Ziel ${R.ziel} l`, '#A3243B']] }; },
  formel: () => S.ok || S.aus != null ? `<span class="int"><span class="flw">Fläche von Minute 0 bis 6</span>${ERG(S.fl)}</span>` : `<span class="int"><span style="font:800 .62em H">${zahl(S.u)} min</span><span class="w"><b>${HANDAUF[S.r].tuch ? '?' : zahl(S.l)}</b> <b class="e">Liter</b></span></span>`,
  bild(W, H) {
    const R = HANDAUF[S.r], K = koord({ x: [0, 6], y: [0, 5], r: [58, W < 600 ? 64 : 84, W - (W <= 340 ? 66 : 92), H - 56], rand: 0, xl: 'Zeit t in Minuten', yl: 'Zufluss z in Liter pro Minute', yk: 'z in Liter/min' }); if (R.max) { kasten(K, 0, 3, 1, 5, 'var(--netz)', { opacity: .55 }); el('text', { x: K.X(1.5), y: K.Y(3), 'text-anchor': 'middle', class: 't', x_: 'verstopft' }); }
    if (!S.ok && S.aus == null) literkasten(K, 5, 4); V.unter(K); K.achsen(); V.spur(K, 1); if (S.ok || S.aus != null) return; const h = V.hebel(K, 0, 5, W - (W <= 340 ? 30 : 46), K.r[1], K.r[3]); el('line', { x1: K.X(S.u), x2: h.x - 27, y1: K.Y(S.z), y2: h.k, stroke: 'var(--rubin)', 'stroke-width': 2, 'stroke-dasharray': '4 6' }); punkt(K, S.u, S.z, '#A3243B', 9);
    if (!S.Q.length) schild(W - 142, h.k - 46, 'Hier anfassen', W);
  },
  ziel() { const R = HANDAUF[S.r], d = S.fl - R.ziel; if (Math.abs(d) <= 1) { S.ok = 1; S.txt = `<span class="p">${Math.abs(d) < .15 ? 'Auf den Tropfen genau.' : `${zahl(S.l)} Liter, getroffen.`}</span> ${R.e}`; if (S.r === 2) fertig(); } else { S.aus = 1; S.txt = `<span class="n">${zahl(Math.abs(d))} Liter zu ${d > 0 ? 'viel' : 'wenig'}.</span> ${S.fl > 20 ? 'Bei 20 Litern ist das Glas übergelaufen. Der Zauberlehrling lässt grüßen.' : d > 0 ? 'Die Fläche ist zu groß geworden.' : 'Da fehlt noch Fläche unter dem Graphen.'}`; } },
  fuss() {
    const R = HANDAUF[S.r], z = S.r === 2; if (S.ok) return { tun: [[z ? 'Noch einmal' : 'Weiter', () => { V.start(S.r + 1, 0); neu(); }]], satz: S.txt };
    if (S.aus != null) return { tun: [['Neuer Versuch', () => { V.start(S.r, 0); neu(); }]], satz: S.txt, klein: `Zähl die Kästchen: Es sollen ${R.ziel} sein.` }; return { satz: R.t, klein: `${S.r + 1} von 3. ${R.k || ''}${HTIPP}`, tun: S.Q.length && !S.an ? [{ um: [['Von vorn', () => { V.start(S.r, 0); neu(); }]] }] : [] }; } });

/* Füllstand nachfahren: Vorlage F, gesuchte Rate z */
const FAHR = [
  { F: u => 2 + 2 * u, z: () => 2, t: 'Fahr die rote Linie nach. Der Wasserspiegel ist dein Stift, der Hahn die Hand.', e: 'Gleichmäßiger Anstieg, ruhiger Hebel: Steigung 2 heißt 2 Liter pro Minute.' },
  { F: u => u < 2 ? 2 + 3 * u : u < 4 ? 8 : 8 - 2 * (u - 4), z: u => u < 2 ? 3 : u < 4 ? 0 : -2, t: 'Steil hinauf, dann ruhig, dann hinunter. Überleg vorher, wo der Hebel stehen muss.', e: 'Steil heißt weit offen, waagrecht heißt zu, fallend heißt Abfluss.' },
  { F: u => 3 + 3 * u - u * u / 2, z: u => 3 - u, t: 'Ein Hügel. Wo ist der Hahn genau zu?', e: 'Extremstelle von F, Nullstelle von z: Am höchsten Punkt ist der Hahn zu.' }
];
const STEUERN = Object.assign({}, HANDWERK, { id: 'steuern', t: 'Steuern', label: 'Unten eine Füllstandskurve als Vorlage, oben der Zufluss, der unter der Hand entsteht',
  regie: 'Vor dem Losfahren den Hebel in der Luft vorführen lassen. Danach auf die rote Vorlage oben zeigen: Wer die Kurve trifft, hat ihre Ableitung gesteuert.',
  an() { V.start(0, 2); S.ani = dt => { V.lauf(dt); }; }, glas: () => ({ marken: S.ok || S.aus != null ? [] : [[klemm(FAHR[S.r].F(S.u), 0, 20), 'Vorlage', '#A3243B']] }),
  bild(W, H) {
    const R = FAHR[S.r], [Kz, KF] = doppel(W - 66, H, [-3, 4]), fertig_ = S.ok || S.aus != null; V.unter(Kz); Kz.achsen(); if (fertig_) S.r === 1 ? [[0, 2, 3], [2, 4, 0], [4, 6, -2]].forEach(([a, b, v]) => kurve(Kz, () => v, a, b, 'kv kr kd')) : kurve(Kz, R.z, 0, 6, 'kv kr kd'); V.spur(Kz, 1);
    KF.achsen(); kurve(KF, R.F, 0, 6, 'kv kr kd'); V.spur(KF, 2); if (EBEN && !fertig_) el('line', { x1: KF.X(S.u), x2: W, y1: KF.Y(S.l), y2: KF.Y(S.l), stroke: 'var(--tief)', 'stroke-width': 2, 'stroke-dasharray': '7 6' }); if (fertig_) return;
    punkt(KF, S.u, S.l, '#0B5567', 10); punkt(Kz, S.u, S.z, '#A3243B', 8); const h = V.hebel(Kz, -3, 4, W - 40, 40, H - 56); el('text', { x: W - 40, y: 22, 'text-anchor': 'middle', x_: 'hinein' }); el('text', { x: W - 40, y: H - 14, 'text-anchor': 'middle', x_: 'hinaus' }); if (!S.Q.length) schild(W - 136, h.k, 'Hier anfassen', W);
  },
  ziel() { const R = FAHR[S.r], d = S.Q.reduce((s, q) => s + Math.abs(q[2] - R.F(q[0])), 0) / S.Q.length, ok = d <= .9; S[ok ? 'ok' : 'aus'] = 1; S.txt = `<span class="${ok ? 'p' : 'n'}">Im Mittel ${zahl(d)} Liter daneben.</span> ${ok ? R.e : 'Unter einem Liter soll es sein.'}`; if (ok && S.r === 2) fertig(); },
  fuss() {
    const R = FAHR[S.r], z = S.r === 2, k = 'Oben rot gestrichelt: die Ableitung der Vorlage. So steuert man genau.'; if (S.ok) return { tun: [[z ? 'Noch einmal' : 'Weiter', () => { V.start(S.r + 1, FAHR[S.r + 1].F(0)); neu(); }]], satz: S.txt, klein: k };
    if (S.aus != null) return { tun: [['Neuer Versuch', () => { V.start(S.r, R.F(0)); neu(); }]], satz: S.txt, klein: k }; return { satz: R.t, klein: `${S.r + 1} von 3. ${HTIPP}`, tun: S.Q.length && !S.an ? [{ um: [['Von vorn', () => { V.start(S.r, R.F(0)); neu(); }]] }] : [] }; } });
