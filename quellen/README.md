# Mathematik 8. Klasse: Gesamtdatei bauen

`python3 build.py` setzt `../mathematik8.html` aus der Hülle (`host.html`, `host.js`), dem gemeinsamen Aussehen (`einheit.css`), der Brücke (`vor.js`, `bridge.js`) und den sechs Modulen in `module/` zusammen.

- Ein Modul weiterentwickeln: neue Fassung nach `module/` legen, `build.py` starten. Kommen Stationen dazu, vorher `ext.py` anpassen und laufen lassen (schreibt `idx.json`).
- Das Bild der Startseite: `ufer.py hell|dunkel 1500 1372 56` (Blender als Python-Modul `bpy`), danach `bild.py`. Die Pfade in `ufer.py`, `bild.py`, `ext.py` und den Tests zeigen auf die damalige Arbeitsumgebung.
- `/portal.js` liegt im Repository `uwgymkni.github.io` und setzt den Knopf „Alle Klassen“.
