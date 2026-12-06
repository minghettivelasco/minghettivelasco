# Regeln für dieses Repository

Dieses Repository ist **öffentlich**: Jede Datei hier kann jeder auf GitHub lesen, auch wenn sie nicht auf der Website erscheint.

## Was nie ins Repository gehört

- **To-do-Listen, Notizen, Pläne, Ideen.** Die To-do-Liste liegt privat in Claude Docs: https://claude.ai/artifact/HsWFc6m3TzDac6GpeYfdoF – neue Aufgaben dort eintragen, nie als Datei hier.
- **Passwörter, Zugangsdaten, API-Schlüssel**, auch nicht kurz zum Testen.
- **Kundendaten**: Namen, E-Mail-Adressen, Telefonnummern, Anmeldungen, Exporte aus der Google-Tabelle.
- **Bankangaben** (IBAN, Kontonummern).

`.gitignore` blockiert die üblichen Dateinamen dafür. Das ist nur ein Sicherheitsnetz: Lege solche Inhalte auch nicht unter anderen Namen oder in HTML-Kommentaren ab.

## Wie die Website funktioniert

- Statische Seite auf GitHub Pages unter https://minghettivelasco.ch (Domain bei Hosttech, `CNAME`-Datei nicht löschen).
- Formulare senden an ein Google Apps Script; die Daten liegen in Google, nicht hier.
- Keine externen Dienste einbinden (keine Google Fonts, CDNs oder Tracking); die Schriften liegen in `fonts/`.
- Jede Seite hat im Menü «Gutschein kaufen» und in der Fusszeile die Links zu Impressum und Datenschutz.
- Wer neue Formulare oder Dienste einbaut, die Personendaten bearbeiten, passt `datenschutz.html` an.
