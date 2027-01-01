---
title: "Pflichtenheft: Interaktive Lernplattform „Doppelte Buchführung (RAK-L)“"
subtitle: "Spezifikation, Systemarchitektur & Wiederherstellungsplan · Version 5.1"
author: "DI (FH) Martin Steiner · LLA Weitau · UFRW 2. Klasse"
date: "01.01.2027 · beschreibt den Live-Stand v5.1 (Commit 6569795)"
lang: de-AT
---

# 0. Zweck dieses Dokuments und Notfallplan

Dieses Pflichtenheft beschreibt die Lernplattform so vollständig, dass sie bei einem technischen Problem **von Claude wiederhergestellt oder neu aufgebaut** werden kann. Es ersetzt die Version 4.0 (Stand 13.12.2026). Fassung 5.1 (01.01.2027) ergänzt alles, was seit v4.5 live gegangen ist: Bedienung (v4.6), Fortschritt je Stufe und Ausfüll-Leiste (v4.7), wechselnde Geschäftsfälle in Modul 7 (v4.8), Zufallsstart (v4.9), Tutor (v5.0) und Bedienbalken (v5.1).

**Wichtigste Regel für jeden Neuaufbau:** Die **Beispiel-Nummern** (z. B. `M7-S3-2484`) sind im Unterricht auf Ausdrucken, in QR-Codes und in Schularbeiten in Verwendung. Ein Neuaufbau ist erst dann fertig, wenn **jede Nummer wieder genau dieselben Zahlen** liefert. Das wird mit den Fingerabdrücken in Anhang A geprüft.

## 0.1 Wo die Plattform gesichert ist

| Ort | Inhalt | Zweck |
|---|---|---|
| GitHub-Repository `WeitauUFRW/ufrw`, Branch `main` | `index.html` (= live), `.nojekyll`, `README.md`, ab v5.0 auch `docs/`, `apps-script/`, `quellen/`, `tools/` | Hauptquelle; jede Version ist in der Git-Historie abrufbar |
| Claude-Projektordner `pflichtenheft/wiederherstellung/` und `Sicherung_Lernplattform_v5.1.zip` | Kopie des ganzen Repos (Stand v5.1) inkl. `index.html`, `Code.gs` v4, Sprint- und Landkarten-Quelle, Fingerabdruck-Skript | zweite Sicherung, falls GitHub nicht erreichbar ist |
| Martins eigener PC / OneDrive (empfohlen) | dieselben Dateien als ZIP | dritte Sicherung, unabhängig von Claude und GitHub |
| Google-Tabelle „UFRW 2. Klasse – Übungsprotokoll“ | alle Schülerergebnisse, Einstellungen (PIN, Schwellen, Prüf-Schlüssel) | Daten; das Script dazu steht im Repo unter `apps-script/Code.gs` |

## 0.2 Wiederherstellung in drei Stufen

**Stufe A – Seite ist kaputt, Datei ist da** (z. B. eine fehlerhafte Änderung wurde live geschaltet):
Claude setzt `index.html` auf den letzten guten Commit zurück (neuer Commit, kein Umschreiben der Historie) und pusht auf `main`. GitHub Pages ist nach ca. 1 Minute aktuell. Erfolg prüfen: Actions-Lauf „pages build and deployment“ grün, Martin lädt die Seite neu.

**Stufe B – Repository oder GitHub Pages ist weg:**
Neues Repository anlegen (öffentlich, Name `ufrw` unter dem Konto `WeitauUFRW`, damit die Adresse `https://weitauufrw.github.io/ufrw/` gleich bleibt). Dateien aus der Sicherung (0.1) hochladen, `.nojekyll` nicht vergessen, Pages aktivieren: *Settings → Pages → Deploy from a branch → main / (root)*. Ändert sich die Adresse, müssen `PUBLIC_URL` in `index.html` und alle verteilten QR-Codes angepasst werden.

**Stufe C – Code ist verloren, nur dieses Pflichtenheft existiert:**
Neuaufbau nach Abschnitt 1–17. Zahlen-Generatoren exakt nach Abschnitt 5 umsetzen, danach mit `tools/fingerabdruck.js` alle 135 Fingerabdrücke aus Anhang A vergleichen. Abweichung = Fehler, solange nicht alle übereinstimmen.

## 0.3 Auftrag an Claude (zum Einfügen in einen neuen Chat)

> Lies das Pflichtenheft `docs/PFLICHTENHEFT.md` im Repository `WeitauUFRW/ufrw` (Sicherung im Projektordner `pflichtenheft/`). Stelle die Lernplattform nach Abschnitt 0.2 Stufe [A/B/C] wieder her. Beispiel-Nummern dürfen sich nicht ändern: prüfe mit `tools/fingerabdruck.js` gegen Anhang A. Arbeite auf einem eigenen Branch mit Pull Request; live (Merge auf `main`) erst nach meiner Freigabe.

# 1. Projektziel und Rahmenbedingungen

- **Institution & Zielgruppe:** Landwirtschaftliche Landeslehranstalt (LLA) Weitau, 2. Klasse, Unterrichtsgegenstand Unternehmensführung & Rechnungswesen (UFRW). Urheber: DI (FH) Martin Steiner.
- **Fachliche Grundlage:** österreichische landwirtschaftliche Buchführung nach dem einstelligen Kontenrahmen RAK-L laut UFRW-Skriptum.
- **Didaktisches Ziel:** Jede Schülerin und jeder Schüler kann sich selbstständig auf die Schularbeit vorbereiten. Theorie (Merkbox) und Übung sind kombiniert, Feedback kommt sofort.
- **Zielgruppe beachten:** viele Schüler mit schwachem sinnerfassendem Lesen → **wenig Text, kleine Schritte, sofortiges Feedback, keine doppelten Eingaben.**
- **Status:** Pilotprojekt, nur für Schüler der LLA Weitau (Urheberrechtsvermerk § 40a UrhG im Datei-Kopf, `<meta name="robots" content="noindex, nofollow">`).

# 2. Systemarchitektur und Betrieb

| Baustein | Umsetzung |
|---|---|
| Plattform | **eine einzige Datei `index.html`** (ca. 560 KB): HTML + CSS + JavaScript, keine externen Bibliotheken oder Schriften, keine Build-Werkzeuge |
| Eingebettet | QR-Code-Erzeugung `qrcode-generator 1.4.4` (MIT, Kazuhiko Arase) direkt im Code; Buchungs-Sprint und Landkarte als eigene HTML-Dokumente in den Konstanten `SPRINT_HTML` und `LANDKARTE_HTML`, angezeigt per `<iframe srcdoc>` |
| Hosting | GitHub Pages aus Repo `WeitauUFRW/ufrw`, Branch `main`, Ordner `/`; `.nojekyll` vorhanden |
| Online-Adresse | `https://weitauufrw.github.io/ufrw/` (Konstante `PUBLIC_URL`, wird für QR-Codes und Links verwendet, egal von wo die Datei geöffnet wird) |
| Ergebnisse | Google Apps Script als Web-App, an die Tabelle „UFRW 2. Klasse – Übungsprotokoll“ gebunden. Aktive Adresse (Konstante `DEFAULT_WEBAPP_URL`): `https://script.google.com/macros/s/AKfycbw2A8G4kx4b-1sV4PBUlbRRUyo6hegutG8QloNOUw3EmDA7p9-AJAg76T0oegRhOCuoPw/exec` |
| Speicher im Gerät | nur `localStorage` (Schlüssel siehe Abschnitt 15); es gibt keine Anmeldung mit Passwort |
| Endgeräte | Windows, Android, iOS/iPadOS, aktuelle Browser; auch lokal als Datei lauffähig (`file://`) |

**Neue Version veröffentlichen:** Arbeitsstand auf einem Branch `claude/…` committen → Pull Request → nach Martins Freigabe Merge auf `main` → Pages baut automatisch (ca. 1 Minute). Die Sandbox von Claude kann `*.github.io` nicht öffnen; Erfolg über den Actions-Lauf „pages build and deployment“ prüfen, Martin testet im Browser.

