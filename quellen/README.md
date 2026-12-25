# Mathematik 8. Klasse: Gesamtdatei bauen

`python3 build.py` setzt `../mathematik8.html` aus der Hülle (`host.html`, `host.js`), dem gemeinsamen Aussehen (`einheit.css`), der Brücke (`vor.js`, `bridge.js`) und den sechs Modulen in `module/` und den neuen Stationen in `lernen/` zusammen.

- Ein Modul weiterentwickeln: neue Fassung nach `module/` legen, `build.py` starten. Kommen Stationen dazu, vorher `ext.py` anpassen und laufen lassen (schreibt `idx.json`).
- Das Bild der Startseite: `ufer.py hell|dunkel 1500 1372 56` (Blender als Python-Modul `bpy`), danach `bild.py`. Die Pfade in `ufer.py`, `bild.py`, `ext.py` und den Tests zeigen auf die damalige Arbeitsumgebung.
- `/portal.js` liegt im Repository `uwgymkni.github.io` und zeichnet die gemeinsame Leiste aller Klassen. Sie holt sich die Angaben über `OM8HOST` in `host.js`. Ohne diese Datei erscheint die eigene Leiste aus `host.html`.
- `stationen.json` ordnet die Seiten des alten Integralmoduls den zehn Stationen zu. Kapitel und Wiederholung legt `host.js` fest (`k`: i Integral, n Normalverteilung, w Wiederholen).
- `lernen/`: Stationen in kurzen Schritten. `motor.js` und `motor.css` stammen aus der 7. Klasse, `anfang.js` verbindet sie mit der Hülle, jede Station steht in `station-NN.js`. Eine neue Station braucht dazu einen Eintrag in `stationen.json`, in `NACHBAR` (`anfang.js`) und in `host.js` bei `X.st`.
