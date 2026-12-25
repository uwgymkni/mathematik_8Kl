/* Station 2 · Unter- und Obersumme */
/* Streifen unter einem Graphen. art: 'u' kleinster, 'o' größter Wert im Streifen, 'l' Wert am linken, 'r' am rechten Rand */
function wertIm(f, a, b, art) {
  if (art === 'l') return f(a); if (art === 'r') return f(b);
  let v = f(a); for (let k = 1; k <= 24; k++) { const y = f(a + (b - a) * k / 24); v = art === 'u' ? Math.min(v, y) : Math.max(v, y); } return v;
}
function streifen(f, a, b, n, art) { const d = (b - a) / n; return Array.from({ length: n }, (_, i) => { const x = a + i * d; return { x, d, y: wertIm(f, x, x + d, art) }; }); }
const summeVon = L => L.reduce((s, r) => s + r.y * r.d, 0);
function malStreifen(pl, g, L, farbe, voll = .2) { g.innerHTML = ''; const rand = L.length > 80 ? 0 : L.length > 30 ? 1 : 2; L.forEach(r => S('rect', { x: pl.X(r.x), y: pl.Y(Math.max(r.y, 0)), width: Math.max(.4, pl.X(r.x + r.d) - pl.X(r.x)), height: Math.max(0, pl.Y(0) - pl.Y(r.y)), fill: farbe, 'fill-opacity': voll, stroke: farbe, 'stroke-width': rand }, g)); }

