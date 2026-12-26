# Mathematik 8. Klasse: Gesamtdatei bauen

`python3 build.py` setzt `../mathematik8.html` aus der Hülle (`host.html`, `host.js`), dem gemeinsamen Aussehen (`einheit.css`), der Brücke (`vor.js`, `bridge.js`) den sechs Modulen in `module/` und den Stationen in `glas/` (Integral 1 bis 7, Normalverteilung n1 bis n5) zusammen.

- Ein Modul weiterentwickeln: neue Fassung nach `module/` legen, `build.py` starten. Kommen Stationen dazu, vorher `ext.py` anpassen und laufen lassen (schreibt `idx.json`).
- Das Bild der Startseite: `ufer.py hell|dunkel 1500 1372 56` (Blender als Python-Modul `bpy`), danach `bild.py`. Die Pfade in `ufer.py`, `bild.py`, `ext.py` und den Tests zeigen auf die damalige Arbeitsumgebung.
- `/portal.js` liegt im Repository `uwgymkni.github.io` und zeichnet die gemeinsame Leiste aller Klassen. Sie holt sich die Angaben über `OM8HOST` in `host.js`. Ohne diese Datei erscheint die eigene Leiste aus `host.html`.
- `stationen.json`: sieben Stationen des Integrals, danach die Seiten des alten Moduls nach Gruppen (Üben, Vertiefung, Nachlesen). Kapitel und Wiederholung legt `host.js` fest (`k`: i Integral, n Normalverteilung, w Wiederholen).
- `glas/`: `motor.js` ist die gemeinsame Bühne (Graph, Glas, Aufgabenblatt, Lernstand `om8g-prog`), jede Station steht in `station-N.js` (Integral) oder `norm-N.js` (Normalverteilung). Eine Ansicht besteht aus `an`, `bild`, `glas`, `fuss` und wahlweise `formel`; die Köpfe der Dateien erklären das. Neue Ansicht: Eintrag in `v` und `f` in `stationen.json` erhöhen. Neue Station: außerdem Datei in `build.py`, `UEB` in `host.js`, Stein in `ufer.py`.
- Glasbilder: `python3 glas/gefaess.py leer|halb|voll 800 1280 80 [nacht]`, danach als WebP ablegen. `punkte.json` gibt an, wo Boden, Rand und Hahn im Bild liegen.
- Prüfen: `python3 test-glas.py` spielt alle 51 Ansichten mit falschen und richtigen Antworten durch.
- Verweise in den Maturatrainer: je Station in `glas/grund.js` (Knopf „Grundlagen“), auf der Seite „Wiederholen“ in `GRUND` in `host.js`. `python3 test-grund.py` vergleicht alle Adressen mit `gk-index.js` des Maturatrainers und misst Kopfzeile und Fenster. Nach Umbauten im Maturatrainer laufen lassen.
- Weitere Dateien in `glas/`: `hand.js` (Hahn in der Hand, Füllstand steuern), `eigen.js` (eigene Glocke mit der Stoppuhr), `satz.js` (Deuten in Worten), `norm-0.js` (Rechnen mit der Normalverteilung), `check.js` (Skizzen und neue Zahlen zu den Fragen der Checks: `bild(p, v)`, `neu(r)`).
- Speicher: `om8g-prog` Lernstand (`d` geschafft, `h` nur zur Hälfte gewusst), `om8g-falsch` Fragen, die an einem anderen Tag wiederkommen (`Station:Nummer` mit Datum), `om8g-ein` Einstellungen, `om8g-s` Zwischenstand der offenen Ansichten (nur bis der Tab geschlossen wird). Wer die Reihenfolge der Fragen in einem Check ändert, muss die Nummern in `check.js` mitziehen.
- Weitere Tests: `test-fragen.py` (400 Zahlenvarianten je Frage), `test-platz.py` (alle Ansichten in acht Fenstergrößen, auch nach falschen Antworten).