**Eingebettete Dokumente ändern:** Die Quellen liegen ab v5.0 als `quellen/sprint.html` und `quellen/landkarte.html` im Repo. Nach einer Änderung wird die Konstante neu erzeugt: `const LANDKARTE_HTML = ` + `JSON.stringify(dateiinhalt)` mit `</` ersetzt durch `<\/` (sonst beendet `</script>` den Hauptscript). Gleiches für `SPRINT_HTML`.

# 3. Fachliche Regeln (RAK-L) – verbindlich

## 3.1 Kontenrahmen (exakte Schreibweise, Konstante `KONTEN_ALLE`)

`0 Grund und Boden` · `0 Gebäude` · `0 Maschinen` · `0 Zuchtvieh` · `1 Vieh` · `1 Vorräte` · `2 Kassa` · `2 Bank` · `2 Forderungen` · `3 Verbindlichkeiten` · `4 Betriebserträge` · `5-7 Betriebsaufwand` · `8 Finanzerträge und Finanzaufwände` · `9 Eigenkapital` · `9 Privat` · `9 EBK` · `9 GuV` · `9 SBK`

- Es gibt **nur „3 Verbindlichkeiten“** (kein Darlehens- oder Kreditkonto; Kredite und Lieferantenschulden sind zusammengefasst).
- **11 Bestandskonten:** 9 aktive (0 ×4, 1 Vieh, 1 Vorräte, 2 ×3) + 2 passive (3 Verbindlichkeiten, 9 Eigenkapital).
- **1 Vieh** = Umlaufvieh/Mastvieh (Mastschweine, Maststiere, Mastochsen, Masthühner). **0 Zuchtvieh** = mehrjährig genutzt (Milchkühe, Zuchtkalbinnen).
- Klasse 8 heißt **„8 Finanzerträge und Finanzaufwände“** (im Sprint kurz „8 Finanz…“ in derselben Schreibweise).
- Belegkürzel: **K** Kassabeleg, **B** Bankbeleg, **ER** Eingangsrechnung, **AR** Ausgangsrechnung.

## 3.2 Buchungsregeln

- **Klasse 0:** Anlagen über 1.000 € werden laufend im Soll gebucht; AfA am 31.12.: `5-7 Betriebsaufwand` an Anlagenkonto.
- **AfA:** Jahres-AfA = Anschaffungswert ÷ Nutzungsdauer. Anschaffung bis 30.06. → volle Jahres-AfA, ab 01.07. → halbe Jahres-AfA. Auf Cent gerundet.
- **Klasse 1 ruht unterjährig** (wird nie laufend bebucht): Zukauf über 5–7, Verkauf über 4. Auch Mastvieh: Ferkel-Zukauf `5-7 an 2 Bank`, Mastschwein-Verkauf `2 Bank an 4`.
- **Mehr-/Minderwert am 31.12.** = Inventur − Buchbestand. Selbst erzeugt über **4**, zugekauft über **5–7**; Mehrwert: `1 Vorräte/1 Vieh an 4 bzw. 5-7`; Minderwert umgekehrt.
- **Saldieren:** Saldo steht auf der wertmäßig **kleineren** Seite; Summe auf beiden Seiten gleich (doppelt unterstrichen).
- **Abschluss:** Erfolgskonten (4, 5–7, 8) → 9 GuV → 9 Eigenkapital; 9 Privat → direkt 9 Eigenkapital; Bestandskonten → 9 SBK. GuV-Saldo im Soll = Gewinn.
- **Eröffnung:** 9 EBK ist das Spiegelbild der Bilanz (Aktiva ins Haben, Passiva ins Soll); aktive Konten AB im Soll, passive AB im Haben.

## 3.3 Darstellungs-Konventionen (Martin, 16.12.)

- Bilanz: links **AKTIVA**, rechts **PASSIVA**.
- Ab 9 EBK haben **alle T-Konten nur „SOLL“ / „HABEN“** im Kopf, ohne Zusätze wie (+)/(−), (Aufwand), (Aktiva …). Nicht wieder einführen.
- Buchung im T-Konto nur als **„(Nr) Betrag“** (kein Gegenkonto, Martin 13.12.: jeder Fall wird zweimal gebucht und fertig).
- Kontennamen in Ansicht und Lösung wie in 3.1.

# 4. Navigation, Adressen und Bedienung

## 4.1 Seitenaufbau

- **Kopfleiste:** Logo (eingebettetes PNG), Titel, Hinweis „🚧 PILOTPROJEKT“, Design-Auswahl, Schüler-Name, Knöpfe „📱 QR & Link“, „🖨️ Drucken“, nur am Lehrer-Gerät „📈 Ergebnisse“ und „📊 Lehrer“.
- **Startseite** (Adresse ohne `#`): Karte „Mein Lernstand“ (Rang, XP, Balken, Abzeichen M1–M8, Übungsziel-Zeile) und **Kacheln** in der Reihenfolge `MOD_ORDER = [1, 2, 9, 3, 4, 5, 6, 10, 7, 8]` mit Status (✔ %, %, 🏅 Sprint).
- **Hinweis „Neu in der Lernplattform“:** einmal pro Gerät nach einem Update (`NEWS_VERSION`, derzeit „5.1“, gemerkt in `ufrw_news`), nur für Schüler, die schon angemeldet waren; nicht für neue Schüler und nicht in der Schularbeit.
- **Modulseite:** Kopf „← Übersicht“ · Modultitel · „Weiter zu Modul X →“ (letztes: „Zur Übersicht ✔“), darunter Stufen-Knöpfe (1 Basis, 2 Standard, 3 Profi), Beispiel-Nr., „🎲 Neues Beispiel“, „🔢 Nr. laden“, Merkbox, Übung, Aktionsleiste: „✓ Alles prüfen & Punkte senden“, „🔑 Musterlösung Ein/Aus“, „↺ Eingaben zurücksetzen & neu starten“, „Weiter →“, „🐞 Problem melden“. Das Ergebnis-Banner steht über diesen Knöpfen; nach dem Prüfen springt die Seite dorthin.
- **Modulkarten und Stufen-Knöpfe** zeigen den Bestwert je Stufe, z. B. „Stufe 1 ✓ 92 % · Stufe 2 60 % · Stufe 3 –“ (✓ ab Übungsziel-Schwelle).
- **Bedienbalken unten (v5.1, `#fillBar`)**: bleibt beim Scrollen am unteren Rand: ← Übersicht · „x von y Feldern ausgefüllt“ (zählt nur ausgefüllt, nie richtig; grün bei vollem Blatt) · 🤔 Tipp (M3: Tutor-Tipp zum ersten nicht fertig gebuchten Fall; sonst 🔎 springt zum nächsten leeren Feld) · 🎲 Neues Beispiel (Rückfrage, wenn schon etwas ausgefüllt ist) · 🖨️ Drucken · ✓ Prüfen (danach 📊 Ergebnis). Handy bis 600 px nur Symbole, bis 380 px nur „x / y“ ohne Drucken; bei offener Tastatur ausgeblendet. Schularbeit: nur Stand + Prüfen. Nicht im Druck, nicht im Sprint, nicht auf der Startseite.

## 4.2 Adressen (Hash)

| Adresse | Wirkung |
|---|---|
| `#m3-s1-1001` | Modul 3, Stufe 1, Beispiel 1001 (Regex `^M([1-8])-S([1-3])-(\d{3,6})$`, Groß/Klein egal) |
| `#modul3` | Modul 3 mit aktueller Stufe/Nummer |
| `#sprint`, `#landkarte` | Modul 9 bzw. 10 |
| `#lehrer` | Gerät wird dauerhaft Lehrer-Gerät (`ufrw_teacher=1`), Adresse wird danach bereinigt |
| `#sa-m7-s2-50-x12345` | Schularbeit (Abschnitt 10) |
| leer | Startseite |

Browser-Zurück funktioniert (`pushState`/`popstate`).

