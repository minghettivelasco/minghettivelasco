/**
 * Minghetti & Velasco – Formular-Empfang
 *
 * In Google Tabellen unter Erweiterungen → Apps Script einfügen (ersetzt den Inhalt von Code.gs)
 * und als Web-App bereitstellen. Anleitung: _setup/ANLEITUNG-Formulare.md
 *
 * Was passiert bei jeder Anmeldung:
 * 1. Eine neue Zeile im passenden Tabellenblatt (Erwachsene, Sommerkurs, Gutschein)
 * 2. Eine E-Mail an uns (Antworten geht direkt an die Kundin / den Kunden)
 * 3. Eine kurze Bestätigung an die Kundin / den Kunden
 */

const OWNER = 'minghettivelasco56@gmail.com';
const TYPES = ['Erwachsene', 'Sommerkurs', 'Gutschein'];

const CONFIRM = {
  Erwachsene: {
    subject: 'Deine Anfrage bei Minghetti & Velasco',
    text: (name) => `Hallo ${name}\n\nDanke für deine Anfrage! Wir melden uns in Kürze per E-Mail mit Terminvorschlägen.\n\nHerzliche Grüsse\nRaffi & Annelie\nMinghetti & Velasco – Schwimmunterricht`
  },
  Sommerkurs: {
    subject: 'Ihre Angaben zum Sommerkurs – Minghetti & Velasco',
    text: (name) => `Hallo ${name}\n\nVielen Dank für Ihr Interesse an unseren Sommerkursen! Wir haben Ihre Angaben erhalten und melden uns per E-Mail mit allen weiteren Informationen zu den Kursdaten und zur Anmeldung.\n\nHerzliche Grüsse\nRaffi & Annelie\nMinghetti & Velasco – Schwimmunterricht`
  },
  Gutschein: {
    subject: 'Deine Gutschein-Bestellung bei Minghetti & Velasco',
    text: (name) => `Hallo ${name}\n\nDanke für deine Bestellung! Du erhältst von uns die Rechnung mit den Bankdaten per E-Mail. Nach Zahlungseingang erstellen wir den Gutschein und schicken ihn dir zu.\n\nHerzliche Grüsse\nRaffi & Annelie\nMinghetti & Velasco – Schwimmunterricht`
  }
};

function doPost(e) {
  let p;
  try { p = JSON.parse(e.postData.contents); } catch (err) { return reply('invalid'); }
  if (!p || p.website) return reply('ok'); // Spam-Falle: Menschen füllen dieses Feld nie aus
  const type = TYPES.indexOf(p.type) >= 0 ? p.type : 'Andere';

  // 1. In die Tabelle schreiben
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(type) || ss.insertSheet(type);
    const fields = Object.assign({ Eingang: new Date() }, p.fields || {});
    const headers = sheet.getLastRow() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : [];
    Object.keys(fields).forEach((k) => { if (headers.indexOf(k) < 0) headers.push(k); });
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.appendRow(headers.map((h) => (h in fields ? clean(fields[h]) : '')));
  } finally {
    lock.releaseLock();
  }

  // 2. Mail an uns
  const customer = isEmail(p.replyTo) ? p.replyTo : '';
  const body = (Array.isArray(p.lines) ? p.lines : []).map(String).join('\n').slice(0, 8000);
  const subject = String(p.subject || 'Neue Anmeldung: ' + type).slice(0, 160);
  const mail = { to: OWNER, subject: subject, body: body, name: 'Website Minghetti & Velasco' };
  if (customer) mail.replyTo = customer;
  MailApp.sendEmail(mail);

  // 3. Bestätigung an die Kundin / den Kunden (fester Text, nur an die angegebene Adresse)
  if (customer && CONFIRM[type]) {
    const name = String(p.name || '').replace(/[\r\n]/g, ' ').slice(0, 60);
    MailApp.sendEmail({ to: customer, subject: CONFIRM[type].subject, body: CONFIRM[type].text(name), name: 'Minghetti & Velasco', replyTo: OWNER });
  }
  return reply('ok');
}

// Testlauf im Editor: Funktion "test" auswählen und auf "Ausführen" klicken.
function test() {
  doPost({ postData: { contents: JSON.stringify({
    type: 'Erwachsene', subject: 'Test: Anfrage Erwachsene', lines: ['ANFRAGE ERWACHSENE', 'Dies ist ein Test.'],
    fields: { Name: 'Test Person', 'E-Mail': OWNER, Angebot: 'Privatlektion' }, replyTo: OWNER, name: 'Test'
  }) } });
}

function isEmail(v) { return typeof v === 'string' && v.length < 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

// Verhindert, dass eingegebener Text als Formel in der Tabelle ausgeführt wird
function clean(v) {
  if (typeof v !== 'string') return v;
  v = v.slice(0, 5000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify({ result: result })).setMimeType(ContentService.MimeType.JSON);
}
