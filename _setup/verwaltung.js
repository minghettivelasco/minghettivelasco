/**
 * Minghetti & Velasco – Verwaltung (Gutscheine, Kunden, Lektionen aus dem Kalender, Wochenmail)
 *
 * Zweite Datei im selben Apps-Script-Projekt wie google-apps-script.js:
 * im Editor links bei «Dateien» auf + → Skript → Name «Verwaltung» → diesen Inhalt einfügen.
 * Einrichtung: Funktion «verwaltungEinrichten» einmal ausführen. Anleitung: _setup/ANLEITUNG-Verwaltung.md
 *
 * Was automatisch passiert:
 * - Gutschein-Bestellung → pro Gutschein eine Zeile im Blatt «Gutscheine-Register» mit Nummer MV-JJJJ-NNN
 * - Anfrage Erwachsene / Sommerkurs → Eintrag in der «Kundenliste» (eine Zeile pro E-Mail-Adresse)
 * - Jede Nacht: Termine aus dem Google Kalender «M&V Lektionen» → Blatt «Lektionen», Gutschein-Restguthaben,
 *   Arbeitsverteilung Raffi/Annelie und Blatt «Übersicht»
 * - Jeden Montag früh: Wochenmail an uns
 *
 * Kalendertitel (Trennzeichen « - » mit Leerzeichen davor und danach; · , | gehen auch):
 *   «Muster Anna - R»                     Lektion von Raffi (R) oder Annelie (A)
 *   «Muster Anna - A - MV-2026-003»       Lektion, wird vom Gutschein abgezogen
 *   «Abgesagt - Muster Anna - R»          zählt nicht
 *   «Abgesagt verrechnet - Muster Anna - R»  zählt trotzdem (und wird vom Gutschein abgezogen)
 *   «Admin - A»                           Admin-Zeit
 * Ein vergangener Termin ohne «Abgesagt» gilt automatisch als genommen.
 */

const KALENDER_NAME = 'M&V Lektionen';
const SYNC_AB = new Date(2026, 11, 1); // ältere Termine werden nicht eingelesen
const TZ = 'Europe/Zurich';
const GUELTIG_MONATE = 12; // «ein Jahr ab Kaufdatum» laut Website
const SHEETS = { register: 'Gutscheine-Register', kunden: 'Kundenliste', lektionen: 'Lektionen', uebersicht: 'Übersicht' };
const HEADERS = {
  register: ['Nr.', 'Bestellung (Eingang)', 'Käufer', 'Beschenkte Person', 'Personen', 'Lektionen total', 'davon geschenkt',
    'Wert CHF', 'bezahlt am', 'ausgestellt am', 'gültig bis', 'eingelöst', 'Rest', 'Status', 'Personendaten löschen am'],
  kunden: ['Kunden-Nr.', 'Name', 'E-Mail', 'Telefon', 'Angebot', 'Erste Anfrage', 'Letzte Anfrage', 'Notiz'],
  lektionen: ['Datum', 'Beginn', 'Minuten', 'Kunde', 'Lehrperson', 'Art', 'Status', 'Gutschein-Nr.', 'Kalendertitel']
};
const R = { nr: 0, eingang: 1, kaeufer: 2, beschenkt: 3, personen: 4, total: 5, bonus: 6, wert: 7, bezahlt: 8,
  ausgestellt: 9, gueltig: 10, eingeloest: 11, rest: 12, status: 13, loeschen: 14 };

// ---------- Einrichtung und Menü ----------