**Welche Nummer beim Öffnen (v4.9):** Wird ein Modul über Kachel, „Weiter“, Abzeichen oder `#modulN` geöffnet, zieht es eine **zufällige** Nummer (`randomSeedFor`): Modul 7 fünfstellig `10000 + floor(random × 90000)`, alle anderen `1000 + floor(random × 8999)`. Gibt es für Modul + Stufe einen angefangenen, noch nicht geprüften Entwurf, wird dieser fortgesetzt. Feste Nummern über Link/QR, „Nr. laden“ und Schularbeit bleiben unverändert. „🎲 Neues Beispiel“ zieht nach derselben Regel.

## 4.3 Anmeldung, Tastatur, Design

- **Anmeldung** (Fenster beim ersten Öffnen): Klasse (`^\d[A-Z]{0,2}$`, z. B. 2A) + „Vorname + 1. Buchstabe Nachname“ (min. 2 Zeichen). Gespeichert als `2A-Simon H.` in `ufrw_student`. Ohne Anmeldung „Gast“.
- **Tastatur:** Enter in einem Fenster = OK/Schließen; Esc = Fenster schließen; Enter in der Übung = nächstes Feld (**prüft und sendet nie**).
- **Designs:** „🎮 Weitau Night“ (Standard, dunkel, nur Bildschirm), „Weitau Grün“, „Alpen Blau“, „Sonnenwiese“, „Modern Indigo“; gespeicherte Wahl am Gerät hat Vorrang. Der Druck ist immer hell.
- **Handy:** Eingabefelder 16 px (kein Zoom auf iOS), `inputmode="decimal"`, kompakter Kopf. `<noscript>`-Warnung „Bitte im Browser öffnen!“ für Datei-Vorschauen ohne JavaScript.

# 5. Zufallsgenerator und Beispiel-Nummern – exakt einzuhalten

## 5.1 Bausteine (wörtlich so umsetzen)

```js
function createRng(seed) {                 // Lehmer / Park-Miller
  let s = seed % 2147483647; if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
function randInt(rng, min, max, step = 1) {
  const count = Math.floor((max - min) / step) + 1;
  return min + Math.floor(rng() * count) * step;
}
function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
// Mischen: binäres Einfügesortieren wie Chrome/V8 bei kurzen Listen
function v8sort(a, cmp) {
  for (let start = 1; start < a.length; start++) {
    const pivot = a[start]; let left = 0, right = start;
    while (left < right) { const mid = left + ((right - left) >> 1);
      if (cmp(pivot, a[mid]) < 0) right = mid; else left = mid + 1; }
    for (let p = start; p > left; p--) a[p] = a[p - 1];
    a[left] = pivot;
  }
  return a;
}
// Aufruf überall: liste.rsort(() => rng() - 0.5)
```

**Niemals `Array.sort` mit Zufallsvergleich verwenden** (Fehler vom 16.12.: Ausdruck und Handy zeigten zu derselben Nummer unterschiedliche Aufgaben, weil jeder Browser anders sortiert).

## 5.2 Zufallsströme je Modul

| Strom | Start | Verwendet für |
|---|---|---|
| `generateScenario(seed)` | `createRng(seed)` | Betrieb, Inventar, Bilanz, Geschäftsfälle M3, Fälle-Pool M7-alt, AfA- und Mehr/Minderwert-Liste M4 |
| Mastvieh | `createRng(seed + 9091)` | Mastvieh-Posten im Inventar, Mastvieh-Fall in M4 (eigener Strom, damit alle älteren Zahlen gleich blieben) |
| Modul 1 | `seed + 111` | welches Konto entfällt (keins / 0 Zuchtvieh / 2 Forderungen) |
| Modul 2 | `seed + 222` | 6 von 9 aktiven Konten |
| Modul 5 | `seed + 555` | alle Beträge M5 |
| Modul 6 | `seed + 666`, Mastvieh `seed + 6061` | Endbestände, Auswahl Stufe 1 |
| Modul 7 (4-stellig) | `seed + 777`, Mastvieh `seed + 7071` | Gesamtbeispiel, alter Generator `renderModule7` |
| Modul 7 (ab 10000) | `seed + 7700` | neuer Generator `renderModule7V` (v4.8) |
| Modul 8 | `seed + 888` | 11 Konten-Vorlagen, Auswahl 4 bzw. 6 |
| Landkarte | `mulberry32(seed * 2654435761 % 4294967296)` | eigener Generator in `quellen/landkarte.html` |

**Reihenfolge der Zufallsaufrufe ist Teil der Spezifikation.** Jede neue Zufallszahl in einem bestehenden Strom verschiebt alle folgenden Zahlen. Neue Inhalte daher immer mit einem **eigenen, neuen Strom** (`seed + neuer Versatz`) ergänzen, so wie es beim Mastvieh gemacht wurde. Die genaue Aufruf-Reihenfolge steht im Code (`generateScenario` und `renderModule1…8` in `index.html`); bei einem Neuaufbau ohne Code gilt: so lange anpassen, bis Anhang A übereinstimmt.

## 5.3 Code-System

- Format **`M{Modul}-S{Stufe}-{Nummer}`**, z. B. `M8-S1-1001`. Gleiche Nummer = gleiche Zahlen für alle Schüler, in jedem Browser, am Bildschirm und im Druck.
- **Modul 7 hat zwei Nummernbereiche (v4.8):** 1000–9999 = bisheriger Generator (alle ausgeteilten Nummern), 10000–99999 = `renderModule7V` mit wechselnden Geschäftsfällen. Schularbeit-Links mit „x“ rechnen weiter 4-stellig. Dieser Trick (neuer Nummernbereich statt Generator ändern) ist das Muster für mehr Vielfalt in anderen Modulen.
- Die Stufe verändert nur, wie viel vorgegeben ist, nicht die Grunddaten (Ausnahme: Kontenauswahl in M6 und M8).
- Landkarte: eigene Nummern `#1234` (Stufe 2 „Mit Zahlen“); auch diese dürfen sich nie ändern (40.000 Nummern wurden beim Umbau verglichen).

# 6. Die Lernmodule

Allgemein: **Stufe 1 Basis** = Konten vorgegeben, Fokus-Dropdowns, Hilfen, genau so viele Zeilen wie nötig. **Stufe 2 Standard** = alle Konten im Dropdown, Konten selbst benennen, Leerzeilen/Ablenker, Saldo-Felder auf beiden Seiten. **Stufe 3 Profi** = Freitext statt Dropdowns, keine Merkbox, keine Hilfszeilen (Schularbeit-Training). Freitext-Konten gibt es nur in Stufe 3.

## Modul 1 – Inventur & Eröffnungsbilanz

- Betrieb aus 5 Tiroler Musterbetrieben; **18 Inventurposten** (Wiesen, Wald, Stall, Bergehalle, Traktor, Mähwerk, Holzspalter, Milchkühe, Kalbinnen, Mastvieh, Silage, Kraftfutter, Brennholz, Kassa, Bank, Milchgeldforderung, Investitionskredit, Lieferantenrechnung). Je nach Nummer entfällt 0 Zuchtvieh oder 2 Forderungen (Strom +111).
- Aufgabe: Posten zu Bestandskonten zusammenfassen, Bilanz (AKTIVA/PASSIVA) mit Beträgen, Eigenkapital = Vermögen − Fremdkapital, Bilanzsummen.
- Stufe 1: Kontennamen vorgegeben, genau so viele Zeilen wie Konten. Ab Stufe 2: Konten selbst wählen, je Seite 2 Leerzeilen mehr.
- Prüfung reihenfolgeunabhängig (Abschnitt 8.3). Druck: 1 A4-Seite.

## Modul 2 – Kontoeröffnung über 9 EBK

- Gegebene Bilanz mit 6 von 9 aktiven Konten (Strom +222, alphabetisch sortiert) + 3 Verbindlichkeiten + 9 Eigenkapital.
- 9 EBK spiegelbildlich befüllen (Konto + Betrag + Summen), dann jedes Bestandskonto im Kopf per Dropdown benennen und AB auf der richtigen Seite eintragen (Gegenseite leer).
- Ab Stufe 2: EBK-Name selbst wählen (Dropdown aus allen Konten inkl. 9 GuV/9 SBK als Ablenker, Feld `m2_ebk_name`); Titel, Auftrag und „AB:“-Beschriftungen verraten „9 EBK“ nicht. Druck: Bestandskonten 4 nebeneinander, 1 A4-Seite.

