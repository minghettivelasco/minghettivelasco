/**
 * Minghetti & Velasco – Formular-Empfang
 *
 * In Google Tabellen unter Erweiterungen → Apps Script einfügen (ersetzt den Inhalt von Code.gs)
 * und als Web-App bereitstellen. Anleitung: _setup/ANLEITUNG-Formulare.md
 *
 * Was passiert bei jeder Anmeldung:
 * 1. Eine neue Zeile im passenden Tabellenblatt (Erwachsene, Sommerkurs, Gutschein),
 *    mit "Löschen am" = Eingang + 2 Jahre (rot markiert, sobald das Datum erreicht ist)
 * 2. Eine E-Mail an uns (Antworten geht direkt an die Kundin / den Kunden)
 * 3. Eine kurze Bestätigung an die Kundin / den Kunden
 * 4. Blatt "Newsletter": wer zustimmt, wird eingetragen bzw. aktualisiert;
 *    wer "keinen Newsletter" ankreuzt, wird als abgemeldet markiert
 */

const OWNER = 'minghettivelasco56@gmail.com';
const TYPES = ['Erwachsene', 'Sommerkurs', 'Gutschein', 'Newsletter'];
const KEEP_YEARS = 2; // Aufbewahrungsdauer laut Datenschutzerklärung
const NEWSLETTER_HEADERS = ['E-Mail', 'Zustimmung am', 'Quelle', 'Letzter Kontakt', 'Löschen am', 'Abgemeldet am'];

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
  },
  Newsletter: {
    subject: 'Willkommen beim Newsletter von Minghetti & Velasco',
    text: () => `Hallo\n\nDanke für deine Anmeldung zu unserem Newsletter! Wir schreiben dir gelegentlich über Neuigkeiten, Kurse und Angebote.\n\nKeine Newsletter mehr? Antworte einfach auf diese E-Mail mit "Abmelden".\n\nHerzliche Grüsse\nRaffi & Annelie\nMinghetti & Velasco – Schwimmunterricht`
  }
};

const SOURCE = { Erwachsene: 'Anfrage Erwachsene', Sommerkurs: 'Sommerkurs', Gutschein: 'Gutschein-Bestellung', Newsletter: 'Newsletter-Anmeldung Website' };

function doPost(e) {
  let p;
  try { p = JSON.parse(e.postData.contents); } catch (err) { return reply('invalid'); }
  if (!p || p.website) return reply('ok'); // Spam-Falle: Menschen füllen dieses Feld nie aus
  const type = TYPES.indexOf(p.type) >= 0 ? p.type : 'Andere';
  const customer = isEmail(p.replyTo) ? p.replyTo.trim() : '';
  const fields = p.fields || {};
  const now = new Date();

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    // 1. Anmeldung in ihr Blatt schreiben (Newsletter-Anmeldungen nur ins Newsletter-Blatt)
    if (type !== 'Newsletter') {
      const sheet = ss.getSheetByName(type) || ss.insertSheet(type);
      const row = Object.assign({ Eingang: now }, fields, { 'Löschen am': addYears(now, KEEP_YEARS) });
      const headers = sheet.getLastRow() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : [];
      Object.keys(row).forEach((k) => { if (headers.indexOf(k) < 0) headers.push(k); });
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sheet.setFrozenRows(1);
      sheet.appendRow(headers.map((h) => (h in row ? clean(row[h]) : '')));
      markDue(sheet, headers.indexOf('Löschen am') + 1);
      // Verwaltung (Datei Verwaltung.gs): Gutschein-Nummern, Kundenliste. Ein Fehler dort stoppt die Anmeldung nicht.
      if (typeof afterSubmission === 'function') {
        try { afterSubmission(ss, type, fields, now); } catch (err) { console.error('Verwaltung: ' + err); }
      }
    }
    // 4. Newsletter-Liste pflegen
    if (customer && (fields.Newsletter === 'Ja' || fields.Newsletter === 'Nein')) {
      updateNewsletter(ss, customer, fields.Newsletter === 'Ja', SOURCE[type] || type, now);
    }
  } finally {
    lock.releaseLock();
  }

  // 2. Mail an uns
  const body = (Array.isArray(p.lines) ? p.lines : []).map(String).join('\n').slice(0, 8000);
  const subject = String(p.subject || 'Neue Anmeldung: ' + type).slice(0, 160);
  const mail = { to: OWNER, subject: subject, body: body, name: 'Website Minghetti & Velasco' };
  if (customer) mail.replyTo = customer;
  MailApp.sendEmail(mail);

  // 3. Bestätigung (fester Text, nur an die angegebene Adresse)
  if (customer && CONFIRM[type]) {
    const name = String(p.name || '').replace(/[\r\n]/g, ' ').slice(0, 60);
    MailApp.sendEmail({ to: customer, subject: CONFIRM[type].subject, body: CONFIRM[type].text(name), name: 'Minghetti & Velasco', replyTo: OWNER });
  }
  return reply('ok');
}

