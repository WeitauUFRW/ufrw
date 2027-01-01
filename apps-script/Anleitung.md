# Ergebnis-Script (Google Apps Script) – Einrichten und Aktualisieren

`Code.gs` in diesem Ordner ist **Version 4** (Ergebnisse, Übersicht, Schularbeit, Einstellungen, Meldungen).
Details zu Blättern und Schnittstelle: `docs/PFLICHTENHEFT.md`, Abschnitt 12.

## Aktualisieren (Adresse bleibt gleich)
1. Tabelle **„UFRW 2. Klasse – Übungsprotokoll“** öffnen → **Erweiterungen → Apps Script**.
2. Alten Code löschen, `Code.gs` einfügen, speichern (💾).
3. **Bereitstellen → Bereitstellungen verwalten → ✏️ → Version: Neue Version → Bereitstellen.**
   NICHT „Neue Bereitstellung“ – sonst entsteht eine neue Adresse.

## Ganz neu einrichten (nur wenn die Tabelle verloren ist)
1. Neue Google-Tabelle anlegen, Namen vergeben (z. B. „UFRW 2. Klasse – Übungsprotokoll“).
2. **Erweiterungen → Apps Script**, `Code.gs` einfügen, speichern.
3. **Bereitstellen → Neue Bereitstellung → Typ: Web-App**, Ausführen als: **Ich**, Zugriff: **Jeder** → Bereitstellen, Zugriff erlauben.
4. Die angezeigte Adresse (`https://script.google.com/macros/s/…/exec`) in `index.html` als `DEFAULT_WEBAPP_URL` eintragen (Claude macht das per Pull Request).
5. Plattform einmal öffnen → die Blätter werden angelegt. Im Blatt **Einstellungen** in **B4** eine Lehrer-PIN eintragen.
6. Für den täglichen Prüflauf der Meldungen den Schlüssel aus **B6** an Claude schicken.
