/* Satz bauen: Ergebnisse in Worten deuten. Zwei Sätze aus Bausteinen, zwei selbst geschrieben */
const SATZBLATT = (L, regie) => ({ id: 'satz', t: 'In Worten', blatt: 1, regie, an() { fragen(L); }, soll: () => 5 * (S.i + S.ok), glas: () => ({ skala: '-' }),
  fuss() { const z = S.i === 3, f = Fr().frei; if (S.ok && z) return { tun: [['Noch einmal']], satz: S.txt, klein: `${S.auf} von 4 beim ersten Mal vollständig.` }; return { tun: S.ok ? [['Weiter', weiter]] : [], satz: S.txt || (f ? 'Jetzt schreibst du den Satz selbst.' : 'Bau den Satz aus drei Teilen.'), klein: S.txt ? '' : f ? 'Geprüft werden nur die Bausteine, nicht die Rechtschreibung.' : `Satz ${S.i + 1} von 4. Bei der Matura heißt das: „Interpretieren Sie im Sachzusammenhang.“` }; } });
const ZT = (a, b) => new RegExp(`${a}\\D{0,40}${b}|(ersten|nach|innerhalb|in den)\\D{0,14}${b}`, 'i');
const SAETZE = [
  { q: `z(t) ist der Zufluss in eine Regentonne in Liter pro Minute. ${INT(0, 20, undefined, '', 'klein')} = 35`, bau: 1, e: 'Zeitraum, Größe, Änderung mit Einheit. Mehr braucht der Satz nicht, aber weniger geht auch nicht.', reihen: [
    { t: 'Wann?', o: ['In der 20. Minute', 'In den ersten 20 Minuten', 'Nach 35 Minuten'], r: 1, w: ['Die Grenzen 0 und 20 sind ein Zeitraum, kein Augenblick.', '', '35 ist das Ergebnis, keine Zeit.'] },
    { t: 'Was?', o: ['fließen insgesamt', 'beträgt der Zufluss', 'sind am Ende'], r: 0, w: ['', 'Der Zufluss ist z(t). Das Integral sammelt ihn auf.', 'Wie viel vorher in der Tonne war, weiß man nicht.'] },
    { t: 'Wie viel?', o: ['35 Liter pro Minute in die Tonne', '35 Liter in der Tonne', '35 Liter in die Tonne'], r: 2, w: ['Liter pro Minute mal Minuten ergibt Liter.', 'Das wäre der Bestand. Das Integral ist nur der Zuwachs.', ''] }] },
  { q: `T′(t) ist die momentane Änderungsrate der Temperatur in °C pro Stunde. ${INT(18, 24, '<i>T</i>′(<i>t</i>) d<i>t</i>', '', 'klein')} = −6`, bau: 1, e: 'Das Minus steckt schon im Wort „sinkt“.', reihen: [
    { t: 'Wann?', o: ['Um 24 Uhr', 'Zwischen 18 und 24 Uhr', 'In 18 Stunden'], r: 1, w: ['Ein Integral gehört zu einem Zeitraum.', '', 'Von 18 bis 24 Uhr sind es 6 Stunden.'] },
    { t: 'Was?', o: ['sinkt die Temperatur', 'beträgt die Temperatur', 'steigt die Temperatur'], r: 0, w: ['', 'Die Temperatur selbst kennt man nicht, nur ihre Änderung.', 'Das Integral ist negativ.'] },
    { t: 'Wie viel?', o: ['auf −6 °C', 'um 6 °C pro Stunde', 'um insgesamt 6 °C'], r: 2, w: ['„Auf“ wäre der Endwert. Das Integral gibt die Änderung an.', 'Pro Stunde sind es im Mittel nur 1 °C.', ''] }] },
  { q: `v(t) ≥ 0 ist die Geschwindigkeit eines Fahrrads in m/s, t in Sekunden. ${INT(5, 15, '<i>v</i>(<i>t</i>) d<i>t</i>', '', 'klein')} = 80`, e: '', frei: { muster: 'Zwischen der 5. und der 15. Sekunde legt das Fahrrad 80 Meter zurück.',
    G: [['Zeitraum', /5\D{1,40}15|fünf\D{1,40}fünfzehn/i, 'Es fehlt der Zeitraum: von wann bis wann?'], ['Größe', /weg|strecke|fähr|zurück|legt|kommt|bewegt/i, 'Es fehlt, was das Fahrrad tut. Geht es um einen Weg oder um eine Geschwindigkeit?'], ['Wert', /80|achtzig/i, 'Es fehlt der Wert.'], ['Einheit', /\d\s*m\b|meter/i, 'Es fehlt die Einheit: m/s mal s ist …']],
    nicht: [[/80\s*(m\/s|km\/h|meter pro)/i, 'm/s mal s ergibt Meter, keine Geschwindigkeit.'], [/geschwindigkeit\D{0,25}80/i, 'Das Integral der Geschwindigkeit ist keine Geschwindigkeit.']] } },
  { q: `P(t) ist die Leistung einer Solaranlage in kW, t in Stunden nach Mitternacht. ${INT(8, 18, '<i>P</i>(<i>t</i>) d<i>t</i>', '', 'klein')} = 24`, e: '', frei: { muster: 'Zwischen 8 Uhr und 18 Uhr liefert die Solaranlage insgesamt 24 Kilowattstunden Energie.',
    G: [['Zeitraum', /8\D{1,40}18|acht\D{1,40}achtzehn/i, 'Es fehlt der Zeitraum: von wann bis wann?'], ['Größe', /energie|strom|liefer|erzeug|produzier|gewinn|leistet/i, 'Es fehlt, was die Anlage in dieser Zeit tut.'], ['Wert', /24|vierundzwanzig/i, 'Es fehlt der Wert.'], ['Einheit', /kwh|kilowattstunde/i, 'Prüf die Einheit: kW mal Stunden ist …']],
    nicht: [[/24\s*(kw|kilowatt)(?!\s*h|stunde)/i, 'kW mal h ergibt kWh.']] } }
];
const NSAETZE = [
  { q: `X ist die Füllmenge einer Flasche in ml. ${M('<i>P</i>(<i>X</i> ≤ 495)')} = 0,106`, bau: 1, e: 'Anteil, Gegenstand, Bereich. So steht es auch auf einem Prüfbericht.', reihen: [
    { t: 'Wie viele?', o: ['Rund 0,1 %', 'Rund 10,6 %', 'Genau 106'], r: 1, w: ['0,106 sind 10,6 %.', '', '0,106 ist ein Anteil, keine Anzahl.'] },
    { t: 'Wovon?', o: ['der Flaschen enthalten', 'des Inhalts sind', 'der Anlage füllt'], r: 0, w: ['', 'Gezählt werden Flaschen, nicht Milliliter.', 'Gezählt werden Flaschen.'] },
    { t: 'Welcher Bereich?', o: ['mindestens 495 ml', 'genau 495 ml', 'höchstens 495 ml'], r: 2, w: ['≤ heißt 495 oder weniger.', 'Ein genauer Wert hat Wahrscheinlichkeit 0.', ''] }] },
  { q: `X ist die Körpergröße eines Mannes in cm. ${M('1 − <i>P</i>(<i>X</i> ≤ 192)')} = 0,02`, bau: 1, e: '1 minus links ist rechts, also größer.', reihen: [
    { t: 'Wie wahrscheinlich?', o: ['Mit einer Wahrscheinlichkeit von 98 %', 'Mit einer Wahrscheinlichkeit von 2 %', 'Mit 2 cm Unterschied'], r: 1, w: ['98 % ist die linke Seite.', '', '0,02 ist eine Wahrscheinlichkeit.'] },
    { t: 'Wer?', o: ['ist ein zufällig ausgewählter Mann', 'sind alle Männer', 'ist der Durchschnitt'], r: 0, w: ['', 'Es geht um einen zufällig ausgewählten.', 'Der Durchschnitt ist μ und nicht zufällig.'] },
    { t: 'Welcher Bereich?', o: ['kleiner als 192 cm', 'genau 192 cm groß', 'größer als 192 cm'], r: 2, w: ['Das wäre P(X ≤ 192).', 'Ein genauer Wert hat Wahrscheinlichkeit 0.', ''] }] },
  { q: `X ist die Wartezeit in der Ordination in Minuten. ${M('<i>P</i>(10 ≤ <i>X</i> ≤ 25)')} = 0,7`, e: '', frei: { muster: '70 % der Patientinnen und Patienten warten zwischen 10 und 25 Minuten.',
    G: [['Anteil', /70\s*(%|prozent)|0[,.]7|siebzig|7 von 10/i, 'Es fehlt der Anteil in Prozent oder als Wahrscheinlichkeit.'], ['Wer', /patient|person|leute|menschen|wartezeit|wart|jemand|man\b/i, 'Es fehlt, wer oder was gemeint ist.'], ['Bereich', /10\D{1,30}25|zehn\D{1,30}fünfundzwanzig/i, 'Es fehlt der Bereich: von wo bis wo?'], ['Einheit', /min/i, 'Es fehlt die Einheit.']],
    nicht: [[/70\s*min/i, '0,7 ist ein Anteil, keine Zeit.']] } },
  { q: `X ist die Laufzeit eines Akkus in Stunden. ${GGB('InversNormal(14, 2, 0.1) = 11.4')}`, e: '', frei: { muster: '10 % der Akkus halten höchstens 11,4 Stunden.',
    G: [['Anteil', /10\s*(%|prozent)|90\s*(%|prozent)|0[,.]1\b|zehn prozent|jeder zehnte/i, 'Es fehlt der Anteil: 0.1 heißt …'], ['Wer', /akku/i, 'Es fehlt, worum es geht.'], ['Grenze', /11[,.]4/, 'Es fehlt die Grenze, die der Befehl liefert.'], ['Richtung', /höchstens|weniger|kürzer|maximal|unter|nicht länger|nur bis|länger als|mindestens|mehr als/i, 'Es fehlt die Richtung: höchstens oder mindestens?'], ['Einheit', /stunde|\bh\b/i, 'Es fehlt die Einheit.']],
    nicht: [[/(^|\D)10\s*(%|prozent)[^.]*(mindestens|länger als|mehr als)/i, 'Der Befehl zählt von links: Die 10 % sind die kürzesten Laufzeiten.'], [/90\s*(%|prozent)[^.]*(höchstens|weniger|kürzer|maximal)/i, '90 % halten länger als 11,4 Stunden.']] } }
];
