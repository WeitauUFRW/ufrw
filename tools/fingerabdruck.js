// Fingerabdruck der Lernplattform (siehe docs/PFLICHTENHEFT.md, Abschnitt 16 und Anhang A)
// Je Beispiel-Code eine Prüfsumme über alle Lösungswerte. Gleiche Prüfsumme = gleiche Zahlen.
//
// Aufruf (Node + Playwright mit Chromium):
//   node tools/fingerabdruck.js index.html                 → gibt alle Fingerabdrücke als JSON aus
//   node tools/fingerabdruck.js index.html --vergleich     → vergleicht mit docs/fingerabdruecke.json
const { chromium } = require('playwright');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const datei = path.resolve(process.argv[2] || 'index.html');
const vergleich = process.argv.includes('--vergleich');
const SEEDS = [1001, 1038, 1689, 2484, 4711];
const SEEDS_M7V = [10001, 24840, 55555, 77777, 99999]; // ab v4.8: 5-stellige Nummern in Modul 7 (eigener Generator)
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.route(/script\.google/, r => r.fulfill({ status: 200, body: '{}' })); // nie echte Daten senden
  await page.goto('file://' + datei + '#m1-s1-1001');
  const out = {};
  const liste = [];
  for (const m of [1, 2, 3, 4, 5, 6, 7, 8]) for (const s of [1, 2, 3]) for (const seed of SEEDS) liste.push([m, s, seed]);
  for (const s of [1, 2, 3]) for (const seed of SEEDS_M7V) liste.push([7, s, seed]);
  for (const [m, s, seed] of liste) {
    const d = await page.evaluate(([m, s, seed]) => {
      state.module = m; state.level = s; state.seed = seed; renderWorkspace();
      const exp = [...document.querySelectorAll('#workspace [data-exp]')].map(e => (e.id || '') + '=' + e.dataset.exp);
      const bk = (typeof BK !== 'undefined' && BK && BK.module === m) ? JSON.stringify(BK.exp) : '';
      const g5 = (m === 5 && typeof M5G !== 'undefined' && M5G) ? JSON.stringify(M5G) : '';
      const sc = generateScenario(seed);
      return { felder: exp.length, roh: exp.join('|') + '#' + bk + '#' + g5, betrieb: sc.betrieb, bilanzsumme: sc.bilanz.summe };
    }, [m, s, seed]);
    out[`M${m}-S${s}-${seed}`] = { felder: d.felder, hash: crypto.createHash('sha256').update(d.roh).digest('hex').slice(0, 12), betrieb: d.betrieb, bilanzsumme: d.bilanzsumme };
  }
  await browser.close();
  if (!vergleich) { console.log(JSON.stringify(out, null, 1)); return; }
  const soll = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'docs', 'fingerabdruecke.json'), 'utf8'));
  const abw = Object.keys(soll).filter(k => !out[k] || out[k].hash !== soll[k].hash);
  if (abw.length) { console.log(`❌ ${abw.length} von ${Object.keys(soll).length} Beispielen weichen ab:\n` + abw.join('\n')); process.exit(1); }
  console.log(`✅ Alle ${Object.keys(soll).length} Fingerabdrücke stimmen.`);
})();
