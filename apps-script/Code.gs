/**
 * UFRW Lernplattform – Ergebnisse empfangen (Google Apps Script)  ·  Version 4 (Problem melden)
 * Legt in der Tabelle 5 Blätter an und füllt sie automatisch:
 *   Rohdaten      – jede Abgabe (jeder Klick auf „Alles prüfen“, jeder Sprint)
 *   Übersicht     – eine Zeile pro Schüler: Bestwert je Modul, Sprint-Rekord, Übungsziel ✔
 *   Schularbeit   – jede Schularbeit-Abgabe
 *   Einstellungen – Schwellen für das Übungsziel + Lehrer-PIN (B4) + Prüf-Schlüssel für Claude (B6)
 *   Meldungen     – „🐞 Problem melden“ der Schüler: OHNE Namen, nur Beispiel-Nr., Text und Eingaben
 * Es zählen nur Übungen OHNE Musterlösung.
 */
const ROH = ["Zeitpunkt", "Klasse", "Name", "Modus", "Modul", "Stufe", "Beispiel-Nr.", "Richtig", "Felder", "Prozent", "Punkte", "Musterlösung", "Dauer (Min.)", "Version"];
const UEB = ["Klasse", "Name", "M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "Sprint (Punkte)", "Module erreicht", "Übungsziel erreicht ✔", "Zuletzt aktiv"];
const SA  = ["Zeitpunkt", "Klasse", "Name", "Modul", "Stufe", "Beispiel-Nr.", "Richtig", "Felder", "Prozent", "Dauer (Min.)"];
const MEL = ["Nr.", "Zeitpunkt", "Beispiel-Nr.", "Modul", "Stufe", "Problem", "Geprüft", "Musterlösung", "Gerät", "Version", "Status", "Einordnung", "Antwort / Notiz", "Eingaben", "Rot markiert"];
const STANDARD = { schwelle: 80, sprint: 15 };
const MELDUNGEN_PRO_TAG = 60;   // Schutz gegen Massen-Meldungen

function blatt_(ss, name, kopf) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) { sh.appendRow(kopf); sh.setFrozenRows(1); sh.getRange(1, 1, 1, kopf.length).setFontWeight("bold"); }
  return sh;
}

function einstellungen_(ss) {
  let sh = ss.getSheetByName("Einstellungen");
  if (!sh) {
    sh = ss.insertSheet("Einstellungen");
    sh.getRange(1, 1, 3, 2).setValues([
      ["Schwelle je Modul (%)", STANDARD.schwelle],
      ["Buchungs-Sprint: mindestens Punkte", STANDARD.sprint],
      ["Übungsziel = alle 8 Module mind. einmal ≥ Schwelle (ohne Musterlösung) UND Sprint-Rekord ≥ Punkte", ""]
    ]);
    sh.getRange("A1:A2").setFontWeight("bold");
    sh.setColumnWidth(1, 300);
  }
  if (String(sh.getRange("A4").getValue() || "") === "") {
    sh.getRange("A4:B4").setValues([["Lehrer-PIN (für 📊 Ergebnisse in der Plattform)", ""]]);
    sh.getRange("A4").setFontWeight("bold");
  }
  if (String(sh.getRange("B6").getValue() || "") === "") {
    sh.getRange("A6:B6").setValues([["Prüf-Schlüssel für Claude (liest nur das Blatt „Meldungen“)", Utilities.getUuid().replace(/-/g, "")]]);
    sh.getRange("A6").setFontWeight("bold");
  }
  return {
    schwelle: Number(sh.getRange("B1").getValue()) || STANDARD.schwelle,
    sprint: Number(sh.getRange("B2").getValue()) || STANDARD.sprint,
    pin: String(sh.getRange("B4").getValue() || "").trim(),
    schluessel: String(sh.getRange("B6").getValue() || "").trim(),
    blatt: sh
  };
}

// Alte Übersicht (Version 1, ohne Sprint-Spalte) einmalig umbauen
function uebersicht_(ss) {
  const ue = blatt_(ss, "Übersicht", UEB);
  const kopf = ue.getRange(1, 1, 1, ue.getLastColumn()).getValues()[0];
  if (kopf.indexOf("Sprint (Punkte)") < 0) {
    ue.insertColumnAfter(10);                 // nach M8
    ue.insertColumnAfter(12);                 // nach „Gemeistert“
  }
  ue.getRange(1, 1, 1, UEB.length).setValues([UEB]).setFontWeight("bold");
  return ue;
}

// Formeln für „Module erreicht“ und „Übungsziel“: rechnen sofort neu, wenn die Einstellungen geändert werden
function formeln_(ue) {
  const n = ue.getLastRow() - 1;
  if (n < 1) return;
  const f = [];
  for (let i = 0; i < n; i++) f.push([
    '=COUNTIF(R[0]C3:R[0]C10,">="&Einstellungen!R1C2/100)',
    '=IF(AND(R[0]C[-1]=8,N(R[0]C[-2])>=Einstellungen!R2C2),"✔","")'
  ]);
  ue.getRange(2, 12, n, 2).setFormulasR1C1(f);
  ue.getRange(2, 3, n, 8).setNumberFormat("0 %");
}

