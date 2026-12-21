# Digitale Selbstlernkurse

Interaktive Selbstlernkurse und Übungen für **Mathematik**, **Physik** und **Naturwissenschaften** an der Fachoberschule und Berufsoberschule (FOS/BOS) in Bayern.

Die Kurse laufen direkt im Browser, auf dem Computer, dem Tablet und dem Handy. Sie brauchen keine Installation und keine Anmeldung. Der Lernfortschritt bleibt nur im Browser des jeweiligen Geräts gespeichert. Es werden keine Daten an einen Server übertragen.

**Zur Website:** https://onlinemathandphysics.github.io/digitale-selbstlernkurse/

## Inhalt

### Mathematik

**Mathematik Ergänzung FOS 11T** (Ordner `mathematik/ergaenzung-fos-11t/`)

| Thema | Angebot | Datei |
|---|---|---|
| Quadratische Funktionen, Gleichungen und Ungleichungen, LGS, Funktionsgleichungen | Übungskurs: Mathematik Ergänzung | `mathematik-ergaenzung.html` |

Der Übungskurs erarbeitet keine Theorie und hat keine PDF-Zusammenfassung. Zu jedem Thema gibt es einen Fit-Check, durchgerechnete Beispiele zum Aufklappen, Übungen und einen Kurztest.

**Mathematik Additum FOS|BOS 12T** (Ordner `mathematik/additum-fosbos-12t/`)

| Lernbereich | Angebot | Datei |
|---|---|---|
| LB 2 – Trigonometrie | Quiz: Allgemeine Sinusfunktion | `quiz-allgemeine-sinusfunktion.html` |
| LB 2 – Trigonometrie | Selbstlernkurs: Goniometrische Gleichungen | `goniometrische-gleichungen.html` |
| LB 2 – Trigonometrie | Selbstlernkurs: Kurvendiskussion trigonometrischer Funktionen | `kurvendiskussion-trigonometrie.html` |

### Physik

**Physik Vorklasse F10|B11 T** (Ordner `physik/vorklasse-f10-b11-t/`)

| Lernbereich | Angebot | Datei |
|---|---|---|
| LB 1 – Grundlagen der Mechanik I | Selbstlernkurs: Kräfte und ihre Wirkungen | `kraefte-und-ihre-wirkungen.html` |

Der Kurs entspricht dem in Naturwissenschaften 12 Nichttechnik. Er trägt die Bezeichnung der Vorklasse, hat eine eigene PDF-Zusammenfassung und speichert den Fortschritt getrennt. Fit-Check und Wiederholungsbausteine arbeiten mit Gewichtskraft und Auftrieb statt mit Geschwindigkeit. Zusätzlich enthält er in Abschnitt 4 eine Übung zum Auftrieb (Schwimmen, Schweben, Sinken, Steigen) und in Abschnitt 8 einen kurzen Hinweis, was Beschleunigung bedeutet.

### Naturwissenschaften

**Naturwissenschaften FOS|BOS 12 Nichttechnik** (Ordner `naturwissenschaften/fosbos-12-nichttechnik/`)

| Lernbereich | Angebot | Datei |
|---|---|---|
| LB 1 – Kräfte und ihre Wirkungen | Selbstlernkurs: Kräfte und ihre Wirkungen | `kraefte-und-ihre-wirkungen.html` |
| LB 1 – Kräfte und ihre Wirkungen | Selbstlernkurs: Mechanische Arbeit und Kraftwandler | `arbeit-und-kraftwandler.html` |

**Naturwissenschaften Vorklasse F10|B11 Nichttechnik** (Ordner `naturwissenschaften/vorklasse-f10-b11-nichttechnik/`)

| Lernbereich | Angebot | Datei |
|---|---|---|
| LB 2 – Kräfte und ihre Wirkungen | Selbstlernkurs: Kräfte und ihre Wirkungen | `kraefte-und-ihre-wirkungen.html` |

Der Kurs entspricht dem in Physik Vorklasse F10|B11 T, aber ohne den Auftrieb (kein Teil zum Schwimmen, Schweben, Sinken und Steigen in Abschnitt 4, im Fit-Check statt der Auftriebsfrage eine Frage zur Masse aus der Gewichtskraft). Er hat eine eigene PDF-Zusammenfassung und speichert den Fortschritt getrennt.

## Aufbau des Repositorys

```
index.html                          Startseite
impressum.html                      Impressum und Datenschutz
favicon.svg, favicon.ico            Symbol im Browser-Tab
apple-touch-icon.png                Symbol auf dem Homescreen (iPhone, iPad)
assets/
  site.css                          Gemeinsames Design der Übersichtsseiten (Clean)
  fonts/                            Schrift Poppins für die Übersichtsseiten
mathematik/
  ergaenzung-fos-11t/
    index.html                      Übersicht Mathematik Ergänzung 11T
    mathematik-ergaenzung.html
  additum-fosbos-12t/
    index.html                      Übersicht Additum 12T
    goniometrische-gleichungen.html
    kurvendiskussion-trigonometrie.html
    quiz-allgemeine-sinusfunktion.html
physik/
  vorklasse-f10-b11-t/
    index.html                      Übersicht Physik Vorklasse F10|B11 T
    kraefte-und-ihre-wirkungen.html
naturwissenschaften/
  fosbos-12-nichttechnik/
    index.html                      Übersicht Naturwissenschaften 12 Nichttechnik
    kraefte-und-ihre-wirkungen.html
    arbeit-und-kraftwandler.html
  vorklasse-f10-b11-nichttechnik/
    index.html                      Übersicht Naturwissenschaften Vorklasse F10|B11 Nichttechnik
    kraefte-und-ihre-wirkungen.html
```

Die Übersichtsseiten und das Impressum nutzen das gemeinsame Stylesheet `assets/site.css`. Die Schrift liegt im Repository und wird nicht von fremden Servern geladen.

Jede Kursdatei ist in sich abgeschlossen: Schriften, Formelsatz und Grafiken sind eingebettet. Die Kurse funktionieren deshalb auch offline, wenn man die HTML-Datei herunterlädt und im Browser öffnet.

## Lizenz

Die Inhalte stehen unter der Lizenz [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Eingebettete Fremdkomponenten (KaTeX, pdf-lib, die Schriften „Nothing You Could Do“, Poppins, Carlito und Lora) stehen unter ihren eigenen Lizenzen. Details stehen in der Datei [LICENSE](LICENSE).