function verwaltungEinrichten() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(HEADERS).forEach((k) => ensureSheet(ss, SHEETS[k], HEADERS[k]));
  ensureSheet(ss, SHEETS.uebersicht, []);
  const reg = ss.getSheetByName(SHEETS.register);
  reg.getRange('B:B').setNumberFormat('dd.MM.yyyy HH:mm');
  reg.getRange('I:K').setNumberFormat('dd.MM.yyyy');
  reg.getRange('O:O').setNumberFormat('dd.MM.yyyy');
  markDue(reg, R.loeschen + 1);
  const kunden = ss.getSheetByName(SHEETS.kunden);
  kunden.getRange('F:G').setNumberFormat('dd.MM.yyyy');
  importBestehendeBestellungen(ss);
  ScriptApp.getProjectTriggers().forEach((t) => {
    if (['verwaltungAktualisieren', 'wochenmail'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('verwaltungAktualisieren').timeBased().everyDays(1).atHour(2).inTimezone(TZ).create();
  ScriptApp.newTrigger('wochenmail').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).inTimezone(TZ).create();
  // Jede Änderung im Kalender (neu, geändert, gelöscht) aktualisiert die Tabelle sofort
  const cal = CalendarApp.getCalendarsByName(KALENDER_NAME)[0];
  if (cal) ScriptApp.newTrigger('verwaltungAktualisieren').forUserCalendar(cal.getId()).onEventUpdated().create();
  verwaltungAktualisieren();
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('M&V')
    .addItem('Jetzt aktualisieren', 'verwaltungAktualisieren')
    .addItem('Wochenmail jetzt senden', 'wochenmail')
    .addToUi();
}

// Wird von doPost (google-apps-script.js) nach jeder Formular-Einsendung aufgerufen
function afterSubmission(ss, type, fields, now) {
  if (type === 'Gutschein') registriereBestellung(ss, now, fields);
  if (type === 'Erwachsene') kundeErfassen(ss, fields['Name'], fields['E-Mail'], fields['Telefon'], fields['Angebot'], now);
  if (type === 'Sommerkurs') kundeErfassen(ss, fields['Kontaktperson'], fields['E-Mail'], fields['Telefon'], 'Sommerkurs', now);
}

// ---------- Gutscheine ----------

// «Gutschein 1: Vorname Name · 1 Person · 5 Lektionen · CHF 425.– (+1 geschenkt, total 6 Lektionen)»
function parseGutscheine(text) {
  const re = /^Gutschein \d+:\s*(.+?)\s*·\s*(\d+) Person(?:en)?\s*·\s*(\d+) Lektion(?:en)?\s*·\s*CHF (\d+)\.–(?:\s*\(\+(\d+) geschenkt)?/;
  return String(text || '').split('\n').map((l) => l.trim().replace(/^'/, '').match(re)).filter(Boolean).map((m) => ({
    beschenkt: m[1], personen: Number(m[2]), bezahlt: Number(m[3]), wert: Number(m[4]), bonus: Number(m[5] || 0)
  }));
}

function registriereBestellung(ss, eingang, fields) {
  const sheet = ensureSheet(ss, SHEETS.register, HEADERS.register);
  const datum = new Date(eingang);
  const gueltig = addMonths(datum, GUELTIG_MONATE);
  parseGutscheine(fields['Gutscheine']).forEach((g) => {
    const total = g.bezahlt + g.bonus;
    sheet.appendRow([naechsteNummer(sheet, datum.getFullYear()), datum, clean(fields['Käufer'] || ''), clean(g.beschenkt),
      g.personen, total, g.bonus, g.wert, '', '', gueltig, 0, total, 'bestellt – Zahlung offen', addYears(gueltig, KEEP_YEARS)]);
  });
}

function naechsteNummer(sheet, jahr) {
  const last = sheet.getLastRow();
  const nrs = last > 1 ? sheet.getRange(2, 1, last - 1, 1).getValues().map((r) => String(r[0])) : [];
  let max = 0;
  nrs.forEach((nr) => { const m = nr.match(/^MV-(\d{4})-(\d{3})$/); if (m && Number(m[1]) === jahr) max = Math.max(max, Number(m[2])); });
  return 'MV-' + jahr + '-' + String(max + 1).padStart(3, '0');
}

// Übernimmt Bestellungen aus dem Blatt «Gutschein», die noch nicht im Register stehen (in der Reihenfolge des Eingangs)
function importBestehendeBestellungen(ss) {
  const src = ss.getSheetByName('Gutschein');
  if (!src || src.getLastRow() < 2) return;
  const data = src.getDataRange().getValues();
  const h = data[0];
  const iE = h.indexOf('Eingang'), iK = h.indexOf('Käufer'), iG = h.indexOf('Gutscheine');
  if (iE < 0 || iG < 0) return;
  const reg = ensureSheet(ss, SHEETS.register, HEADERS.register);
  const known = reg.getLastRow() > 1
    ? reg.getRange(2, R.eingang + 1, reg.getLastRow() - 1, 1).getValues().map((r) => new Date(r[0]).getTime()) : [];
  data.slice(1).filter((r) => r[iE] instanceof Date && known.indexOf(r[iE].getTime()) < 0)
    .sort((a, b) => a[iE] - b[iE])
    .forEach((r) => registriereBestellung(ss, r[iE], { 'Käufer': iK >= 0 ? r[iK] : '', 'Gutscheine': r[iG] }));
}

// ---------- Kunden ----------

function kundeErfassen(ss, name, email, telefon, angebot, now) {
  if (!isEmail(email)) return;
  const sheet = ensureSheet(ss, SHEETS.kunden, HEADERS.kunden);
  const last = sheet.getLastRow();
  const mails = last > 1 ? sheet.getRange(2, 3, last - 1, 1).getValues().map((r) => String(r[0]).toLowerCase()) : [];
  const i = mails.indexOf(String(email).trim().toLowerCase());
  if (i >= 0) {
    sheet.getRange(i + 2, 7).setValue(now);
    if (telefon && !sheet.getRange(i + 2, 4).getValue()) sheet.getRange(i + 2, 4).setValue(clean(telefon));
    return;
  }
  sheet.appendRow(['K' + String(last).padStart(4, '0'), clean(name || ''), clean(String(email).trim()), clean(telefon || ''),
    clean(angebot || ''), now, now, '']);
}

// ---------- Kalender → Lektionen, Register, Übersicht ----------

function parseTitel(titel) {
  let t = String(titel || '').trim();
  let status = '';
  const abs = t.match(/^abgesagt(\s+verrechnet)?\s*[·:,|–-]?\s*/i);
  if (abs) { status = abs[1] ? 'abgesagt verrechnet' : 'abgesagt'; t = t.slice(abs[0].length); }
  const teile = t.split(/\s*[·|,–]\s*|\s+-\s+/).map((s) => s.trim()).filter(Boolean);
  let lehrperson = '', gutschein = '', admin = false;
  const rest = [];
  teile.forEach((p) => {
    if (/^(r|raffi|raffaele)$/i.test(p)) lehrperson = 'Raffi';
    else if (/^(a|annelie)$/i.test(p)) lehrperson = 'Annelie';
    else if (/^mv-\d{4}-\d{3}$/i.test(p)) gutschein = p.toUpperCase();
    else if (/^admin$/i.test(p)) admin = true;
    else rest.push(p);
  });
  return { status, lehrperson, gutschein, art: admin ? 'Admin' : 'Lektion', kunde: rest.join(' · ') };
}

// Läuft nachts, bei jeder Kalenderänderung und über das Menü M&V. Die Sperre verhindert, dass zwei Läufe gleichzeitig schreiben.
function verwaltungAktualisieren() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try { return aktualisieren(); } finally { lock.releaseLock(); }
}

function aktualisieren() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const now = new Date();
  const cal = CalendarApp.getCalendarsByName(KALENDER_NAME)[0];
  const termine = [];
  if (cal) {
    cal.getEvents(SYNC_AB, new Date(now.getTime() + 60 * 864e5)).forEach((ev) => {
      if (ev.isAllDayEvent()) return;
      const p = parseTitel(ev.getTitle());
      const start = ev.getStartTime(), ende = ev.getEndTime();
      termine.push({ start, minuten: Math.round((ende - start) / 6e4), kunde: p.kunde, lehrperson: p.lehrperson,
        art: p.art, gutschein: p.gutschein, titel: ev.getTitle(), status: p.status || (ende <= now ? 'genommen' : 'geplant') });
    });
  }
  termine.sort((a, b) => a.start - b.start);
  const lek = ensureSheet(ss, SHEETS.lektionen, HEADERS.lektionen);
  if (lek.getLastRow() > 1) lek.getRange(2, 1, lek.getLastRow() - 1, HEADERS.lektionen.length).clearContent();
  if (termine.length) {
    lek.getRange(2, 1, termine.length, HEADERS.lektionen.length).setValues(termine.map((t) => [t.start,
      Utilities.formatDate(t.start, TZ, 'HH:mm'), t.minuten, t.kunde, t.lehrperson || '?', t.art, t.status, t.gutschein, t.titel]));
    lek.getRange('A:A').setNumberFormat('dd.MM.yyyy');
  }
  const gutscheine = registerAktualisieren(ss, termine, now);
  const zusammenfassung = uebersichtSchreiben(ss, termine, gutscheine, now, !!cal);
  return zusammenfassung;
}