function zeile_(ue, klasse, name, jetzt) {
  const werte = ue.getLastRow() > 1 ? ue.getRange(2, 1, ue.getLastRow() - 1, 2).getValues() : [];
  let z = werte.findIndex(r => String(r[0]) === klasse && String(r[1]).toLowerCase() === name.toLowerCase()) + 2;
  if (z < 2) { ue.appendRow([klasse, name, "", "", "", "", "", "", "", "", "", "", "", jetzt]); z = ue.getLastRow(); }
  return z;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const jetzt = new Date();

    // Lehrer-Bereich: Schwellen speichern
    if (d.mode === "Einstellungen") {
      const es = einstellungen_(ss);
      if (Number(d.schwelle) > 0) es.blatt.getRange("B1").setValue(Number(d.schwelle));
      if (Number(d.sprint) >= 0) es.blatt.getRange("B2").setValue(Number(d.sprint));
      return ContentService.createTextOutput("ok");
    }

    // Schüler meldet ein Problem (ohne Namen)
    if (d.mode === "Meldung") { meldung_(ss, d, jetzt); return ContentService.createTextOutput("ok"); }
    // Claude trägt Status/Einordnung einer Meldung ein (nur mit Prüf-Schlüssel)
    if (d.mode === "MeldungStatus") {
      const es = einstellungen_(ss);
      if (!es.schluessel || String(d.schluessel || "") !== es.schluessel) return ContentService.createTextOutput("nein");
      const sh = blatt_(ss, "Meldungen", MEL);
      const z = Number(d.nr) + 1;
      if (z >= 2 && z <= sh.getLastRow()) sh.getRange(z, 11, 1, 3).setValues([[text_(d.status, 40), text_(d.einordnung, 60), text_(d.antwort, 500)]]);
      return ContentService.createTextOutput("ok");
    }

    const klasse = String(d.klasse || "").toUpperCase();
    const name = String(d.name || d.student || "Gast");
    const prozent = Number(d.prozent != null ? d.prozent : String(d.pct || "0").replace("%", "")) || 0;
    const modul = Number(d.modul || String(d.module || "").replace(/\D/g, "")) || 0;
    einstellungen_(ss);

    blatt_(ss, "Rohdaten", ROH).appendRow([jetzt, klasse, name, d.mode || "Übung", modul, d.stufe || d.level || "", d.code || "",
      d.correct || 0, d.total || 0, prozent / 100, d.points || 0, d.musterloesung || "", d.dauer_min || "", d.version || ""]);
    blatt_(ss, "Rohdaten", ROH).getRange("J:J").setNumberFormat("0 %");

    if (name === "LEHRER-TEST") return ContentService.createTextOutput("ok");

    if (d.mode === "Schularbeit") {
      const sa = blatt_(ss, "Schularbeit", SA);
      sa.appendRow([jetzt, klasse, name, modul, d.stufe || "", d.code || "", d.correct || 0, d.total || 0, prozent / 100, d.dauer_min || ""]);
      sa.getRange("I:I").setNumberFormat("0 %");
    } else if (d.mode === "Sprint") {
      const ue = uebersicht_(ss);
      const z = zeile_(ue, klasse, name, jetzt);
      const zelle = ue.getRange(z, 11);
      if ((Number(d.points) || 0) > (Number(zelle.getValue()) || 0)) zelle.setValue(Number(d.points) || 0);
      ue.getRange(z, 14).setValue(jetzt);
      sortieren_(ue);
    } else if (d.musterloesung !== "ja" && modul >= 1 && modul <= 8) {
      const ue = uebersicht_(ss);
      const z = zeile_(ue, klasse, name, jetzt);
      const zelle = ue.getRange(z, 2 + modul);
      if (prozent / 100 > (Number(zelle.getValue()) || 0)) zelle.setValue(prozent / 100);
      ue.getRange(z, 14).setValue(jetzt);
      sortieren_(ue);
    }
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}