## Modul 3 – Laufende Geschäftsfälle (Buchen im T-Konto)

- **6 Geschäftsfälle**: immer 1 Anlagenkauf (Klasse 0) + 1 Zinsfall (Klasse 8) + 4 aus einem Pool von 15 (Milchgeld, Mineralfutter, Diesel, Kredittilgung, Privatentnahme, Holzverkauf auf Ziel, Lieferantenrechnung, Kundenzahlung, Ab-Hof-Verkauf, Tierarzt, Privateinlage, Mastferkel-Zukauf, Mastschwein-Verkauf …), gemischt.
- Je Fall Beleg wählen (K/B/ER/AR). Gebucht wird **direkt in T-Konten**: je Zeile Fall-Nr. (Auswahl) + Betrag.
- Stufe 1: betroffene Konten benannt, genau so viele Zeilen wie Einträge. Ab Stufe 2: alle Konten unbenannt + **1 Ablenker-Konto** (bleibt leer), Zeilenanzahl = größte Eintragszahl.
- Prüfung `bkCheck` (Abschnitt 8.4). Druck: 3 T-Konten nebeneinander, A4 hoch.

## Modul 4 – Jahresabschluss Teil 1: AfA & Mehr-/Minderwerte

- **Fälle (1)–(3) AfA**: 3 von 5 Anlagen (Traktor ND 8, Stall ND 30, Mähwerk ND 10, Bergehalle ND 25, Güllefass ND 12), immer mindestens ein Kauf im 1. und einer im 2. Halbjahr. Stufe 1 zeigt „1./2. Halbjahr“, ab Stufe 2 ein Datum (15.02., 24.04., 12.06., 18.08., 05.10., 21.11.).
- **Fälle (4)–(8) Mehr-/Minderwerte**: 5 Positionen, davon **immer genau 1 Mastvieh** auf 1 Vieh (Strom +9091), selbst erzeugt über 4, zugekauft über 5–7.
- Tabellen nur zum **Rechnen** (AfA-Betrag, Mehr-/Minderwert ohne Minus), gebucht wird in T-Konten wie M3 (Rechenfelder bleiben, Martin 13.12.: „ist gerechtfertigt“).
- Regelbox: Stufe 1 sichtbar (im Druck zweispaltig klein), ab Stufe 2 nur am Bildschirm. Druck: 1 A4-Seite, T-Konten 4 nebeneinander.

## Modul 5 – Jahresabschluss Teil 2: Erfolgskonten, 9 GuV, 9 Eigenkapital

- Erfolgskonten 4, 5–7, 8 und 9 Privat mit Einträgen saldieren (Saldo-Feld Stufe 1 nur auf der richtigen Seite, ab Stufe 2 auf beiden Seiten) + Summen.
- **9 GuV in allen Stufen** frei befüllen: je Seite 3 Zeilen „Konto + Betrag“, Kopf nur SOLL/HABEN; ab Stufe 2 Kontoname im Kopf selbst wählen. Prüfung `m5GuvCheck` (Abschnitt 8.4). Ca. 2 % der Nummern ergeben einen Verlust.
- 9 Eigenkapital: AB vorgegeben, Saldo 9 Privat und 9 GuV auf der richtigen Seite eintragen, Endbestand → 9 SBK.
- **Verständnis-Check** (Arbeitsauftrag 4, 6 Fragen) **nur in Stufe 1**; ab Stufe 2 weder angezeigt, bewertet noch gedruckt.

## Modul 6 – Jahresabschluss Teil 3: Bestandskonten & 9 SBK

- Stufe 1: 7 Konten (5 zufällige aktive + 2 passive, Eigenkapital so abgestimmt, dass Soll = Haben). Ab Stufe 2: **alle 11 Bestandskonten**, 9 SBK im Kopf selbst benennen.
- Konten saldieren (EB auf der kleineren Seite), Summen, Endbestände ins 9 SBK (aktive ins Soll, passive ins Haben), Summen.
- Druck: 1 A4-Seite, 4 Konten nebeneinander, Angabezeilen 6 mm; Arbeitsauftrag-2-Box nur am Bildschirm.

## Modul 7 – Gesamtbeispiel (01.01.–31.12.)

1. Inventur → Eröffnungsbilanz (10 Konten, ab Stufe 2 + 1 Leerzeile).
2. 9 EBK spiegelbildlich.
3. Geschäftsfälle (1)–(9) (Ladewagen auf Ziel, Milchgeld, Kraftfutter, Kredittilgung, Privatentnahme, Holzverkauf auf Ziel, Zuchtkalbinnen, Kreditzinsen, Habenzinsen) **nur Beleg**; Abschlussfälle (10) AfA Gebäude, (11) AfA Maschinen, (12) Mehr-/Minderwert selbst erzeugter Vorräte (Rechenfeld für die Differenz).
4. **Kontenblatt**: alle Bestandskonten (AB selbst eintragen) und Erfolgskonten + 9 Privat in **einem** Raster ohne Zwischenüberschriften; hier werden die Fälle (1)–(12) gebucht (Konten benannt). Druck: 14 Konten, 3 nebeneinander, 1 A4-Seite.
5. Abschluss: 9 GuV und 9 Eigenkapital, dann 9 SBK als Probe (Soll = Haben).

Die Musterlösung zeigt in Schritt 3 die Buchungssätze der Fälle (PR 8). **Fünfstellige Nummern (`renderModule7V`):** 9 Geschäftsfälle aus Pools (Anlagenkauf, Erträge, Aufwände, Tilgung, Zinsen, Privat, Kundenzahlung …) in gemischter Reihenfolge, Inventurposten mit wechselnden Bezeichnungen und Stückzahlen, Abschlussfälle AfA Maschinen (meist + AfA Gebäude) und 1–2 Mehr-/Minderwerte bei Vorräten oder Mastvieh, selbst erzeugt oder zugekauft; ca. jedes 10. Beispiel endet mit Verlust. Die Auswahl wird so gezogen, dass Schritt 4 im Druck auf eine A4-Seite passt (Zeilenmaß ≤ 17). Geprüft: 240 Beispiele mit Musterlösung = 100 %, 9 SBK geht immer auf.

## Modul 8 – Training: T-Konten saldieren

- Pool aus 11 T-Konten-Vorlagen aller Klassen (Kassa, Bank, Forderungen, Maschinen, Vorräte, Verbindlichkeiten, Aufwand mit Gutschrift Lagerhaus, Finanz, Erträge, Privat, Eigenkapital), Strom +888. Stufe 1: 4 Konten, Stufe 2/3: 6 Konten.
- Schritte: Zwischensummen (Hilfszeile in Stufe 1–2) → Saldo → Saldo auf der kleineren Seite → Summe + Zielkonto (9 SBK / 9 GuV / 9 Eigenkapital).
- **Stufe 3** (Martin 13.12. „Schüler muss es selbst können“): keine Schritte, keine Hilfszeilen, keine Kontoart; nur T-Konto mit leerer Saldo-Zeile je Seite, Summe und „Saldo an“ als Freitext.

## Merkbox (alle Module 1–8)

Aufklappbare Box „💡 Merkbox“ mit 3–4 Regeln und einem Mini-Beispiel (kleines T-Konto). Stufe 1 offen, Stufe 2 zugeklappt, **Stufe 3 und Schularbeit ohne Merkbox**, nie im Druck.

# 7. Buchungs-Sprint (Modul 9) und Landkarte (Modul 10)

## 7.1 Buchungs-Sprint (`quellen/sprint.html`)