function zaehlt(t) { return t.art === 'Lektion' && (t.status === 'genommen' || t.status === 'abgesagt verrechnet'); }

function registerAktualisieren(ss, termine, now) {
  const sheet = ensureSheet(ss, SHEETS.register, HEADERS.register);
  const last = sheet.getLastRow();
  if (last < 2) return [];
  const rows = sheet.getRange(2, 1, last - 1, HEADERS.register.length).getValues();
  const eingeloest = {};
  termine.filter((t) => t.gutschein && zaehlt(t)).forEach((t) => { eingeloest[t.gutschein] = (eingeloest[t.gutschein] || 0) + 1; });
  const out = rows.map((r) => {
    const used = eingeloest[r[R.nr]] || 0;
    const rest = Number(r[R.total]) - used;
    let status = 'bestellt – Zahlung offen';
    if (rest <= 0) status = 'aufgebraucht';
    else if (r[R.gueltig] instanceof Date && r[R.gueltig] < now) status = 'abgelaufen';
    else if (r[R.ausgestellt]) status = 'aktiv';
    else if (r[R.bezahlt]) status = 'bezahlt – noch ausstellen';
    return [used, rest, status];
  });
  sheet.getRange(2, R.eingeloest + 1, out.length, 3).setValues(out);
  return rows.map((r, i) => ({ nr: r[R.nr], eingang: r[R.eingang], beschenkt: r[R.beschenkt], total: Number(r[R.total]),
    wert: Number(r[R.wert]), gueltig: r[R.gueltig], eingeloest: out[i][0], rest: out[i][1], status: out[i][2] }));
}

