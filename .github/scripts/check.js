// Prüft vor dem Mergen, ob die Seite noch lädt: JavaScript-Syntax, gültiges JSON, Texte in de/en/es vollständig.
// Läuft automatisch bei jedem Pull Request und jeder Änderung an main (siehe .github/workflows/check.yml).
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..', '..');
let fail = 0;
const bad = (f, m) => { fail++; console.error(`✗ ${f}: ${m}`); };
const ok = (f) => console.log(`✓ ${f}`);

// 1) JavaScript: index.html (Inline-Skripte) und die .js-Dateien
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const code = html + '\n' + (fs.existsSync(path.join(root, 'app.js')) ? fs.readFileSync(path.join(root, 'app.js'), 'utf8') : '');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach((src, i) => { try { new vm.Script(src, { filename: `index.html#script${i + 1}` }); ok(`index.html Skript ${i + 1}`); } catch (e) { bad('index.html', e.message); } });
for (const f of fs.readdirSync(root).filter(f => f.endsWith('.js'))) {
  try { new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f }); ok(f); } catch (e) { bad(f, e.message); }
}
// 2) JSON
const json = {};
for (const f of fs.readdirSync(root).filter(f => f.endsWith('.json'))) {
  try { json[f] = JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')); } catch (e) { bad(f, 'kein gültiges JSON – ' + e.message); }
}
if (!fail) ok('alle JSON-Dateien');
// 3) Bedienungstexte: jeder Schlüssel aus ui.de.json auch in en, es, zh und ru
const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? keys(v, p + k + '.') : [p + k]);
if (json['ui.de.json']) {
  const de = new Set(keys(json['ui.de.json']));
  for (const l of ['en', 'es', 'zh', 'ru']) {
    const f = `ui.${l}.json`; if (!json[f]) continue;
    const have = new Set(keys(json[f])), miss = [...de].filter(k => !have.has(k));
    if (miss.length) bad(f, `${miss.length} Texte fehlen: ${miss.slice(0, 15).join(', ')}${miss.length > 15 ? ' …' : ''}`); else ok(`${f} vollständig`);
  }
}
// 4) Jede Reihe in FRANCHISES hat ihre Dateien
for (const m of code.matchAll(/\{id:'([a-z]+)',live:/g)) {
  const id = m[1];
  for (const f of [`${id}.json`, `${id}.de.json`]) if (!json[f]) bad(f, `fehlt (Reihe ${id})`);
}
// 5) Versionsangabe vorhanden und lesbar
{ const m = code.match(/const VERSION='(\d+\.\d+)',PATCH=(\d+),VERSION_PRE=(true|false);/);
  if (!m) bad('index.html', "Zeile const VERSION='x.y',PATCH=n,VERSION_PRE=… fehlt oder hat ein anderes Format");
  else ok(`Version ${m[1]}${+m[2] ? '.' + m[2] : ''}${m[3] === 'true' ? ' (Vorschau)' : ''}`); }
// 5) firebase-config.js setzt eine Konfiguration
try { const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, 'firebase-config.js'), 'utf8'), ctx); if (!ctx.window.FIREBASE_CONFIG || !ctx.window.FIREBASE_CONFIG.projectId) bad('firebase-config.js', 'FIREBASE_CONFIG ohne projectId'); else ok('firebase-config.js (' + ctx.window.FIREBASE_CONFIG.projectId + ')'); } catch (e) { bad('firebase-config.js', e.message); }

if (fail) { console.error(`\n${fail} Problem(e) gefunden – bitte vor dem Mergen beheben.`); process.exit(1); }
console.log('\nAlles in Ordnung.');
