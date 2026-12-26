/* Rechnen mit der Normalverteilung, von mehreren Stationen verwendet */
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
const GGB = t => `<span class="gg">${t}</span>`;