function uebersichtSchreiben(ss, termine, gutscheine, now, kalenderGefunden) {
  const fmt = (d) => (d instanceof Date ? Utilities.formatDate(d, TZ, 'dd.MM.yyyy') : '');
  const monat = (d) => Utilities.formatDate(d, TZ, 'yyyy-MM');
  const pct = (a, b) => (a + b ? Math.round((100 * a) / (a + b)) + ' %' : '–');
  const rows = [];
  const add = (r) => rows.push(r || []);

  add(['Übersicht – automatisch erstellt am ' + Utilities.formatDate(now, TZ, 'dd.MM.yyyy HH:mm') + ' (nicht von Hand bearbeiten)']);
  if (!kalenderGefunden) add(['Achtung: Kalender «' + KALENDER_NAME + '» nicht gefunden. Name prüfen oder Kalender anlegen.']);
  add();

  // Arbeitsverteilung der letzten 6 Monate
  add(['ARBEIT (nur genommene Termine)']);
  add(['Monat', 'Raffi Unterricht (Min.)', 'Annelie Unterricht (Min.)', 'Raffi %', 'Annelie %', 'Raffi Admin (Min.)', 'Annelie Admin (Min.)', 'Lektionen genommen', 'Abgesagt']);
  const monate = [];
  for (let i = 0; i < 6; i++) monate.push(monat(new Date(now.getFullYear(), now.getMonth() - i, 15)));
  const verteilung = {};
  monate.forEach((m) => {
    const im = termine.filter((t) => monat(t.start) === m);
    const min = (art, lp) => im.filter((t) => t.art === art && t.lehrperson === lp && t.status === 'genommen').reduce((s, t) => s + t.minuten, 0);
    const v = { r: min('Lektion', 'Raffi'), a: min('Lektion', 'Annelie'), ra: min('Admin', 'Raffi'), aa: min('Admin', 'Annelie'),
      n: im.filter(zaehlt).length, abg: im.filter((t) => t.art === 'Lektion' && t.status.indexOf('abgesagt') === 0).length };
    verteilung[m] = v;
    add([m, v.r, v.a, pct(v.r, v.a), pct(v.a, v.r), v.ra, v.aa, v.n, v.abg]);
  });
  add();

  // Gutscheine
  const offen = gutscheine.filter((g) => g.status !== 'aufgebraucht' && g.status !== 'abgelaufen');
  const offenerWert = offen.reduce((s, g) => s + (g.total ? (g.wert * g.rest) / g.total : 0), 0);
  add(['GUTSCHEINE']);
  add(['Offene Gutscheine', offen.length, 'Offene Lektionen', offen.reduce((s, g) => s + g.rest, 0), 'Noch zu leistender Wert (CHF)', Math.round(offenerWert)]);
  add(['Nr.', 'Beschenkte Person', 'Status', 'Rest', 'gültig bis']);
  offen.forEach((g) => add([g.nr, g.beschenkt, g.status, g.rest + ' von ' + g.total, fmt(g.gueltig)]));
  add();

  // Hinweise
  const hinweise = [];
  const in30 = new Date(now.getTime() + 30 * 864e5);
  const vor7 = new Date(now.getTime() - 7 * 864e5);
  gutscheine.filter((g) => g.status === 'bestellt – Zahlung offen' && g.eingang instanceof Date && g.eingang < vor7)
    .forEach((g) => hinweise.push(g.nr + ': seit ' + fmt(g.eingang) + ' bestellt, Zahlung noch nicht erfasst'));
  gutscheine.filter((g) => g.status === 'bezahlt – noch ausstellen').forEach((g) => hinweise.push(g.nr + ': bezahlt, aber noch nicht ausgestellt'));
  offen.filter((g) => g.gueltig instanceof Date && g.gueltig <= in30).forEach((g) => hinweise.push(g.nr + ': läuft am ' + fmt(g.gueltig) + ' ab, noch ' + g.rest + ' Lektionen'));
  const nrs = gutscheine.map((g) => g.nr);
  termine.filter((t) => t.gutschein && nrs.indexOf(t.gutschein) < 0).forEach((t) => hinweise.push(fmt(t.start) + ' «' + t.titel + '»: Gutschein-Nr. unbekannt'));
  termine.filter((t) => !t.lehrperson && t.start > new Date(now.getTime() - 31 * 864e5)).forEach((t) => hinweise.push(fmt(t.start) + ' «' + t.titel + '»: Lehrperson fehlt (R oder A in den Titel)'));
  add(['HINWEISE']);
  (hinweise.length ? hinweise : ['Keine']).forEach((h) => add([h]));
  add();

  // Kunden (aus den Kalendertiteln)
  add(['KUNDEN (aus dem Kalender)']);
  add(['Kunde', 'Lektionen genommen', 'Letzte Lektion', 'Nächste Lektion', 'Gutschein-Rest']);
  const kunden = {};
  termine.filter((t) => t.art === 'Lektion' && t.kunde).forEach((t) => {
    const k = kunden[t.kunde] || (kunden[t.kunde] = { n: 0, letzte: null, naechste: null, gutscheine: {} });
    if (zaehlt(t)) k.n++;
    if (t.status === 'genommen') k.letzte = t.start;
    if (t.status === 'geplant' && !k.naechste) k.naechste = t.start;
    if (t.gutschein) k.gutscheine[t.gutschein] = true;
  });
  Object.keys(kunden).sort().forEach((name) => {
    const k = kunden[name];
    const rest = gutscheine.filter((g) => k.gutscheine[g.nr]).reduce((s, g) => s + g.rest, 0);
    add([name, k.n, fmt(k.letzte), fmt(k.naechste), Object.keys(k.gutscheine).length ? rest : '']);
  });

  const sheet = ensureSheet(ss, SHEETS.uebersicht, []);
  sheet.clear();
  const width = Math.max.apply(null, rows.map((r) => r.length || 1));
  sheet.getRange(1, 1, rows.length, width).setValues(rows.map((r) => { const x = r.slice(); while (x.length < width) x.push(''); return x; }));
  rows.forEach((r, i) => { if (i === 0 || /^(ARBEIT|GUTSCHEINE|HINWEISE|KUNDEN)/.test(String(r[0]))) sheet.getRange(i + 1, 1).setFontWeight('bold'); });
  return { verteilung, monate, offen, offenerWert, hinweise, termine, kalenderGefunden };
}