- Speedtrainer: kurzer Fall („🥛 Milchgeld · 🏦 Bank“) → zuerst Soll-, dann Haben-Konto antippen. Richtig +1, falsch −1 (min. 0), falsche Antwort zeigt Lösung + Hinweis (vertauscht, Klasse 1 unterjährig, Mastvieh-Zukauf → 5–7, Privat, auf Ziel).
- Stufen: 1 Bestandskonten (8 Knöpfe), 2 + Erträge/Aufwände (10), 3 + Finanz, Privat, Mastvieh mit 1 Vieh/1 Vorräte als Falle (14). 58 Fälle; neuere Stufe doppelt gewichtet.
- Zeit: 60 s, 90 s oder ∞ (Übung, 20 Fälle, sendet nichts). Rekord je Stufe+Zeit (`ufrw_sprint_rec`), Abzeichen ⚡5 🔥10 🚀20 👑30.
- Bei 60/90 s meldet der Sprint per `postMessage({type:"ufrw-sprint", stufe, zeit, score, r, w, rekord, neu})` an die Plattform; diese sendet an das Script (`mode "Sprint"`, `modul 9`, `points = score`) und speichert den Bestwert in `ufrw_sprintbest`. Höhe des iframes per `{type:"ufrw-sprint-h", h}`.

## 7.2 Landkarte der doppelten Buchführung (`quellen/landkarte.html`)

- **Stufe 1 Theorie:** Schema ohne Zahlen, 11 Schritte (Bilanz → 9 EBK → Konten → GuV/Privat/EK → SBK), Modi „👀 Ansehen“ und „✋ Selbst zuordnen“; Druck **„🗺️ Schema (A3)“** als Lösung mit Pfeilen oder Arbeitsblatt ohne Pfeile (nur in Stufe 1).
- **Stufe 2 Mit Zahlen:** Zufallsbetrieb (1–4 Konten Klasse 0, Maschinen immer, 1 Vorräte oder + 1 Vieh, 2 Bank, 3, 8 Zinsen, 7–15 Fälle), Schalter Gewinn-/Verlust-Jahr, Betrag fliegt als Chip, Pfeile blau Eröffnung / schwarz gestrichelt GF-Paar / rot Abschluss. Druck **„🖨️ Mit Zahlen (A3)“** auf genau 1 A3-Seite (nur in Stufe 2).
- Kein Senden, kein Übungsziel. Eingebettet startet Stufe 1, `#1234` öffnet Stufe 2. Übernimmt das Night-Design der Plattform.

# 7a. Tutor (v5.0, regelbasiert, ohne KI)

Martin 21.12.: ein kostenloser „Tutor“ **ohne KI-Schnittstelle** (kein Datenabfluss, keine Kosten). Er erklärt, **warum** etwas falsch ist, statt nur zu korrigieren. Alle Texte sind fest im Code hinterlegt; der Schüler kann keine Rückfragen stellen.

- **Vor dem Prüfen (Modul 3):** Knopf „🤔 Tipp“ je Geschäftsfall, gestuft: 1. Denkanstoß-Frage, 2. betroffene Konten + Kontoart (ohne Seite), 3. Lösungsweg erst nach dem Prüfen. Die Zahl der genutzten Tipps wird als `tutor_tipps` mitgesendet; **Tipps kosten derzeit keine Punkte.**
- **Nach dem Prüfen:** Tutor-Kasten unter dem Ergebnis-Banner. In Modul 3 je falschem Fall eine Diagnose (Soll/Haben vertauscht, falsches Konto mit Kontrast-Regel, Fall vergessen, Betrag/Komma, Beleg) mit Knöpfen „Denkanstoß → Warum? → Lösungsweg“, dazu eine Merkregel und eine Kurz-Check-Frage zur häufigsten Fehlerart sowie „Gleiches Beispiel nochmal“. In den anderen Modulen wird die Fehlerart aus den roten 💡-Hinweisen abgeleitet und mit Merkregel angezeigt.
- **Fehlermuster:** über die letzten 30 Übungen aller Module, nur lokal im Gerät (`ufrw_tutor`). „Fehlt/vergessen“ zählt nicht als Muster. Der Tutor erscheint nicht im Druck und nicht in der Schularbeit; die Punkte bleiben unverändert.
- Offen: Tipps mit Punktabzug? Ausführlicher Fall-für-Fall-Tutor auch für Modul 4 und 7 (wird als Testversion gebaut, noch nicht live)? Lehrer-Übersicht der Fehlermuster?

# 8. Prüfen, Feedback und Punkte

## 8.1 Ablauf „Alles prüfen“

- **Rückfrage vor dem Prüfen (v4.6, `checkAllAsk`):** Sind noch Felder leer (auch fehlende Buchungen in T-Konten), kommt „✋ Noch nicht fertig? Es sind noch X Felder leer“ mit „✏️ Weiter ausfüllen“ (springt zum ersten leeren Feld) oder „Trotzdem prüfen“. Abbrechen sendet nichts. In der Schularbeit gilt weiter die eigene Abgabe-Rückfrage.
- Alle Felder mit `data-exp` (Lösung) und `data-type` (`num`, `acc`, `txt`) werden geprüft, dazu `bkCheck` und `m5GuvCheck`. Ergebnis: „x von y Feldern richtig (p %)“; ab 75 % grünes Banner, 100 % ohne Musterlösung → Konfetti.
- **Felder, die leer bleiben sollen** (Lösung 0 bzw. leer), zählen nur, wenn etwas Falsches eingetragen ist.
- **Pro Übungsversuch nur einmal prüfen und senden** (Martin 14.12.): danach sind alle Felder gesperrt, Knopf „✔ Geprüft & gesendet“; neuer Versuch nur über „↺ Eingaben zurücksetzen & neu starten“.

## 8.2 Toleranzen

- **Zahlen (`parseNum`):** erkennt `1500`, `1.500`, `1.500,00`, `1500,5`, `1500.50` (Handy-Punkt), `1 500`; Abweichung < 0,05 gilt als richtig.
- **Konten (`normAccount`, v4.4):** Nummer oder Name genügt; Einzahl/Mehrzahl; Tippfehler bis Abstand 2 (bei Wörtern ab 7 Buchstaben, sonst 1) zählen als richtig mit grünem Hinweis „Genauer Name …“. Oberbegriffe (Fremdkapital, Vermögen, Aktiva, Passiva, Kapital, Anlage…) bleiben falsch mit Hinweis; widersprechen sich Nummer und Name, ist es falsch. „Vieh“ ohne Nummer ist mehrdeutig → falsch. Kontonummer ist derzeit **nicht Pflicht**.

## 8.3 Reihenfolge egal (v4.4, `accGroupRemap`)

In Bilanz, 9 EBK, 9 SBK und Bestandskonten-Gruppen (M1, M2, M6, M7) dürfen die Konten in beliebiger Reihenfolge stehen; die Prüfung ordnet jede eingetragene Zeile dem passenden erwarteten Konto zu.

## 8.4 Buchen in T-Konten (`bkCheck`, `m5GuvCheck`)

- Je Konto werden Einträge (Seite, Fall-Nr., Betrag) **reihenfolgeunabhängig** mit der Lösung verglichen. Punkte: Kontoname (ab Stufe 2) + je erwartetem Eintrag; falsche Zusatz-Einträge erhöhen die Gesamtzahl.
- Hinweise: „Benenne zuerst das Konto“, „Dieses Konto gibt es schon einmal“, „…wird von keinem Geschäftsfall berührt“, „Soll und Haben vertauscht?“, „Dieser Fall betrifft … nicht“, „Eine Buchung fehlt noch“, bei M4-Mehr/Minderwerten „Betrag = Inventur minus Buchbestand (ohne Minus)“.
- 9 GuV in M5: Konto + Seite + Betrag frei; Hinweise „steht auf der falschen Seite“, „wird nicht über das 9 GuV abgeschlossen“, „Erfolgskonto fehlt noch“.

## 8.5 Erklärendes Feedback

Unter jedem falschen Feld **ein kurzer roter 💡-Hinweis** (`fbHint`): vertauscht, Saldo-Seite, Halbjahres-AfA, 4 vs. 5–7, Zielkonto, Klasse 1 unterjährig, Beleg, Komma … Leere Felder nur roter Rahmen. Hinweis verschwindet beim Tippen; nie im Druck.

## 8.6 Musterlösung und Sperre