station({
  id: 'summen', stnr: 2, part: 1, short: 'Unter- und Obersumme', title: 'Unter- und Obersumme',
  hook: { q: 'Wie groß ist eine Fläche mit krummem Rand?', t: 'Ein Rechteck berechnet man mit Länge mal Breite. Unter einer Kurve gibt es keine Höhe, die überall passt. Archimedes hatte dafür vor über 2200 Jahren einen Trick: Er rechnete einmal absichtlich zu klein und einmal absichtlich zu groß.' },
  regie: ['Schritt 1 als Schätzwettbewerb: Alle legen sich fest, dann erst auflösen.', 'In Schritt 2 zuerst fragen, ab wie vielen Streifen die Klasse mit dem Ergebnis zufrieden wäre.', 'Schritt 4 klärt den häufigsten Fehler dieser Station. Nicht überspringen.'],
  steps: [
    {
      t: 'Schätz den Weg', kind: 'frage',
      why: 'Ein Auto fährt an und bremst nach 8 Sekunden wieder bis zum Stillstand. Der gefahrene Weg ist die Fläche unter dem Graphen. Ein einziges Rechteck soll genauso groß sein.',
      task: 'Verschieb die Oberkante, bis das Rechteck gleich groß ist wie die Fläche unter der Kurve, und leg dich fest.',
      tips: ['Was oben über die Kurve hinausragt, muss die Lücken unter der Kurve ausgleichen.', 'Die richtige Höhe liegt über der Hälfte von 16 m/s, aber deutlich darunter.'],
      tour: [['st', 'Die Kurve zeigt die Geschwindigkeit in jeder Sekunde. Gesucht ist die Fläche darunter.'], ['x:0=6.6,7>6.6,13', 'So verschiebst du die Oberkante. Jetzt ragt oben sehr viel hinaus.'], ['p:', 'Vergleiche die Ecken, die übrig bleiben, mit dem Bogen, der fehlt.'], ['pb:Festlegen', 'Wenn beides ungefähr gleich groß ist, legst du dich fest.']],
      build(el, s) {
        const f = t => t * (8 - t), W = 256 / 3; let y = 7, fest = false;
        const pl = new Plot({ H: 430, x0: -.6, x1: 8.8, y0: -1.6, y1: 18 }); pl.axes({ xl: 't in s', yl: 'v in m/s', xt: 1, yt: 4 });
        const fl = pl.path('under', { fill: 'var(--dx)', 'fill-opacity': .13, stroke: 'none' }); fl.setAttribute('d', pl.area(f, 0, 8));
        const re = S('rect', { fill: 'var(--gold)', 'fill-opacity': .22, stroke: 'var(--gold)', 'stroke-width': 3 }, pl.g.over);
        pl.path('curve', { stroke: 'var(--ink)', 'stroke-width': 3.5 }).f(f, 0, 8);
        const echt = pl.line('over', { stroke: 'var(--left)', 'stroke-width': 3, 'stroke-dasharray': '10 6' }); echt.style.display = 'none';
        const griff = pl.dot('top', { fill: 'var(--gold)', r: 12 }), rd = lcd([{ cap: 'Dein Rechteck' }, { k: 'h', l: 'Höhe', c: 'c3' }, { k: 'a', l: 'Höhe · 8 s', c: 'c3 big' }, { k: 'w', l: 'wirklicher Weg', c: 'c4' }]); rd.set('w', '?');
        const say = h('div', { class: 'say', html: 'Zieh an der Oberkante des Rechtecks.' });
        const upd = () => { setA(re, { x: pl.X(0), width: pl.X(8) - pl.X(0), y: pl.Y(y), height: pl.Y(0) - pl.Y(y) }); griff.at(6.6, y); rd.set('h', fmt(y, 1) + ' m/s'); rd.set('a', fmt(8 * y, 1) + ' m'); };
        pl.drag(p => { if (fest) return; y = clamp(Math.round(p.y * 10) / 10, .5, 16.5); upd(); });
        const lb = btn('Festlegen', () => { if (fest) return; fest = true; lb.disabled = true; echt.style.display = ''; echt.to(0, W / 8, 8, W / 8); rd.set('w', fmt(W, 1) + ' m'); const e = Math.abs(8 * y - W); say.innerHTML = `${e < 3 ? 'Sehr gut getroffen.' : e < 12 ? 'Nahe dran.' : 'Daneben, und das geht fast allen so.'} Du hast ${fmt(e, 1)} m ${8 * y < W ? 'zu wenig' : 'zu viel'}.<small>Die gestrichelte Linie liegt bei ${fmt(W / 8, 2)} m/s. Das ist die mittlere Geschwindigkeit.</small>`; s.done(); }, 'primary');
        el.append(h('div', { class: 'cols' }, stage(pl.svg, toolbar(lb)), h('div', { class: 'side' }, rd)), h('div', { class: 'block' }, say)); upd();
      }
    },
    {
      t: 'Zu klein und zu groß', kind: 'entdecke',
      why: 'Schätzen ist unsicher. Mit Streifen weiß man, woran man ist: Die einen Rechtecke bleiben unter der Kurve, die anderen ragen darüber hinaus. Der Weg liegt dazwischen.',
      task: 'Nimm so viele Streifen, dass Ober- und Untersumme weniger als 10 m auseinanderliegen.',
      tips: ['Die orangen Flächen über den türkisen sind genau der Unterschied.', 'Mehr Streifen heißt schmälere Streifen. Probier mehr als 20.'],
      tour: [['st', 'Türkis sind die Rechtecke unter der Kurve, orange ist das, was die großen Rechtecke zu viel haben.'], ['r:0=12', 'Mehr Streifen. Der orange Rand wird dünner.'], ['h:.lcd', 'Die Untersumme wächst, die Obersumme schrumpft. Der Weg liegt immer dazwischen.']],
      build(el, s) {
        const f = t => t * (8 - t); let n = 4, wer = 'b';
        const pl = new Plot({ H: 440, x0: -.6, x1: 8.8, y0: -1.6, y1: 18 }); pl.axes({ xl: 't in s', yl: 'v in m/s', xt: 1, yt: 4 });
        const gO = S('g', {}, pl.g.under), gU = S('g', {}, pl.g.under); pl.path('curve', { stroke: 'var(--ink)', 'stroke-width': 3.5 }).f(f, 0, 8);
        const rd = lcd([{ cap: 'Weg in Metern' }, { k: 'o', l: 'Obersumme', c: 'c4' }, { k: 'u', l: 'Untersumme', c: 'c1' }, { k: 'd', l: 'Unterschied', c: 'c3 big' }]), say = h('div', { class: 'say' });
        const upd = () => {
          const U = streifen(f, 0, 8, n, 'u'), O = streifen(f, 0, 8, n, 'o'), u = summeVon(U), o = summeVon(O);
          malStreifen(pl, gO, wer === 'u' ? [] : O, 'var(--right)', .3); malStreifen(pl, gU, wer === 'o' ? [] : U, 'var(--dx)', .34);
          rd.set('o', `<span style="color:var(--right)">${fmt(o, 1)}</span>`); rd.set('u', fmt(u, 1)); rd.set('d', fmt(o - u, 1)); say.innerHTML = `Der Weg liegt zwischen ${fmt(u, 1)} m und ${fmt(o, 1)} m.`; if (o - u < 10) s.done();
        };
        const sl = slider(`Streifen ${M('n')}`, 1, 60, 1, n, v => { n = v; upd(); }, v => fmt(v, 0));
        el.append(h('div', { class: 'cols' }, stage(pl.svg, toolbar(sl), toolbar(seg([['b', 'beide'], ['u', 'nur Untersumme'], ['o', 'nur Obersumme']], wer, v => { wer = v; upd(); }, 'Anzeige'))), h('div', { class: 'side' }, rd)), h('div', { class: 'block' }, say)); upd();
      },
      ext: [ext('geschichte', 'Archimedes und das 96-Eck', { when: 'um 250 v. Chr.', html: `<p>Archimedes schachtelte so den Kreis ein: innen ein regelmäßiges Vieleck, außen eines. Er begann mit Sechsecken und verdoppelte die Ecken, bis er bei 96 war.</p><p>Damit konnte er beweisen, dass ${M('π')} zwischen 3${fr('10', '71')} und 3${fr('1', '7')} liegt. Das sind zwei richtige Nachkommastellen, gerechnet ohne Dezimalzahlen.</p>` })]
    },
    {
      t: 'Selbst rechnen', kind: 'rechne',
      why: `Vier Streifen gehen mit Papier und Stift. ${M('f')}(${M('x')}) = ${M('x')}² steigt auf [0; 4], darum liegt der kleinste Wert jedes Streifens links und der größte rechts.`,
      task: 'Geh die Rechnung Zeile für Zeile durch. An zwei Stellen entscheidest du.',
      tips: ['Jeder Streifen: Höhe mal Breite. Dann alles addieren.', 'Bei der Untersumme kommt f(0) vor, aber nicht f(4).'],
      tour: [['h:.eqs', 'Zuerst die Breite eines Streifens.'], ['ok:', 'Für die Untersumme nimmt man die vier linken Ränder.'], ['ok:', 'Einsetzen und addieren.'], ['p:', 'Bei der Obersumme sind es die rechten Ränder. Welche Stellen sind das?']],
      build(el, s) {
        const F = x => `${M('f')}(${x})`;
        el.append(stepper([
          [`Δ${M('x')} = ${fr('4 − 0', '4')} = 1`, 'vier gleich breite Streifen auf [0; 4]'],
          [`${M('U')}<sub>4</sub> = (${F(0)} + ${F(1)} + ${F(2)} + ${F(3)}) · Δ${M('x')}`, 'f steigt: kleinster Wert am linken Rand'],
          [`${M('U')}<sub>4</sub> = (0 + 1 + 4 + 9) · 1 = 14`, 'einsetzen und addieren'],
          [`${M('O')}<sub>4</sub> = (${F(1)} + ${F(2)} + ${F(3)} + ${F(4)}) · Δ${M('x')}`, 'größter Wert am rechten Rand'],
          [`${M('O')}<sub>4</sub> = (1 + 4 + 9 + 16) · 1 = 30`, 'einsetzen und addieren'],
          [`14 ≤ ${M('A')} ≤ 30`, 'Die Fläche liegt dazwischen. Mehr weiß man mit vier Streifen noch nicht.']
        ], () => s.done()));
      }
    },
    {
      t: 'Liegt unten immer links?', kind: 'denke',
      why: `Bei ${M('x')}² lag der kleinste Wert jedes Streifens am linken Rand. Hier haben alle Rechtecke die Höhe vom linken Rand. Rot ist, was über die Kurve hinausragt.`,
      task: 'Finde einen Graphen, bei dem die linken Ränder nicht die Untersumme liefern.',
      tips: ['Untersumme heißt: Kein Rechteck ragt über die Kurve hinaus.', 'Probier einen Graphen, der fällt.'],
      tour: [['st', 'Alle Rechtecke haben die Höhe vom linken Rand. Dieser Graph steigt, und sie bleiben darunter.'], ['b:fällt', 'Hier fällt der Graph. Links ist jetzt der größte Wert im Streifen.'], ['p:', 'Ob links unten oder oben ist, hängt also vom Graphen ab.']],
      build(el, s) {
        const FS = { a: ['steigt', x => 1 + x * x / 3.2], b: ['fällt', x => 6.2 - x * x / 3.4], c: ['steigt und fällt', x => 1.2 + 4.6 * Math.sin(x * Math.PI / 4) ** 2] }; let k = 'a';
        const pl = new Plot({ H: 440, x0: -.35, x1: 4.5, y0: -.7, y1: 7 }); pl.axes({ xl: 'x', yl: 'f(x)', xt: 1, yt: 2 });
        const g = S('g', {}, pl.g.under), gR = S('g', {}, pl.g.under), cv = pl.path('curve', { stroke: 'var(--ink)', 'stroke-width': 3.5 }), say = h('div', { class: 'say' });
        const upd = () => {
          const f = FS[k][1], n = 8, L = streifen(f, 0, 4, n, 'l'); cv.f(f, 0, 4); malStreifen(pl, g, L, 'var(--dx)', .26); gR.innerHTML = ''; let zu = 0;
          L.forEach(r => { let d = '', da = false; for (let i = 0; i <= 20; i++) { const x = r.x + r.d * i / 20, y = Math.min(r.y, f(x)); if (r.y - f(x) > .02) da = true; d += (i ? 'L' : 'M') + pl.X(x).toFixed(1) + ' ' + pl.Y(y).toFixed(1); } if (da) { zu++; S('path', { d: d + `L${pl.X(r.x + r.d)} ${pl.Y(r.y)}L${pl.X(r.x)} ${pl.Y(r.y)}Z`, fill: 'var(--fall)', 'fill-opacity': .6 }, gR); } });
          say.innerHTML = zu === 0 ? 'Kein Rechteck ragt hinaus.<small>Hier liefern die linken Ränder die Untersumme.</small>' : zu === n ? 'Alle acht Rechtecke ragen hinaus.<small>Hier liefern die linken Ränder die Obersumme.</small>' : `${zu} von ${n} Rechtecken ragen hinaus.<small>Das ist weder Unter- noch Obersumme. Man muss in jedem Streifen den kleinsten Wert suchen.</small>`;
          if (zu) s.done();
        };
        el.append(stage(pl.svg, toolbar(seg(Object.entries(FS).map(([a, b]) => [a, b[0]]), k, v => { k = v; upd(); }, 'Graph'))), h('div', { class: 'block' }, say)); upd();
      }
    },
    {
      t: 'Immer mehr Streifen', kind: 'entdecke',
      why: `Zurück zu ${M('x')}² auf [0; 4]. Mit vier Streifen lag die Fläche zwischen 14 und 30. Jetzt übernimmt der Computer das Addieren.`,
      task: 'Verdopple die Streifen, bis der Unterschied kleiner als 0,1 ist.',
      tips: ['Schau in der Tabelle, was beim Verdoppeln mit dem Unterschied geschieht.', 'Der Unterschied ist 64 : n. Wie groß muss n sein?'],
      tour: [['st', 'Vier Streifen. Der orange Rand ist noch breit.'], ['b:Verdoppeln', 'Doppelt so viele Streifen, halber Unterschied.'], ['b:Verdoppeln', 'Noch einmal. Beide Summen rücken von zwei Seiten an dieselbe Zahl heran.'], ['h:.tw', 'In der Tabelle siehst du, wie schnell das geht.']],
      build(el, s) {
        const f = x => x * x; let n = 4; const pl = new Plot({ H: 440, x0: -.35, x1: 4.5, y0: -1.6, y1: 17.5 }); pl.axes({ xl: 'x', yl: 'f(x)', xt: 1, yt: 4 });
        const gO = S('g', {}, pl.g.under), gU = S('g', {}, pl.g.under); pl.path('curve', { stroke: 'var(--ink)', 'stroke-width': 3.5 }).f(f, 0, 4);
        const tb = h('tbody'), say = h('div', { class: 'say' });
        const upd = () => {
          const u = 64 / 3 - 32 / n + 32 / (3 * n * n), o = u + 64 / n; malStreifen(pl, gO, streifen(f, 0, 4, n, 'r'), 'var(--right)', .3); malStreifen(pl, gU, streifen(f, 0, 4, n, 'l'), 'var(--dx)', .34);
          tb.prepend(h('tr', { class: 'in' }, h('td', {}, String(n)), h('td', {}, fmtf(u, 2)), h('td', {}, fmtf(o, 2)), h('td', {}, fmtf(o - u, 2)))); while (tb.children.length > 5) tb.lastChild.remove();
          const fertig = o - u < .1; mehr.disabled = fertig; say.innerHTML = fertig ? `Beide Summen laufen auf 64 : 3 zu, das sind 21,33…<small>Dieser gemeinsame Grenzwert heißt bestimmtes Integral von 0 bis 4.</small>` : 'Untersumme und Obersumme rücken zusammen.'; if (fertig) s.done();
        };
        const mehr = btn('Verdoppeln', () => { n *= 2; upd(); }, 'primary'), neu = btn('Von vorne', () => { n = 4; tb.innerHTML = ''; upd(); }, 'ghost');
        el.append(h('div', { class: 'cols' }, stage(pl.svg, toolbar(mehr, neu)), h('div', { class: 'side' }, h('div', { class: 'tw', style: 'margin:0' }, h('table', { class: 'rt', style: 'width:100%' }, h('thead', {}, h('tr', {}, ['n', 'U', 'O', 'O − U'].map(c => h('th', {}, c)))), tb)))), h('div', { class: 'block' }, say)); upd();
      },
      ext: [ext('warum', 'Warum wird der Unterschied so klein?', { html: `<p>Schieb alle orangen Reststücke nach links übereinander. Sie bilden einen einzigen Streifen: so breit wie Δ${M('x')} und so hoch wie ${M('f')}(4) − ${M('f')}(0) = 16.</p><p>Der Unterschied ist also 16 · Δ${M('x')} = 16 · ${fr('4', 'n')} = ${fr('64', 'n')}. Mit genug Streifen wird er so klein, wie man will.</p>` })]
    },
    {
      t: 'Festhalten', kind: 'verstehe', why: 'Zwei Summen, die von unten und oben an dieselbe Zahl heranrücken: Mehr braucht es für die Fläche unter einer Kurve nicht.', task: 'Löse die Kontrollaufgabe. Dann wartet der Kurzcheck.',
      tips: ['Die Streifen sind 6 : 3 = 2 breit. Die Ränder liegen bei 0, 2, 4 und 6.', 'Für die Untersumme: f(0), f(2) und f(4).'],
      sol: [[`Δ${M('x')} = 6 : 3 = 2`, 'Ränder 0, 2, 4, 6'], [`${M('f')}(0) = 0, ${M('f')}(2) = 2, ${M('f')}(4) = 8, ${M('f')}(6) = 18`, 'Funktionswerte'], [`${M('U')}<sub>3</sub> = (0 + 2 + 8) · 2 = 20`, 'linke Ränder, weil f steigt'], [`${M('O')}<sub>3</sub> = (2 + 8 + 18) · 2 = 56`, 'rechte Ränder']],
      tour: [['h:.def', 'In jedem Streifen den kleinsten Wert nehmen: Untersumme. Den größten: Obersumme.'], ['h:.exc .q', 'Zuerst die Streifenbreite, dann die Funktionswerte an den Rändern.']],
      build(el, s) {
        el.append(rule('Unter- und Obersumme', `${M('U<sub>n</sub>')} : in jedem Streifen der kleinste Funktionswert mal Δ${M('x')}, dann addieren<br>${M('O<sub>n</sub>')} : in jedem Streifen der größte Funktionswert mal Δ${M('x')}, dann addieren<br>${M('U<sub>n</sub>')} ≤ ${M('A')} ≤ ${M('O<sub>n</sub>')}`, 'gold'),
          numq(`${M('f')}(${M('x')}) = ½${M('x')}² auf [0; 6], drei gleich breite Streifen. Wie groß sind Unter- und Obersumme?`, [{ l: `${M('U')}<sub>3</sub> =`, a: 20 }, { l: `${M('O')}<sub>3</sub> =`, a: 56 }], `Breite 2, Werte 0, 2, 8 und 18. ${M('U')}<sub>3</sub> = (0 + 2 + 8) · 2 = 20 und ${M('O')}<sub>3</sub> = (2 + 8 + 18) · 2 = 56.`, () => s.done()));
      }
    }
  ],
  check: [
    () => { const b = pick([2, 3, 4]), a = rint(1, 3); let u = 0; for (let i = 0; i < b; i++) u += a * i * i; return { q: `f(x) = ${a === 1 ? '' : a}x² auf [0; ${b}], Streifenbreite 1. Wie groß ist die Untersumme?`, n: u, tol: .001, l: 'U =', tip: 'f steigt, also zählen die linken Ränder: 0, 1, …', why: `${Array.from({ length: b }, (_, i) => fmt(a * i * i)).join(' + ')} = ${u}.` }; },
    () => { const c = rint(6, 9); return { q: `f(x) = ${c} − x auf [0; 4], vier gleich breite Streifen. Wie groß ist die Untersumme?`, n: 4 * c - 10, tol: .001, l: 'U =', tip: 'f fällt. Wo liegt dann der kleinste Wert im Streifen?', why: `f fällt, also die rechten Ränder: ${c - 1} + ${c - 2} + ${c - 3} + ${c - 4} = ${4 * c - 10}.` }; },
    () => { const u = rint(11, 19), o = u + rint(3, 6); return { q: `Zu einem Graphen gehören die Untersumme ${u} und die Obersumme ${o}. Was folgt für die Fläche A?`, o: [`A liegt zwischen ${u} und ${o}.`, `A ist genau ${fmt((u + o) / 2, 1)}.`, `A ist ${o - u}.`, `A ist größer als ${o}.`], a: 0, tip: 'Unten zu klein, oben zu groß.', why: 'Die Mitte wäre eine gute Schätzung, aber sicher weiß man nur die Grenzen.' }; },
    () => ({ q: 'Die Zahl der Streifen wird immer größer. Was geschieht mit Unter- und Obersumme einer stetigen Funktion?', o: ['Beide nähern sich derselben Zahl.', 'Beide wachsen unbegrenzt.', 'Die Untersumme wird null.', 'Der Unterschied bleibt gleich.'], a: 0, tip: 'Denk an die Tabelle mit den Verdopplungen.', why: 'Der gemeinsame Grenzwert ist das bestimmte Integral.' }),
    () => ({ q: 'Wann liefern die linken Ränder die Obersumme?', o: ['wenn der Graph fällt', 'wenn der Graph steigt', 'immer', 'nie'], a: 0, tip: 'Die Obersumme braucht den größten Wert im Streifen.', why: 'Fällt der Graph, ist der linke Wert der größte im Streifen.' })
  ]
});
TIPP['summen/2'] = ['Die Streifen werden immer schmäler. Was geschieht mit dem Unterschied zwischen Obersumme und Untersumme?', ['Er bleibt gleich.', 'Er wird beliebig klein.', 'Ab genug Streifen ist er null.'], 1, 'Er wird so klein, wie man will, aber hier nie genau null.'];
TIPP['summen/4'] = ['Alle Rechtecke bekommen die Höhe vom linken Rand. Ist das immer die Untersumme?', ['Ja, immer.', 'Nur wenn der Graph steigt.', 'Nur wenn der Graph fällt.'], 1, 'Steigt der Graph, ist der Wert links der kleinste im Streifen. Fällt er, ist er der größte.'];
ANTW.summen = [5, 'So groß wie die Zahl, an die Untersumme und Obersumme von zwei Seiten heranrücken, wenn die Streifen immer schmäler werden.'];
Object.assign(MSG, { 'summen/1': '<b>Festgelegt.</b> Ein Rechteck reicht nur zum Schätzen. Wie man sicher eingrenzt, zeigt der nächste Schritt.', 'summen/2': '<b>Eingeschachtelt.</b> Man weiß jetzt, wie weit man höchstens danebenliegt.', 'summen/3': '<b>U₄ = 14 und O₄ = 30.</b> Dazwischen liegt die Fläche.', 'summen/4': '<b>Links ist nur dann unten, wenn der Graph steigt.</b> Sonst muss man in jedem Streifen nachsehen.', 'summen/5': '<b>Fast kein Unterschied mehr.</b> Aus zwei Summen ist eine Zahl geworden.', 'summen/6': '<b>20 und 56.</b> Drei Streifen sind grob, aber die Fläche liegt sicher dazwischen.' });
DEC['summen/2'] = {
  1: ['Welche Funktionswerte braucht die Untersumme?', `${M('U')}<sub>4</sub> = (${M('f')}(1) + ${M('f')}(2) + ${M('f')}(3) + ${M('f')}(4)) · Δ${M('x')}`, `${M('U')}<sub>4</sub> = (${M('f')}(0) + ${M('f')}(4)) · Δ${M('x')}`, 'Der Graph steigt. In jedem Streifen ist der Wert am linken Rand der kleinste.'],
  3: ['Und welche braucht die Obersumme?', `${M('O')}<sub>4</sub> = (${M('f')}(0) + ${M('f')}(1) + ${M('f')}(2) + ${M('f')}(3)) · Δ${M('x')}`, `${M('O')}<sub>4</sub> = 4 · ${M('f')}(4) · Δ${M('x')}`, 'Jetzt zählt in jedem Streifen der größte Wert, also der am rechten Rand.']
};