// ---------- Wochenmail ----------

function wochenmail() {
  const s = verwaltungAktualisieren();
  const now = new Date();
  const fmt = (d) => Utilities.formatDate(d, TZ, 'EEE dd.MM. HH:mm');
  const in7 = new Date(now.getTime() + 7 * 864e5);
  const vor7 = new Date(now.getTime() - 7 * 864e5);
  const lektion = (t) => t.art === 'Lektion';
  const letzte = s.termine.filter((t) => lektion(t) && t.start >= vor7 && t.start < now);
  const naechste = s.termine.filter((t) => lektion(t) && t.start >= now && t.start < in7 && t.status === 'geplant');
  const v = s.verteilung[s.monate[0]];
  const pct = (a, b) => (a + b ? Math.round((100 * a) / (a + b)) + ' %' : '–');
  const lines = [
    'Wochenübersicht Minghetti & Velasco', '',
    s.kalenderGefunden ? '' : 'ACHTUNG: Kalender «' + KALENDER_NAME + '» nicht gefunden.',
    'LETZTE 7 TAGE',
    '- Genommen: ' + letzte.filter((t) => t.status === 'genommen').length + ' (Raffi ' + letzte.filter((t) => t.status === 'genommen' && t.lehrperson === 'Raffi').length +
      ', Annelie ' + letzte.filter((t) => t.status === 'genommen' && t.lehrperson === 'Annelie').length + ')',
    '- Abgesagt: ' + letzte.filter((t) => t.status.indexOf('abgesagt') === 0).length, '',
    'NÄCHSTE 7 TAGE (' + naechste.length + ' Lektionen)'
  ].concat(naechste.map((t) => '- ' + fmt(t.start) + ' · ' + (t.kunde || '?') + ' · ' + (t.lehrperson || '?') + (t.gutschein ? ' · ' + t.gutschein : '')))
    .concat(['', 'DIESER MONAT BISHER',
      '- Unterricht: Raffi ' + v.r + ' Min. (' + pct(v.r, v.a) + '), Annelie ' + v.a + ' Min. (' + pct(v.a, v.r) + ')',
      '- Admin (provisorisch, nicht vergütet): Raffi ' + v.ra + ' Min., Annelie ' + v.aa + ' Min.', '',
      'GUTSCHEINE',
      '- Offen: ' + s.offen.length + ' Gutscheine, ' + s.offen.reduce((x, g) => x + g.rest, 0) + ' Lektionen, noch zu leisten CHF ' + Math.round(s.offenerWert), '',
      'ZU TUN'])
    .concat(s.hinweise.length ? s.hinweise.map((h) => '- ' + h) : ['- Nichts'])
    .concat(['', 'Details: Google-Tabelle, Blatt «Übersicht».'])
    .filter((l, i, a) => !(l === '' && a[i - 1] === ''));
  MailApp.sendEmail({ to: OWNER, subject: 'Wochenübersicht M&V – ' + Utilities.formatDate(now, TZ, 'dd.MM.yyyy'),
    body: lines.join('\n'), name: 'Minghetti & Velasco Verwaltung' });
}

// ---------- Hilfsfunktionen ----------

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (headers.length && sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function addMonths(d, n) { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; }