„🔑 Musterlösung Ein/Aus“ fragt vor dem Prüfen nach („sonst 0 Punkte“, v4.6; auch „Zurücksetzen“ nutzt dieses Fenster) und zeigt unter jedem Feld „Lösung: …“. Wer sie **vor** dem Prüfen öffnet, bekommt **0 Wertungspunkte** und der Versuch zählt nicht für das Übungsziel. Die Sperre gilt pro Modul + Nummer dauerhaft im Gerät (`ufrw_solseen`, max. 500 Einträge), auch nach Neuladen.

## 8.7 Entwürfe

Jede Eingabe wird nach 300 ms lokal gespeichert (`ufrw_draft_<Code>`, max. 40 neueste) und beim Zurückkommen wiederhergestellt. Ein schon gesendeter Versuch bleibt gesperrt und wird **nicht erneut gesendet**. Stufen- oder Modulwechsel behält den Entwurf; nur „Zurücksetzen“ löscht ihn.

# 9. Lernstand, Übungsziel und Rang

- **Lernstand** (`ufrw_mastery`, je Modul `bestPct`, `attempts`, ab v4.7 zusätzlich je Stufe `lv[stufe] = {best, att}`; Bestwert nur ohne Musterlösung, nie aus der Schularbeit; alte Ergebnisse einmalig aus `ufrw_logs` übernommen, Flag `ufrw_lvmig`): Abzeichen 🔒 offen, ⚡ geübt, 🏅 gemeistert (Bestwert ≥ Schwelle, ohne Musterlösung).
- **Übungsziel (Mitarbeits-Bonus):** alle 8 Module mind. einmal ≥ **80 %** ohne Musterlösung **und** Sprint-Rekord ≥ **15 Punkte**. Schwellen kommen aus dem Blatt „Einstellungen“ (B1 %, B2 Sprint) per GET, Fallback 80/15; Lehrer kann sie im Lehrer-Fenster ändern.
- **Rang** aus XP = Summe der Bestwerte (max. 800): 🌱 Neuling 0, 📒 Lehrling 100, 🧮 Buchhalter 250, 📊 Bilanz-Profi 450, 👑 Abschluss-Meister 650.
- Alles nur lokal am Gerät, kein Vergleich mit anderen Schülern.

# 10. Schularbeit-Modus

- Link `#sa-m{M}-s{S}-{Minuten}-x{Schlüssel}` (jeder Schüler eigenes Beispiel) oder `…-{Nummer}` (alle gleich). Erzeugt im Lehrer-Fenster (Modul, Stufe, Minuten, Häkchen „eigenes Beispiel“), mit QR-Code.
- Eigenes Beispiel: `h = 7; für jedes Zeichen von (Schülername + Link-Schlüssel) klein: h = (h·31 + Zeichencode) mod 1000003; Nummer = 1000 + (h mod 9000)`.
- Ohne Anmeldung startet sie nicht. Timer (rot ab 5 Minuten), automatische Abgabe bei 0, **genau eine Abgabe**, Antworten überleben Neuladen (`ufrw_sa_<Link>_<Name>`). Keine Musterlösung, keine Hinweise, keine Merkbox, kein „Problem melden“, Navigation ausgeblendet. Gesendet mit `mode "Schularbeit"` → eigenes Blatt.

# 11. Lehrer-Bereich

- Nur am Gerät, das einmal `…/#lehrer` geöffnet hat. Schüler-Geräte senden immer an `DEFAULT_WEBAPP_URL`; nur ein Lehrer-Gerät darf eine andere Adresse speichern (alte Adressen `AKfycbwsP…`, `AKfycbyH5…`, `AKfycbxMn…` werden ignoriert).
- **📊 Lehrer:** Script-Adresse + „🧪 Test-Zeile senden“, Übungsziel-Schwellen, Schularbeit-Link-Generator, lokales Protokoll dieser Sitzung + CSV-Export.
- **📈 Ergebnisse:** lädt per GET `?aktion=ergebnisse&pin=…` (PIN aus Blatt Einstellungen **B4**, im Gerät gemerkt) Übersicht + Schularbeiten: Klassenwahl, Kennzahlen (Schüler, aktiv in 7 Tagen, Ziel erreicht, Ø Sprint), Balken je Modul, Ampel-Tabelle (grün ≥ Schwelle, gelb ≥ 50 %, rot), Schularbeiten (neueste 40), Link zur Google-Tabelle. Website und Repo sind öffentlich, deshalb liefert das Script Namen nur mit PIN.

# 12. Datenschnittstelle Google Apps Script

## 12.1 Senden (POST, `mode: "no-cors"`, JSON im Body)

**Übung / Schularbeit** (nach „Alles prüfen“):
`timestamp, student ("2A-Simon H."), klasse, name, module ("Modul 3"), modul (3), level ("Stufe 1"), stufe (1), code, correct, total, pct ("85%"), prozent (85), points (0 bei Musterlösung), musterloesung ("ja"/"nein"), mode ("Übung"/"Schularbeit"), dauer_min, tutor_tipps (v5.0), version ("v5.1")`

**Sprint:** wie oben mit `module "Sprint", modul 9, mode "Sprint", code "SPRINT-S2-60s", points = Punkte, rekord, zeit_s`.
**Einstellungen:** `{mode:"Einstellungen", schwelle, sprint, student:"LEHRER"}`.
**Meldung:** siehe Abschnitt 13.

## 12.2 Script `apps-script/Code.gs` (Version 4)

Blätter (werden automatisch angelegt):

| Blatt | Spalten |
|---|---|
| Rohdaten | Zeitpunkt, Klasse, Name, Modus, Modul, Stufe, Beispiel-Nr., Richtig, Felder, Prozent, Punkte, Musterlösung, Dauer (Min.), Version |
| Übersicht | Klasse, Name, M1–M8 (Bestwert ohne Musterlösung), Sprint (Punkte), Module erreicht, Übungsziel erreicht ✔ (Formeln), Zuletzt aktiv |
| Schularbeit | Zeitpunkt, Klasse, Name, Modul, Stufe, Beispiel-Nr., Richtig, Felder, Prozent, Dauer (Min.) |
| Einstellungen | B1 Schwelle %, B2 Sprint-Punkte, B4 Lehrer-PIN, B5 Flag „alte Daten übernommen“, B6 Prüf-Schlüssel (automatisch) |
| Meldungen | Nr., Zeitpunkt, Beispiel-Nr., Modul, Stufe, Problem, Geprüft, Musterlösung, Gerät, Version, Status, Einordnung, Antwort / Notiz, Eingaben, Rot markiert |

GET ohne Parameter → `{schwelle, sprint}`; `?aktion=ergebnisse&pin=` → `{ok, stand, tabelle, schwelle, sprint, uebersicht[], schularbeit[]}`; `?aktion=meldungen&schluessel=&ab=Nr` → neue Meldungen. POST `mode "MeldungStatus"` (schluessel, nr, status, einordnung, antwort). Zeilen mit Name „LEHRER-TEST“/„Gast“ werden nicht als Schüler gezählt. Beim ersten PIN-Abruf werden die Zeilen des alten Blatts „Ergebnisse“ einmalig übernommen.

**Script-Update immer so:** Tabelle → Erweiterungen → Apps Script → Code ersetzen → speichern → *Bereitstellen → Bereitstellungen verwalten → ✏️ → Version: Neue Version → Bereitstellen*. **Nie „Neue Bereitstellung“** (sonst neue Adresse). Bereitstellung: Ausführen als „Ich“, Zugriff „Jeder“.

**Neue Tabelle nötig?** Leere Google-Tabelle anlegen, Script wie oben einfügen, erstmals als Web-App bereitstellen, neue `/exec`-Adresse in `DEFAULT_WEBAPP_URL` eintragen (Commit), PIN in B4 setzen.

# 13. Problem melden und tägliche Prüfung

