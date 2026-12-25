/* Normalverteilung 1 · Die Glocke. Das volle Glas sind 100 % */
const erfc = x => { const z = Math.abs(x), t = 1 / (1 + z / 2), r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277))))))))); return x >= 0 ? r : 2 - r; };
const NV = (m, s) => ({ m, s, z: x => Math.exp(-(((x - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI)), Z: x => erfc(-(x - m) / s / Math.SQRT2) / 2 });
const quantil = (N, p) => { let a = N.m - 9 * N.s, b = N.m + 9 * N.s; for (let i = 0; i < 70; i++) { const c = (a + b) / 2; N.Z(c) < p ? a = c : b = c; } return (a + b) / 2; };
const GAUSS = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
const proz = (p, st = 1) => zahl(p * 100, st) + ' %', PZ = (t, v) => `<span class="int" style="padding:.22em .1em"><span><i>P</i>(${t})</span>${typeof v === 'number' ? ERG(v * 100, '%') : ERG(v, '')}</span>`;
/* Zeichenfläche mit Glocke: nur eine Achse, darunter die Werte. ymax hält die Höhe fest, wenn sich σ ändert */
const glocke = (N, o) => koord(Object.assign({ glocke: 1, rand: 0, y: [0, (o.ymax || N.z(N.m)) * 1.1], r: [30, g.clientWidth < 600 ? 92 : 118, g.clientWidth - 30, g.clientHeight - 58] }, o));
const mitte = (K, N) => senk(K, N.m, 0, N.z(N.m), { stroke: 'var(--matt)', 'stroke-width': 2, 'stroke-dasharray': '3 7' });
/* Wasser läuft, während ein Zeiger von a nach b über die Glocke wandert. start in Prozent (0 bis 1) */
const fuelle = (N, a, b, ende, start = 0) => { const v = Math.abs(b - a) / 2.8; fliess({ a, b, v: Math.max(v, N.s * .3), rate: x => N.z(x) / N.z(N.m) * 6 + .4, hoehe: x => klemm(20 * (start + Math.abs(menge(N, a, x))), 0, 20), ende }); };
const leere = (N, a, b, ende, start) => { const v = Math.abs(b - a) / 2.4; fliess({ a, b, v: Math.max(v, N.s * .3), rate: x => -(N.z(x) / N.z(N.m) * 5 + .4), hoehe: x => klemm(20 * (start - Math.abs(menge(N, a, x))), 0, 20), ende }); };
const FL = NV(500, 4), ML = 'Füllmenge X in Milliliter';
const HOLEN = [
  { t: 'Füll das Glas ganz.', ok: p => p > .995, e: 'Weiter als 12 ml von 500 entfernt liegt fast keine Flasche. Die ganze Fläche ist 1, also 100 %.' },
  { t: 'Hol genau die <span class="n">Hälfte</span> ins Glas.', ok: p => Math.abs(p - .5) < .016, e: 'Von der Mitte bis ganz außen ist es genau die Hälfte. Schmale Streifen rund um 500 gehen auch.' },
  { t: 'Bring das Glas auf <span class="n">0 %</span>, aber lass a und b in der Nähe von 500.', ok: (p, a, b) => a === b && Math.abs(a - 500) < 6, e: '' }
];
const DREH = [
  { m: 506, s: 4, t: 'Die Kunden beschweren sich. Stell die Anlage auf 506 ml.', e: 'Neues μ, gleiche Form: Die Glocke wandert nur.' },
  { m: 500, s: 2, t: 'Eine bessere Düse: gleiche Mitte, halb so viel Streuung.', e: 'Halbes σ, doppelte Höhe. Anders geht es nicht, denn das Glas muss voll bleiben.' },
  { m: 496, s: 6, t: 'Die alte Anlage im Keller füllt zu wenig ein und streut stark.', e: 'Großes σ heißt breit und niedrig.' },
  { m: 502, s: 3, w: 1, t: 'Diesmal ohne Vorlage: Die Wendestellen sollen bei 499 und 505 liegen.', e: 'μ liegt genau dazwischen, σ ist der Abstand von der Mitte zur Wendestelle: μ = 502, σ = 3.' }
];
stationen('n1', 'Die Glocke', {
  satz: 'Wahrscheinlichkeit ist Fläche. Unter der ganzen Glocke liegt genau 1, also 100 %.',
  mehr: `Bei gemessenen Größen gehört Wahrscheinlichkeit zu Bereichen: ${M('<i>P</i>(<i>a</i> ≤ <i>X</i> ≤ <i>b</i>)')} ist die Fläche unter der Dichtefunktion f von a bis b, also ein Integral. Ein einzelner Wert hat Wahrscheinlichkeit 0, darum ist es gleich, ob man &lt; oder ≤ schreibt. Der Erwartungswert μ ist die Mitte. Die Standardabweichung σ ist der Abstand von der Mitte zur Wendestelle.`,
  neu: ['Neugierig?', 'Carl Friedrich Gauß hat die Kurve beim Rechnen mit Messfehlern berühmt gemacht. Auf dem letzten deutschen Zehnmarkschein war er mit ihr abgebildet, samt Formel. Wer damals bezahlte, hatte also immer einen Spickzettel dabei.'],
  v: [
    { id: 'anlage', t: 'Abfüllanlage', regie: 'Vor dem Start das Muster in die Luft zeichnen lassen. Beim Verschmälern der Balken fragen: „Was bleibt gleich, wenn die Balken schmäler werden?“ Die Fläche.', label: 'Verteilung der Füllmengen',
      an() { Object.assign(S, { rat: null, n: 0, D: [], bw: 2, gl: 0, zone: 0 }); S.ani = dt => { if (S.rat == null || S.n >= 3000 || S.halt) return; const z = ruhig ? 3000 : Math.max(1, Math.round((S.n * .9 + 14) * dt)); for (let i = 0; i < z && S.n < 3000; i++) { const x = 500 + 4 * GAUSS(); S.D.push(x); S.n++; if (Math.abs(x - 500) <= 4) S.zone++; } soll = 20 * S.zone / S.n; malen(); if (S.n >= 3000) fuss(); }; },
      soll: () => S.n ? 20 * S.zone / S.n : 0, strahl: () => S.rat != null && S.n < 3000 ? 2.5 : 0, glas: () => ({ skala: '%', marken: S.n >= 3000 ? [[20 * S.zone / S.n, proz(S.zone / S.n, 0), '#9A5C08']] : [] }),
      formel: () => `<span class="int" style="font-family:H;font-weight:800;font-size:.72em;padding:.35em .1em"><span>${zahl(S.n)} Flaschen</span></span>`,
      bild(W) {
        const K = koord({ glocke: 1, x: [486, 514], y: [0, .125], xs: 4, rand: 0, xl: ML, r: [30, 74, W - 30, g.clientHeight - 58] }); kasten(K, 496, 504, 0, .118, 'var(--gelb)', { opacity: .55, rx: 10 }); el('text', { x: K.X(500), y: K.Y(.118) + 24, 'text-anchor': 'middle', class: 't', x_: '496 bis 504 ml' });
        const b = S.bw, H = {}; S.D.forEach(x => { const i = Math.round((x - 500) / b); H[i] = (H[i] || 0) + 1; }); for (const i in H) { const x = 500 + i * b; if (x > 486 && x < 514) kasten(K, x - b / 2, x + b / 2, 0, Math.min(.122, H[i] / S.n / b), 'url(#wp)', { stroke: 'var(--karte)', 'stroke-width': b < 1 ? .7 : 2 }); } K.achsen(); if (S.gl) kurve(K, FL.z, 486, 514, 'kv kr');
      },
      fuss() {
        if (S.rat == null) return { tun: [{ wahl: ['fast alle nahe bei 500, außen wenige', 'jede Menge gleich oft', 'zwei Gipfel'].map((t, i) => [t, () => { S.rat = i; neu(); }]) }], satz: 'Eine Anlage soll 500 ml einfüllen, trifft es aber nie genau. Was kommt bei 3000 Flaschen heraus?' };
        if (S.n < 3000) return { satz: `Dein Tipp: ${['fast alle nahe bei 500', 'jede Menge gleich oft', 'zwei Gipfel'][S.rat]}.`, klein: 'Das Glas zeigt den Anteil der Flaschen im goldenen Bereich. Zuerst zappelt er, dann wird er ruhig.' };
        return { tun: [{ st: 'Balkenbreite', w: zahl(S.bw, 2) + ' ml', auf: r => { const L = [.5, 1, 2, 4]; S.bw = L[klemm(L.indexOf(S.bw) + r, 0, 3)]; neu(); } }, { um: [['Glocke', () => { S.gl = 1 - S.gl; if (S.gl) fertig(); neu(); }, S.gl]] }], satz: S.gl ? 'Je schmäler die Balken, desto genauer folgen sie der Glocke. Sie heißt <span class="n">Dichtefunktion</span>.' : `${S.rat ? 'Es wird doch eine Glocke: ' : 'Genau, eine Glocke: '}viele kleine Fehler heben sich meistens auf, selten häufen sie sich.`, klein: S.gl ? 'Balken und Glocke haben dieselbe Fläche, zusammen 100 %.' : 'Mach die Balken schmäler und leg dann die Glocke darüber.' };
      } },
    { id: 'flaeche', t: 'Fläche', regie: 'Die dritte Aufgabe ist der Kern: Genau 500 ml hat Wahrscheinlichkeit 0, obwohl die Kurve dort am höchsten ist. Fragen: „Wie viele Nachkommastellen hat genau?“', label: 'Glocke mit zwei ziehbaren Grenzen',
      an() { Object.assign(S, { r: 0, a: 497, b: 501, ok: 0 }); }, p: () => menge(FL, S.a, S.b), soll: () => 20 * V.p(), glas: () => ({ skala: '%', marken: S.r === 1 ? [[10, '50 %', '#A3243B']] : [] }), formel: () => PZ(`${S.a} ≤ <i>X</i> ≤ ${S.b}`, V.p()),
      bild() { const K = glocke(FL, { x: [486, 514], xs: 4, xl: ML }); zwischen(K, FL.z, () => 0, S.a, S.b, 'url(#wp)'); K.achsen(); kurve(K, FL.z); const an = (k, v) => griffAb(K, k, v, w => { if (S.ok) return; if (k === 'a') S.a = klemm(w, 486, S.b); else S.b = klemm(w, S.a, 514); neu(); }, { y: K.r[3] - (k === 'a' ? 28 : S.b - S.a < 3 ? 84 : 28) }); an('a', S.a); an('b', S.b); },
      los() { if (!S.ok && HOLEN[S.r].ok(V.p(), S.a, S.b)) { S.ok = 1; if (S.r === 2) fertig(); neu(); } },
      fuss() { const R = HOLEN[S.r], z = S.r === 2; if (S.ok) return { tun: [[z ? 'Noch einmal' : 'Weiter', () => { if (z) V.an(); else { S.r++; S.ok = 0; } neu(); }]], satz: `<span class="p">Geschafft.</span> ${z ? `Genau ${S.a},000… ml trifft keine Flasche: Ein Strich hat keine Fläche.` : R.e}`, klein: z ? `Die Höhe f(${S.a}) ist keine Wahrscheinlichkeit. Und P(X ≤ ${S.a}) ist dasselbe wie P(X < ${S.a}).`.replace('X < ', 'X &lt; ') : '' }; return { tun: [['Prüfen', () => { V.los(); if (!S.ok) { S.txt = 1; neu(); } }]], satz: `${R.t}`, klein: S.txt && S.r === 2 ? 'Wie schmal muss ein Bereich sein, damit gar nichts hineinpasst?' : `Aufgabe ${S.r + 1} von 3. Zieh a und b, das Glas zeigt die Wahrscheinlichkeit.` }; } },
    { id: 'regler', t: 'μ und σ', regie: 'Auf das Glas zeigen: Es bleibt voll, egal was man dreht. Daraus die Klasse begründen lassen, warum eine schmale Glocke hoch sein muss.', label: 'Glocke mit Griffen für Mitte und Breite',
      an() { V.runde(0); }, runde(i) { Object.assign(S, { r: i, m: i ? DREH[i - 1].m : 500, s: i ? DREH[i - 1].s : 4, ok: 0 }); }, soll: () => 20, glas: () => ({ skala: '%' }), formel: () => `<span class="int" style="gap:.7em;padding:.3em .1em"><span><i>μ</i> = ${S.m}</span><span style="color:var(--rubin)"><i>σ</i> = ${S.s}</span></span>`,
      bild(W) {
        const R = DREH[S.r], N = NV(S.m, S.s), K = koord({ glocke: 1, x: [484, 516], y: [0, .222], xs: 4, rand: 0, xl: ML, r: [30, 26, W - 30, g.clientHeight - 58] }); flaeche(K, N.z, 484, 516); K.achsen(); if (!R.w && !S.ok) kurve(K, NV(R.m, R.s).z, 484, 516, 'kv kr kd'); kurve(K, N.z, 484, 516); mitte(K, N);
        [-1, 1].forEach(v => { senk(K, S.m + v * S.s, 0, N.z(S.m + S.s), { stroke: 'var(--rubin)', 'stroke-width': 2.5 }); }); punkt(K, S.m - S.s, N.z(S.m - S.s), '#A3243B', 7); const yw = K.Y(N.z(S.m + S.s));
        griff({ k: 'm', t: 'μ', x: K.X(S.m), y: K.r[3] - 26, wert: S.m, name: 'Erwartungswert', zieh: x => V.dreh(klemm(Math.round(K.tx(x)), 490, 510), S.s), taste: r => V.dreh(klemm(S.m + r, 490, 510), S.s) }); griff({ k: 's', t: 'σ', x: K.X(S.m + S.s), y: yw, wert: S.s, name: 'Standardabweichung', zieh: x => V.dreh(S.m, klemm(Math.round(K.tx(x)) - S.m, 2, 8)), taste: r => V.dreh(S.m, klemm(S.s + r, 2, 8)) });
      },
      dreh(m, s) { if (S.ok || m === S.m && s === S.s) return; S.m = m; S.s = s; neu(); if (!GZ) V.los(); }, los() { const R = DREH[S.r]; if (S.m === R.m && S.s === R.s) { S.ok = 1; if (S.r === 3) fertig(); neu(); } },
      fuss() { const R = DREH[S.r], z = S.r === 3; if (S.ok) return { tun: [[z ? 'Noch einmal' : 'Weiter', () => { V.runde(z ? 0 : S.r + 1); neu(); }]], satz: `<span class="p">Passt.</span> ${R.e}` }; return { satz: R.t, klein: `Einstellung ${S.r + 1} von 4. Zieh μ und σ${R.w ? '. Der rote Punkt sitzt auf der Wendestelle' : ', bis die Glocke auf der gepunkteten liegt'}.` }; } },
    CHECK([
      { q: 'X ist normalverteilt. Wie groß ist P(X = 500)?', o: ['0', 'f(500)', '50 %', 'sehr klein, aber größer als 0'], w: ['f(500) ist die Höhe der Kurve. Wahrscheinlichkeit ist Fläche.', '50 % ist P(X ≤ μ), wenn 500 die Mitte ist.', 'Ein Strich hat gar keine Fläche.'], zwei: 1, e: 'Ein einzelner Wert ist ein Strich ohne Breite.' },
      { q: 'Wie groß ist die gesamte Fläche unter einer Dichtefunktion? Gib eine Zahl an, keine Prozent.', n: 1, e: 'Irgendeinen Wert muss X annehmen. Das sind 100 % = 1.', f: { 100: '100 % stimmt, als Zahl ist das 1.' } },
      { q: 'Zwei Anlagen haben dasselbe μ. Anlage B hat das kleinere σ. Wie sieht die Glocke von B aus?', o: ['schmäler und höher', 'schmäler und niedriger', 'breiter und niedriger', 'nach links verschoben'], w: ['Dann wäre die Fläche kleiner als 1.', 'Das gehört zu einem größeren σ.', 'Verschoben wird nur durch μ.'], zwei: 1, e: 'Weniger Streuung heißt schmäler, und wegen der Fläche 1 auch höher.' },
      { q: 'Eine Dichtefunktion hat ihr Maximum bei 178 und ihre Wendestellen bei 164 und 192. Wie groß ist σ?', n: 14, e: '192 − 178 = 14.', f: { 28: 'Das ist der Abstand der beiden Wendestellen, also 2σ.', 178: 'Das ist μ.' } },
      { q: 'P(X &lt; 503) = 0,77. Wie groß ist P(X ≤ 503)?', o: ['auch 0,77', 'etwas mehr als 0,77', '0,23', 'Das kann man nicht sagen.'], w: ['Dazu käme nur P(X = 503), und das ist 0.', '0,23 ist P(X > 503).', 'Doch: Der Unterschied ist P(X = 503).'], zwei: 1, e: 'Der eine Wert mehr bringt keine Fläche dazu.' }
    ])
  ]
});