// Newsletter-Blatt: eine Zeile pro E-Mail-Adresse
function updateNewsletter(ss, email, consent, source, now) {
  let sheet = ss.getSheetByName('Newsletter');
  if (!sheet) {
    sheet = ss.insertSheet('Newsletter');
    sheet.getRange(1, 1, 1, NEWSLETTER_HEADERS.length).setValues([NEWSLETTER_HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.getRange('B:B').setNumberFormat('dd.MM.yyyy');
    sheet.getRange('D:F').setNumberFormat('dd.MM.yyyy');
    markDue(sheet, 5);
    const rules = sheet.getConditionalFormatRules();
    rules.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$F2<>""')
      .setBackground('#e0e0e0').setFontColor('#777777').setRanges([sheet.getRange('A2:F')]).build());
    sheet.setConditionalFormatRules(rules);
  }
  const last = sheet.getLastRow();
  const emails = last > 1 ? sheet.getRange(2, 1, last - 1, 1).getValues().map((r) => String(r[0]).toLowerCase()) : [];
  const i = emails.indexOf(email.toLowerCase());
  const deleteOn = addYears(now, KEEP_YEARS);
  if (consent) {
    if (i < 0) sheet.appendRow([clean(email), now, source, now, deleteOn, '']);
    else sheet.getRange(i + 2, 4, 1, 3).setValues([[now, deleteOn, '']]); // erneute Zustimmung: Kontakt und Löschdatum erneuern
  } else if (i >= 0) {
    sheet.getRange(i + 2, 6).setValue(now); // "keinen Newsletter" angekreuzt → abgemeldet
  }
}

// Zeilen rot markieren, deren Löschdatum erreicht ist
function markDue(sheet, col) {
  if (col < 1) return;
  const letter = columnLetter(col);
  const formula = '=AND($' + letter + '2<>"",$' + letter + '2<=TODAY())';
  const rules = sheet.getConditionalFormatRules();
  if (rules.some((r) => { const c = r.getBooleanCondition(); return c && String(c.getCriteriaValues()[0]) === formula; })) return;
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(formula)
    .setBackground('#f8d7da').setRanges([sheet.getRange('A2:Z')]).build());
  sheet.setConditionalFormatRules(rules);
  sheet.getRange(letter + ':' + letter).setNumberFormat('dd.MM.yyyy');
}

// Testlauf im Editor: Funktion "test" auswählen und auf "Ausführen" klicken.
function test() {
  doPost({ postData: { contents: JSON.stringify({
    type: 'Erwachsene', subject: 'Test: Anfrage Erwachsene', lines: ['ANFRAGE ERWACHSENE', 'Dies ist ein Test.'],
    fields: { Name: 'Test Person', 'E-Mail': OWNER, Angebot: 'Privatlektion', Newsletter: 'Ja' }, replyTo: OWNER, name: 'Test'
  }) } });
}

function addYears(d, n) { const x = new Date(d); x.setFullYear(x.getFullYear() + n); return x; }
function columnLetter(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
function isEmail(v) { return typeof v === 'string' && v.length < 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }

// Verhindert, dass eingegebener Text als Formel in der Tabelle ausgeführt wird
function clean(v) {
  if (typeof v !== 'string') return v;
  v = v.slice(0, 5000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify({ result: result })).setMimeType(ContentService.MimeType.JSON);
}