- Knopf **„🐞 Problem melden“** in jeder Übung M1–M8 (nicht in der Schularbeit) und im Ergebnis-Banner. Ein Satz Text (max. 300 Zeichen), optional „Meine Eingaben mitschicken“. **Ohne Name und Klasse.** Max. 5 Meldungen pro Gerät und Tag (`ufrw_reports`), Script max. 60 pro Tag.
- Payload: `mode "Meldung", name "LEHRER-TEST" (Sicherung für alte Scripts), code, modul, stufe, text, geprueft, musterloesung, eingaben (JSON Feld-ID → Wert), falsch (rot markierte Felder mit Wert und Hinweis), geraet (z. B. „Android · Chrome 131“), version`.
- **Täglicher Prüflauf** (geplante Aufgabe „Schüler-Meldungen prüfen“, 6:44 Uhr Wien): Claude liest neue Meldungen mit dem Schlüssel aus B6, rechnet das Beispiel nach (Playwright, Anfragen an script.google.com abfangen), ordnet ein: **Programmfehler · zu strenge Prüfung · Schülerfehler · unklar**, schreibt Status/Einordnung zurück und bereitet für echte Fehler einen Pull Request vor. **Live nur mit Martins Freigabe.** Ohne neue Meldungen keine Nachricht.

# 14. Druck

- Knopf „🖨️ Drucken“ druckt das aktuelle Beispiel als **Arbeitsblatt**: Kopf mit LLA-Logo, „Unternehmensführung & Rechnungswesen (2. Klasse – RAK-L)“, Beispiel-Nr., Version, Druckdatum, **QR-Code 12 mm** (führt zur Online-Adresse + `#code`), Zeile Name/Klasse/Abgabedatum.
- Ausgeblendet: Navigation, Knöpfe, Banner, Lernstand, Merkbox, Hinweise, Musterlösung (außer sichtbar geschaltet). Druck immer hell, auch bei Night-Design.
- **Leere Felder drucken leer** (kein „0,00“, Platzhalter werden vor dem Druck entfernt, leere Auswahllisten transparent). Achtung: Browser-spezifische Placeholder-Selektoren je als eigene CSS-Regel schreiben, sonst verwirft der Browser die ganze Regel (Fehler vom 13.12.).
- **Zeilenhöhe in allen T-Konten 0,6 cm** (Angabe, Schreibzeile, Buchung, Summe); lange Beschriftungen zweizeilig klein.
- **Seitenzahl:** M1, M2, M4, M6 je **1 A4-Seite**; M7 Schritt 4 (14 Konten, 3 nebeneinander) 1 Seite, M7 gesamt 4 Seiten. Messlatte: Inhalt ≤ ca. 235 mm bei 711 px Breite (Chrome bricht ab ca. 262 mm um).
- Landkarte: eigene A3-Drucke (Abschnitt 7.2).

# 15. Gespeicherte Daten im Gerät (`localStorage`)

| Schlüssel | Inhalt |
|---|---|
| `ufrw_student` | „2A-Simon H.“ |
| `ufrw_theme` | gewähltes Design |
| `ufrw_mastery` | Bestwerte/Versuche je Modul |
| `ufrw_sprintbest`, `ufrw_sprint_rec` | Sprint-Rekord gesamt bzw. je Stufe+Zeit (im Sprint-iframe) |
| `ufrw_ziel` | Schwellen aus dem Script |
| `ufrw_solseen` | Modul+Nummer, bei denen die Musterlösung offen war |
| `ufrw_draft_<Code>` | Entwürfe (max. 40) |
| `ufrw_sa_<Link>_<Name>` | Schularbeit: Start, Antworten, abgegeben |
| `ufrw_logs` | lokales Protokoll (max. 100) |
| `ufrw_reports` | Zähler Meldungen pro Tag |
| `ufrw_tutor` | Fehlermuster der letzten 30 Übungen |
| `ufrw_news` | zuletzt gezeigter Hinweis „Neu“ |
| `ufrw_lvmig` | Übernahme der Stufen-Bestwerte erledigt |
| `ufrw_teacher`, `ufrw_webapp`, `ufrw_pin` | nur Lehrer-Gerät |

# 16. Qualitätssicherung und Tests

- **Fingerabdrücke:** `tools/fingerabdruck.js` (Node + Playwright/Chromium) öffnet `index.html` lokal, fängt alle Anfragen an script.google.com ab, erzeugt für 8 Module × 3 Stufen × 5 Nummern (1001, 1038, 1689, 2484, 4711) und zusätzlich Modul 7 × 3 Stufen × 5 fünfstellige Nummern (10001, 24840, 55555, 77777, 99999) – zusammen 135 – eine SHA-256-Prüfsumme über alle Lösungswerte (`data-exp`, T-Konten-Lösung, 9-GuV-Lösung). Ergebnis muss Anhang A entsprechen. Vor jedem Live-Gang laufen lassen, wenn Generatoren betroffen sein könnten.
- **Lösbarkeit:** automatischer Test füllt alle Lösungen ein → 100 %; leeres Blatt → 0 Punkte (bisher 960 Kombinationen geprüft).
- **Druck:** Probedrucke als PDF mit Chromium (`page.pdf`, A4), Seitenzahl je Modul prüfen.
- **Handy:** Ansichten 320 px und 390 px prüfen: kein Feld darf rechts hinausragen (v4.6), Bedienbalken darf nichts verdecken.
- Tests vor jedem `checkAll`: `state.checked = false` setzen und `ufrw_draft_*` löschen, sonst greift die Einmal-Sperre.

# 17. Arbeitsregeln für Änderungen

1. **Beispiel-Nummern nie ändern** (Abschnitt 5). Neue Zufallsinhalte nur mit neuem Strom.
2. **Keine doppelten Eingaben:** was im T-Konto gebucht wird, nicht nochmal extra abfragen. Rechenfelder (AfA, Mehr-/Minderwert) bleiben.
3. **Live nur mit Martins Freigabe:** Branch → Pull Request → Freigabe → Merge auf `main`. Größere neue Ideen zuerst als eigenständige Testversion (Artifact, sendet nichts) zeigen. Kleine Änderungen darf Martin direkt live freigeben (so bei v4.9), immer nach bestandener Fingerabdruck-Prüfung.
4. **Versionsnummer** bei jeder Veröffentlichung anheben (Payload `version`, Druckkopf, Hinweis-Pille) und Fingerabdrücke prüfen.
5. **Wenig Text** für die Schüler, Hinweise kurz, Sprache Deutsch (Österreich), Beträge `de-AT` mit zwei Nachkommastellen.
6. Dieses Pflichtenheft bei jeder größeren Änderung mitführen (Abschnitt + Datum).

# 18. Offene Punkte und bekannte Schwächen (Stand 01.01.2027)

- **Versionsanzeige uneinheitlich:** gesendet wird `v5.1`, die Hinweis-Pille im Kopf zeigt `v4.7`, der Druckkopf `v4.3`, Meldungen senden `v4.5`, Sprint und Einstellungen `v4.3`. Beim nächsten Update an einer Stelle (Konstante) zusammenführen.
- **Lösungen stehen im Quelltext** (`data-exp`), technisch versierte Schüler könnten sie lesen.
- Kontonummer als Pflicht? (derzeit nein) · Safari-Druck ungetestet · Druckknöpfe der Landkarte nur für Lehrer? · Vorschlag „Version einfrieren“ (Unterordner `/ufrw/v5.1/` als feste Kopie) noch nicht umgesetzt · Theorie-/Quiz-Pilot Modul 5 offen · Tutor-Fragen (Abschnitt 7a) offen · täglicher Meldungs-Prüflauf pausiert, bis Script v4 bereitgestellt und der Schlüssel aus B6 übergeben ist · toter Code `generateScenario.casesMod6`.

# Anhang A – Fingerabdrücke (Stand v5.1, Commit 6569795)

Prüfsumme (erste 12 Zeichen SHA-256) und in Klammern Anzahl der Eingabefelder. Stufe 2 und 3 haben in M1 und M7 dieselben Lösungswerte, darum gleiche Prüfsumme. Seit v4.5 haben sich nur die 15 M7-Werte geändert (Minderwert-Fix, PR 8); v4.6 bis v5.1 ließen alle Zahlen unverändert.