// Einmalig: Ergebnisse aus dem alten Blatt „Ergebnisse“ (Script der Version 4.2) in die Übersicht übernehmen.
// Alte Zeilen: Zeitstempel | Schüler („2A-Martin S“) | Modul („Modul 3“ / „Sprint“) | Stufe | Code | Richtig | Gesamt | Prozent | Punkte
// Punkte 0 bei richtigen Feldern = Musterlösung war offen → zählt nicht.
function alteDaten_(ss) {
  const es = einstellungen_(ss);
  if (String(es.blatt.getRange("B5").getValue() || "") === "ja") return;
  es.blatt.getRange("A5:B5").setValues([["Alte Daten aus Blatt „Ergebnisse“ übernommen", "ja"]]);
  const alt = ss.getSheetByName("Ergebnisse");
  if (!alt || alt.getLastRow() < 2) return;
  const v = alt.getRange(2, 1, alt.getLastRow() - 1, 9).getValues();
  const ue = uebersicht_(ss);
  v.forEach(r => {
    const sch = String(r[1] || "").trim();
    const i = sch.indexOf("-");
    if (i < 1 || /^gast$|lehrer/i.test(sch)) return;
    const klasse = sch.slice(0, i).trim().toUpperCase(), name = sch.slice(i + 1).trim();
    const richtig = Number(r[5]) || 0, punkte = Number(r[8]) || 0;
    let pz = r[7]; pz = typeof pz === "number" ? (pz > 1 ? pz / 100 : pz) : (parseFloat(String(pz).replace(",", ".")) || 0) / 100;
    const zeit = r[0] instanceof Date ? r[0] : new Date();
    const z = zeile_(ue, klasse, name, zeit);
    if (/sprint/i.test(String(r[2]))) {
      const c = ue.getRange(z, 11); if (punkte > (Number(c.getValue()) || 0)) c.setValue(punkte);
    } else {
      const m = Number(String(r[2]).replace(/\D/g, "")) || 0;
      if (m < 1 || m > 8 || (punkte === 0 && richtig > 0)) return;
      const c = ue.getRange(z, 2 + m); if (pz > (Number(c.getValue()) || 0)) c.setValue(pz);
    }
    const last = ue.getRange(z, 14); if (!(last.getValue() instanceof Date) || last.getValue() < zeit) last.setValue(zeit);
  });
  sortieren_(ue);
}

// Text sicher ins Blatt schreiben (keine Formeln, Länge begrenzt)
function text_(v, max) {
  let t = String(v == null ? "" : v).slice(0, max || 300);
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}

function meldung_(ss, d, jetzt) {
  const sh = blatt_(ss, "Meldungen", MEL);
  const n = sh.getLastRow() - 1;
  if (n > 0) {
    const zeiten = sh.getRange(Math.max(2, sh.getLastRow() - MELDUNGEN_PRO_TAG + 1), 2, Math.min(n, MELDUNGEN_PRO_TAG), 1).getValues();
    const heute = zeiten.filter(r => r[0] instanceof Date && jetzt - r[0] < 86400000).length;
    if (heute >= MELDUNGEN_PRO_TAG) return;
  }
  sh.appendRow([n + 1, jetzt, text_(d.code, 30), Number(d.modul) || "", Number(d.stufe) || "", text_(d.text, 300),
    text_(d.geprueft, 4), text_(d.musterloesung, 4), text_(d.geraet, 60), text_(d.version, 10), "neu", "", "",
    text_(d.eingaben, 20000), text_(d.falsch, 8000)]);
}

function sortieren_(ue) {
  if (ue.getLastRow() > 2) ue.getRange(2, 1, ue.getLastRow() - 1, UEB.length).sort([{ column: 1, ascending: true }, { column: 2, ascending: true }]);
  formeln_(ue);
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function zeilen_(sh) {
  if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getValues();
  const kopf = v[0];
  return v.slice(1).map(r => { const o = {}; kopf.forEach((k, i) => { o[k] = r[i] instanceof Date ? r[i].toISOString() : r[i]; }); return o; });
}

// GET ohne Parameter: Schwellen für den Fortschrittsbalken der Schüler (enthält keine Schülerdaten)
// GET ?aktion=ergebnisse&pin=…: Übersicht + Schularbeiten für die Lehrer-Ansicht, nur mit richtiger PIN
function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const es = einstellungen_(ss);
  const p = (e && e.parameter) || {};
  // GET ?aktion=meldungen&schluessel=…&ab=Nr: Meldungen ab einer Nummer (für die tägliche Prüfung durch Claude)
  if (p.aktion === "meldungen") {
    if (!es.schluessel || String(p.schluessel || "") !== es.schluessel) { Utilities.sleep(1500); return json_({ ok: false, fehler: "Schlüssel falsch." }); }
    const ab = Number(p.ab) || 0;
    return json_({ ok: true, stand: new Date().toISOString(), meldungen: zeilen_(ss.getSheetByName("Meldungen")).filter(r => Number(r["Nr."]) > ab) });
  }
  if (p.aktion !== "ergebnisse") return json_({ ok: true, schwelle: es.schwelle, sprint: es.sprint });
  if (!es.pin) return json_({ ok: false, fehler: "Keine PIN festgelegt: Trag im Blatt „Einstellungen“ in Zelle B4 eine PIN ein." });
  if (String(p.pin || "").trim() !== es.pin) { Utilities.sleep(1500); return json_({ ok: false, fehler: "PIN falsch." }); }
  alteDaten_(ss);
  return json_({
    ok: true, schwelle: es.schwelle, sprint: es.sprint, tabelle: ss.getUrl(), stand: new Date().toISOString(),
    uebersicht: zeilen_(ss.getSheetByName("Übersicht")),
    schularbeit: zeilen_(ss.getSheetByName("Schularbeit"))
  });
}
