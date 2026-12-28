/* 1 · Wie viel ist drin? Rate mal Zeit, dann Streifen */
const DUELL = [
  { A: [poly(4), 3], B: [poly(2), 5], r: 0, e: 'A läuft kürzer, aber doppelt so stark: 4 · 3 = 12 gegen 2 · 5 = 10. Es zählt Höhe mal Breite.' },
  { A: [poly(3), 4], B: [poly(2), 6], r: 1, e: '3 · 4 und 2 · 6 ergeben beide 12. Verschiedene Rechtecke, gleiche Fläche, gleiche Menge.' },
  { A: [RAMPE, 4], B: [poly(2), 4], r: 1, e: 'Das Dreieck ist ein halbes Rechteck: 4 · 4 : 2 = 8. So viel wie ein gleichmäßiger Strahl mit halber Höhe.' },
  { A: [RAMPE, 5], B: [poly(3), 4], r: 0, e: '5 · 5 : 2 = 12,5 gegen 3 · 4 = 12. Einen halben Liter Vorsprung sieht man kaum.' },
  { A: [BOGEN, 6], B: [poly(4), 5], r: 2, e: 'A hat den höheren Gipfel und läuft länger, B gewinnt trotzdem mit 20 zu 19. Der höchste Wert allein sagt wenig.' }
];
const FS = poly(1, 0, 3 / 16), NS_ = [1, 2, 4, 6, 12, 24, 48]; /* steigt von 1 auf 4 l/min, genau 8 Liter */
const US = n => { let s = 0; for (let i = 0; i < n; i++) s += FS.z(4 * i / n); return s * 4 / n; }, OS = n => US(n) + 12 / n;
stationen(1, 'Wie viel ist drin?', {
  satz: 'Die Fläche unter dem Zufluss ist die Wassermenge.',
  mehr: 'Bei gleichmäßigem Zufluss rechnet man Höhe mal Breite: 3 Liter pro Minute · 4 Minuten = 12 Liter. Ändert sich der Zufluss, zerlegt man die Zeit in schmale Streifen. Die Untersumme nimmt in jedem Streifen den kleinsten Wert, die Obersumme den größten. Die wahre Menge liegt dazwischen.',
  neu: ['Neugierig?', 'Archimedes hat im 3. Jahrhundert vor Christus den Kreis zwischen Vielecke mit 96 Ecken gesperrt und so π auf zwei Kommastellen eingegrenzt. Einschachteln von innen und außen ist also über 2200 Jahre alt, nur das Wasserglas ist neu.'],
  v: [
    HAND,
    { id: 'duell', t: 'Duell', regie: 'Vor jedem Duell abstimmen lassen, dann erst antippen. Frage dazu: „Woran erkennt man die Menge im Bild?“ Beim letzten Duell tippen die meisten auf A, weil der Gipfel höher ist.',
      an() { Object.assign(S, { r: 0, wahl: null, auf: 0, mA: null, mB: null, wer: '' }); }, soll: () => S.mB == null ? 0 : S.mB,
      glas: () => ({ marken: [S.mA != null && [S.mA, `A ${zahl(S.mA)} l`, '#A3243B'], S.mB != null && [S.mB, `B ${zahl(S.mB)} l`]].filter(Boolean) }),
      bild(W, H) {
        const D = DUELL[S.r], m = W / 2; ['A', 'B'].forEach((n, i) => {
          const [f, b] = D[n], kl = W <= 340, K = koord({ x: [0, 6], y: [0, 5], r: kl ? [40, 40 + i * H / 2, W - 14, H / 2 * (i + 1) - 26] : [i ? m + 44 : 52, 74, i ? W - 18 : m - 14, H - 56], xl: W < 600 ? '' : 'Minuten', yl: i && !kl ? '' : 'Liter pro Minute', yk: 'l/min', rand: .1, xl2: W < 600 && !kl ? 2 : 0 }), M_ = S['m' + n], bis = M_ != null ? b : S.wer === n && S.t != null ? S.t : 0;
          if (bis) flaeche(K, f.z, 0, bis); K.achsen(); kurve(K, f.z, 0, b, 'kv' + (i ? '' : ' kr')); senk(K, b, 0, f.z(b), { stroke: i ? 'var(--tinte)' : 'var(--rubin)', 'stroke-width': 4 });
          el('text', { x: K.r[0] + 6, y: kl ? K.r[1] - 10 : 48, class: 'gross', x_: n + (M_ != null ? `: ${zahl(M_)} Liter` : '') }); if (S.wer === n && S.t != null) punkt(K, S.t, f.z(S.t), 'var(--tinte)', 8);
        });
      },
      los1(w) { const D = DUELL[S.r], [f, b] = D.A, [h, c] = D.B; S.wahl = w; if (w === D.r) S.auf++; S.wer = 'A'; fliess({ a: 0, b, v: b / 2.2, rate: f.z, hoehe: f.Z, ende() { S.mA = f.Z(b); S.wer = ''; fliess({ a: 0, b: 1, v: 1.5, rate: t => t > .3 ? -6 : 0, hoehe: t => S.mA * Math.min(1, 1.35 - 1.35 * t), ende() { S.wer = 'B'; fliess({ a: 0, b: c, v: c / 2.2, rate: h.z, hoehe: h.Z, ende() { S.wer = ''; S.mB = h.Z(c); if (S.r === DUELL.length - 1) fertig(); neu(); } }); } }); } }); },
      fuss() {
        const D = DUELL[S.r], z = S.r === DUELL.length - 1; if (S.mB == null) return S.wahl == null ? { tun: ['A', 'gleich viel', 'B'].map((t, i) => [t, () => V.los1(i)]), satz: 'Welcher Hahn bringt mehr Wasser?', klein: `Duell ${S.r + 1} von 5. Tipp zuerst, dann läuft es.` } : { satz: `Du sagst: ${['A', 'gleich viel', 'B'][S.wahl]}.`, klein: 'Schau auf das Glas.' };
        return { tun: [[z ? 'Noch einmal' : 'Weiter', () => { const a = z ? 0 : S.auf, r = z ? 0 : S.r + 1; V.an(); S.r = r; S.auf = a; neu(); }]], satz: `<span class="${S.wahl === D.r ? 'p' : 'n'}">${S.wahl === D.r ? 'Richtig.' : S.r === 3 ? 'Knapp daneben ist auch vorbei.' : 'Nein.'}</span> ${D.e}`, klein: z ? `${S.auf} von 5 Duellen richtig getippt.` : '' };
      } },
    { id: 'rechteck', t: 'Zwölf Liter', regie: 'Zuerst Rechtecke für 12 Liter suchen lassen, dann nach der Einheit fragen: Warum kommt beim Multiplizieren „Liter“ heraus?',
      an() { Object.assign(S, { b: 2, h: 2, gef: [] }); }, soll: () => S.b * S.h > 20 ? 20 : S.b * S.h, strahl: () => 0, glas: () => ({ marken: [[12, 'Ziel 12 l', '#A3243B']] }),
      formel: () => `<span class="int"><span>${S.h} ${BR('Liter', '<span class="weg">min</span>')} · ${S.b} <span class="weg" style="font-size:.72em">min</span></span>${ERG(S.b * S.h)}</span>`,
      bild() {
        const K = koord({ x: [0, 6], y: [0, 5], xl: 'Zeit t in Minuten', yl: 'Zufluss in Liter pro Minute', yk: 'Liter/min' }); S.gef.forEach(([b, h]) => kasten(K, 0, b, 0, h, 'none', { stroke: 'var(--tief)', 'stroke-width': 3, 'stroke-dasharray': '9 7' }));
        kasten(K, 0, S.b, 0, S.h, 'url(#wp)'); for (let i = 1; i < S.b; i++) senk(K, i, 0, S.h, { stroke: 'rgba(255,255,255,.7)' }); for (let j = 1; j < S.h; j++) el('line', { x1: K.X(0), x2: K.X(S.b), y1: K.Y(j), y2: K.Y(j), stroke: 'rgba(255,255,255,.7)', 'stroke-width': 2.5 }); K.achsen();
        const zi = (px, py_) => V.setze(klemm(Math.round(K.tx(px)), 1, 6), klemm(Math.round(K.ty(py_)), 1, 5)); griff({ k: 'e', x: K.X(S.b), y: K.Y(S.h), xy: 'xy', wert: S.b * S.h, name: 'Ecke des Rechtecks', zieh: zi, taste: (r, hoch) => V.setze(klemm(S.b + (hoch ? 0 : r), 1, 6), klemm(S.h + (hoch ? r : 0), 1, 5)) });
      },
      setze(b, h) { if (b === S.b && h === S.h) return; S.b = b; S.h = h; neu(); if (!GZ) V.los(); },
      los() { if (S.b * S.h === 12 && !S.gef.some(q => q[0] === S.b)) { S.gef.push([S.b, S.h]); if (S.gef.length === 3) fertig(); neu(); } },
      fuss() { const n = S.gef.length, L = S.gef.map(q => `${q[1]} · ${q[0]}`).join(' und '); return n === 3 ? { satz: '<span class="p">Alle drei gefunden.</span> Die Form ist dem Wasser egal, es zählt die Fläche.', klein: 'Minuten kürzen sich weg, übrig bleiben Liter. Ein Kästchen ist ein Liter.' } : { satz: `Zieh die Ecke, bis genau <span class="n">12 Liter</span> im Glas sind.`, klein: n ? `Gefunden: ${L}. ${n === 1 ? 'Es gibt noch zwei andere Rechtecke.' : 'Eines fehlt noch.'}` : 'Drei verschiedene Rechtecke schaffen das.' }; } },
    { id: 'streifen', t: 'Einkreisen', regie: 'Vor dem Verfeinern schätzen lassen, wie viele Streifen für einen Liter Genauigkeit nötig sind. „Lücken stapeln“ zeigt, warum die Genauigkeit beliebig gut wird: Die Säule bleibt gleich hoch und wird immer dünner.',
      an() { Object.assign(S, { i: 0, st: 0, sz: 0, da: 0 }); S.ani = dt => { if (Math.abs(S.sz - S.st) > .002) { S.st += (S.sz - S.st) * Math.min(1, dt * 5); if (Math.abs(S.sz - S.st) < .01) S.st = S.sz; malen(); } }; },
      soll: () => S.da ? 8 : US(NS_[S.i]), glas: () => { const n = NS_[S.i]; return { marken: [[US(n), `Untersumme ${zahl(US(n), 2)}`, '#0B5567'], [OS(n), `Obersumme ${zahl(OS(n), 2)}`, '#A3243B']], baender: S.da ? [] : [[US(n), OS(n), 'rgba(242,184,75,.42)']] }; },
      bild(W) {
        const n = NS_[S.i], d = 4 / n, K = koord({ x: [0, 6], y: [0, 5], r: [58, 26, W - 26, g.clientHeight - 56], xl: 'Zeit t in Minuten', yl: 'Zufluss z in Liter pro Minute', yk: 'Liter/min' }), r = n > 12 ? 0 : 1.5, e = S.st;
        for (let i = 0; i < n; i++) { const u = FS.z(i * d), o = FS.z((i + 1) * d); kasten(K, i * d, i * d + d, 0, u, 'url(#wp)', { stroke: '#fff', 'stroke-width': r }); const x0 = i * d + (4.7 - i * d) * e; kasten(K, x0, x0 + d, u, o, 'url(#wg)', { stroke: '#fff', 'stroke-width': r }); }
        K.achsen(); kurve(K, FS.z, 0, 4); senk(K, 4, 0, 4); if (e === 1) { el('text', { x: K.X(4.7 + d / 2), y: K.Y(4) - 12, 'text-anchor': 'middle', class: 't', x_: `3 · 4 : ${n} = ${zahl(12 / n, 2)}` }); }
      },
      setze(i) { S.i = i; if (NS_[i] >= 12 && !S.da) { S.da = 1; fertig(); } if (NS_[i] < 4) S.sz = 0; neu(); },
      fuss() { const n = NS_[S.i], d = 12 / n; return { tun: [{ st: 'Streifen', w: n, auf: r => V.setze(klemm(S.i + r, 0, 6)) }].concat(n >= 4 ? [{ um: [['Lücken stapeln', () => { S.sz = S.sz ? 0 : 1; neu(); }, S.sz]] }] : []),
        satz: S.sz ? `Die goldenen Stücke passen in eine Säule: 3 hoch, 4 : ${n} breit, also <span class="n">${zahl(d, 2)} Liter</span>.` : `Sicher drin ist die <span class="p">Untersumme ${zahl(US(n), 2)}</span>, mehr als die <span class="n">Obersumme ${zahl(OS(n), 2)}</span> kann es nicht sein. Abstand: ${zahl(d, 2)} Liter.`,
        klein: S.sz ? 'Doppelt so viele Streifen, halb so breite Säule. So wird die Lücke kleiner als jede positive Zahl, die du nennst.' : S.da ? 'Eingekreist: Es sind genau 8 Liter. Die blauen Balken bilden die Untersumme, zusammen mit den goldenen Stücken sind sie die Obersumme.' : 'Blau bis zum kleinsten Wert im Streifen, Gold bis zum größten. Kreise das Wasser auf 1 Liter genau ein.' }; } },
    CHECK([
      { q: 'Aus einem Hahn fließen 6 Minuten lang gleichmäßig 3 Liter pro Minute. Wie viel ist im Glas?', n: 18, einh: 'Liter', e: '3 · 6 = 18. Höhe mal Breite.', f: { 2: 'Geteilt wird hier nicht. In jeder der 6 Minuten kommen 3 Liter dazu.', 9: 'Nicht addieren: In jeder der 6 Minuten kommen 3 Liter dazu.' } },
      { q: 'Der Zufluss steigt in 5 Minuten gleichmäßig von 0 auf 4 Liter pro Minute. Wie viel ist im Glas?', n: 10, einh: 'Liter', e: 'Ein Dreieck: 5 · 4 : 2 = 10.', f: { 20: 'Das wäre das ganze Rechteck. Unter der Geraden liegt nur die Hälfte.' }, fig: p => { const K = koord({ x: [0, 6], y: [0, 5], r: [34, 8, 284, 176] }, p); flaeche(K, t => .8 * t, 0, 5); K.achsen(); kurve(K, t => .8 * t, 0, 5); } },
      { q: 'Der Zufluss steigt ständig. Berechne die Untersumme mit vier Streifen.', tab: '<table class="wert"><tr><th>Minute</th><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td></tr><tr><th>Liter/min</th><td>1</td><td>2</td><td>4</td><td>5</td><td>7</td></tr></table>', n: 12, einh: 'Liter', e: 'Jeder Streifen nimmt den kleineren Rand: 1 + 2 + 4 + 5 = 12.', f: { 18: 'Das ist die Obersumme. Die Untersumme nimmt in jedem Streifen den kleineren Rand.', 19: 'Du hast fünf Werte addiert, es gibt aber nur vier Streifen.' } },
      { q: 'Untersumme 12 Liter, Obersumme 18 Liter, der Zufluss steigt ständig. Welche Menge ist möglich?', o: ['15 Liter', '10 Liter', '20 Liter', '12 Liter'], w: ['Die Untersumme ist sicher drin. Weniger als 12 Liter geht nicht.', 'Mehr als die Obersumme geht nicht.', 'Dann müsste der Zufluss in jedem Streifen am kleinsten Wert bleiben. Er steigt aber.'], zwei: 1, e: 'Die Menge liegt zwischen Untersumme und Obersumme.' },
      { q: 'Der Zufluss nimmt ständig ab. Welchen Wert nimmt die Untersumme in jedem Streifen?', o: ['den am rechten Rand', 'den am linken Rand', 'den in der Mitte', 'den Mittelwert aus beiden Rändern'], w: ['Links ist der Zufluss noch größer. Das ergibt die Obersumme.', 'Die Mitte liegt höher als der rechte Rand.', 'Der Mittelwert liegt über dem kleinsten Wert.'], e: 'Beim Fallen ist der kleinste Wert rechts. „Untersumme heißt links“ stimmt nur, wenn die Funktion steigt.' }
    ])
  ]
});