| Code-Gruppe | 1001 | 1038 | 1689 | 2484 | 4711 |
|---|---|---|---|---|---|
| M1-S1 | `d1682032c09a` (13) | `4fc6455d443f` (13) | `437c98e3d036` (13) | `6e6ead32dcbe` (13) | `179684590a40` (13) |
| M1-S2 | `736c70147695` (46) | `dd98fb57732c` (46) | `e2b561326faa` (46) | `eff57d3a8527` (46) | `f35265b2d2a7` (46) |
| M1-S3 | `736c70147695` (46) | `dd98fb57732c` (46) | `e2b561326faa` (46) | `eff57d3a8527` (46) | `f35265b2d2a7` (46) |
| M2-S1 | `4cba5ca32c3d` (42) | `893b91f6d74f` (42) | `7637d9a5b2d2` (42) | `7d1443a40ab2` (42) | `932fd26e0132` (42) |
| M2-S2 | `8f696c880fa4` (51) | `bb5a0c888c97` (51) | `e4fccc30812b` (51) | `bec82670380d` (51) | `8f3e67112249` (51) |
| M2-S3 | `8f696c880fa4` (51) | `bb5a0c888c97` (51) | `e4fccc30812b` (51) | `bec82670380d` (51) | `8f3e67112249` (51) |
| M3-S1 | `5ac7102fbf93` (6) | `a4bdb00bee7a` (6) | `6517d8c94235` (6) | `d10b3b42f86b` (6) | `e57cf36ce86c` (6) |
| M3-S2 | `5ac7102fbf93` (6) | `a4bdb00bee7a` (6) | `6517d8c94235` (6) | `d10b3b42f86b` (6) | `e57cf36ce86c` (6) |
| M3-S3 | `5ac7102fbf93` (6) | `a4bdb00bee7a` (6) | `6517d8c94235` (6) | `d10b3b42f86b` (6) | `e57cf36ce86c` (6) |
| M4-S1 | `4a41788d736b` (8) | `901facb4a5d4` (8) | `e98bc29bf549` (8) | `000b7d49198c` (8) | `c162e02f82cd` (8) |
| M4-S2 | `4a41788d736b` (8) | `901facb4a5d4` (8) | `e98bc29bf549` (8) | `000b7d49198c` (8) | `c162e02f82cd` (8) |
| M4-S3 | `4a41788d736b` (8) | `901facb4a5d4` (8) | `e98bc29bf549` (8) | `000b7d49198c` (8) | `c162e02f82cd` (8) |
| M5-S1 | `0edb521e098b` (40) | `f9f9b7176c28` (40) | `a75347d4088e` (40) | `b1f99e7c0b49` (40) | `cb965ac572ea` (40) |
| M5-S2 | `49109b606205` (34) | `e6ca1572e228` (34) | `b6ea71bb9c85` (34) | `0a78842644fe` (34) | `447992369b3c` (34) |
| M5-S3 | `49109b606205` (34) | `e6ca1572e228` (34) | `b6ea71bb9c85` (34) | `0a78842644fe` (34) | `447992369b3c` (34) |
| M6-S1 | `823b22d3b4c9` (37) | `d20d4594a918` (37) | `0de0a7f0adeb` (37) | `ddbf8f2d2966` (37) | `2c38afb3cf2e` (37) |
| M6-S2 | `cd320bdb7295` (83) | `74573ec1481c` (83) | `56753d4736a8` (83) | `723d7caef32f` (83) | `d6c5429b3a30` (83) |
| M6-S3 | `cd320bdb7295` (83) | `74573ec1481c` (83) | `56753d4736a8` (83) | `723d7caef32f` (83) | `d6c5429b3a30` (83) |
| M7-S1 | `e57f5496ac94` (135) | `edfc816dd40e` (135) | `a3cbe8742a68` (135) | `e52ef4b70d38` (135) | `f5e8c8bf56ff` (135) |
| M7-S2 | `af31aecf1d0a` (208) | `e64c683df9ba` (208) | `29e5d92a8fae` (208) | `9e08e0c5fdbd` (208) | `e98879e1f239` (208) |
| M7-S3 | `af31aecf1d0a` (208) | `e64c683df9ba` (208) | `29e5d92a8fae` (208) | `9e08e0c5fdbd` (208) | `e98879e1f239` (208) |
| M8-S1 | `52d18241d35c` (28) | `5c76efe2828a` (28) | `5babfd47f880` (28) | `545c7b27b83b` (28) | `78f881a87fe4` (28) |
| M8-S2 | `8c5bb1e5e7ec` (42) | `7d6577356138` (42) | `6b0f7394e422` (42) | `4240185c61f1` (42) | `d790690c5567` (42) |
| M8-S3 | `d8a922a3e18c` (30) | `59a41cc5db58` (30) | `5d88cada250d` (30) | `a0c5b9f89326` (30) | `becbcd09da40` (30) |

Modul 7, fünfstellige Nummern (Generator `renderModule7V`, ab v4.8):

| Code-Gruppe | 10001 | 24840 | 55555 | 77777 | 99999 |
|---|---|---|---|---|---|
| M7-S1 | `38ec06a4d493` (135) | `844aff926984` (135) | `223bfc977fc5` (136) | `d888862e6010` (136) | `ee69260b0ba8` (136) |
| M7-S2 | `a990c3e02346` (208) | `75173636e54b` (208) | `1ad106f07fe9` (209) | `7a169ba74315` (209) | `160c2adfaa63` (209) |
| M7-S3 | `a990c3e02346` (208) | `75173636e54b` (208) | `1ad106f07fe9` (209) | `7a169ba74315` (209) | `160c2adfaa63` (209) |

# Anhang B – Ankerwerte zum Nachrechnen von Hand

- **M1-S1-1001:** Betrieb „Bio-Milchviehbetrieb Sonnleitner (St. Johann)“; Posten 1 Nutzflächen 140.000,00, 2 Eigenwald 45.000,00, 5 Traktor 60.000,00; Bilanzsumme 612.400,00; 3 Verbindlichkeiten 185.500,00, 9 Eigenkapital 426.900,00.
- **M3-S1-1001:** (1) Scheibenmähwerk auf Ziel 16.500 (0 Maschinen / 3 Verbindlichkeiten), (2) Futterrechnung Vorjahr 5.500 (3 / 2 Bank), (3) Mineralfutter bar 250 (5-7 / 2 Kassa), (4) Kredittilgung 5.500 (3 / 2 Bank), (5) Mastferkel 2.100 (5-7 / 2 Bank), (6) Habenzinsen 290 (2 Bank / 8).
- **M4-S1-1001:** AfA (1) Stall 2. Hj. 300.000/30 → 5.000, (2) Bergehalle 1. Hj. 60.000/25 → 2.400, (3) Traktor 2. Hj. 60.000/8 → 3.750; Mehr-/Minderwerte 700, 400, 300 (1 Vieh), 600, 200.
- **M7-S3-2484:** 9 EBK Summe 473.400; Summen 0 Grund und Boden 130.000, 0 Gebäude 185.000, 0 Maschinen 79.000, 2 Bank 54.250, 3 Verbindlichkeiten 188.500, 4 Betriebserträge 32.500.
- **M8-S1-1001:** 8 Finanz: Soll 850, Haben 400 → Saldo 450 im Haben, Ziel 9 GuV; 3 Verbindlichkeiten: Soll 5.500, Haben 20.000 → Saldo 14.500, Ziel 9 SBK.

# Anhang C – Dateien im Repository (ab v5.0)

| Pfad | Inhalt |
|---|---|
| `index.html` | die Plattform (live) |
| `.nojekyll`, `README.md` | Pages-Einstellung, Kurzinfo |
| `docs/PFLICHTENHEFT.md` | dieses Dokument |
| `docs/fingerabdruecke.json` | Anhang A maschinenlesbar |
| `apps-script/Code.gs`, `apps-script/Anleitung.md` | Ergebnis-Script Version 4 + Einrichtung |
| `quellen/sprint.html`, `quellen/landkarte.html` | Quellen der eingebetteten Module |
| `tools/fingerabdruck.js` | Prüfskript |
