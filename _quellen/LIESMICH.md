# Quellen der Selbstlernkurse

Dieser Ordner wird von GitHub Pages nicht veröffentlicht (Ordnername mit Unterstrich). Er enthält alles, woraus die Kursdateien entstehen.
Regeln für Arbeit und Veröffentlichung: im claude.ai-Projekt „Lernpfade in html5“, Dateien `claude/Leitfaden_*.md`.

```
_quellen/
  werkzeuge/bauen.py                 ein Bau-Skript für alle Kurse
  werkzeuge/design_aktualisieren.py  Design und Seitenleiste in fertigen Kursdateien erneuern, ohne Neubau
  werkzeuge/designs.py               Zusammensetzung der Designs (von beiden benutzt)
  werkzeuge/neuer_kurs.py            neuen Kurs aus einem vorhandenen anlegen
  werkzeuge/pdf.py                   PDF-Zusammenfassung drucken
  werkzeuge/alt/                     frühere Skripte, nur zum Nachschlagen
  designs/                           heft.css, heft_bilder.css, heft_bausteine.css, clean.css, clean_bausteine.css,
                                     <design>_<kurs>.css (Regeln nur für einen Kurs); mkdesigns.py, genpencil.js, runpencil.js
                                     (Schriften und Buntstiftbilder neu erzeugen, selten nötig)
  seitenleiste/                      sidebar_v2.css, sidebar_v2.js (alle Kurse); abzeichen.css, abzeichen.js (Sterne, Tipps,
                                     Abzeichen; nur in Kursen mit <style id="lp-abzeichen">); tests/abzeichen_regeln.js
  kurse/<kurs>/                      kurs.json, <kurs>.src.html, tests/, pdf/ (Vorlage der PDF-Zusammenfassung)
```

## Befehle (im Wurzelordner des Repositorys)

| Zweck | Befehl |
|---|---|
| Kurs bauen (schreibt direkt an den Platz im Repository) | `python3 _quellen/werkzeuge/bauen.py <kurs>` |
| alle Kurse auflisten | `python3 _quellen/werkzeuge/bauen.py --liste` |
| nur Design, Seitenleiste oder Abzeichen-Baustein geändert | `python3 _quellen/werkzeuge/design_aktualisieren.py --alle` |
| Zählregeln der Abzeichen prüfen | `node _quellen/seitenleiste/tests/abzeichen_regeln.js` |
| neuer Kurs | `python3 _quellen/werkzeuge/neuer_kurs.py <neu> <vorlage> <pfad.html> "<Titel>"` |
| PDF-Zusammenfassung neu drucken | `python3 _quellen/werkzeuge/pdf.py <vorlage.html> <kurs> [schlüssel]` |
| was hat sich geändert | `git status`, `git diff --stat` |

Ein Bau ändert gegenüber der veröffentlichten Datei nur, was sich am Quelltext, an den Designs oder an der Seitenleiste geändert hat, und die
Stand-Zeile. KaTeX, pdf-lib, Schriften, Buntstiftbilder, Handschrift, PDF und Vorschaubild holt `bauen.py` aus der veröffentlichten Datei.
