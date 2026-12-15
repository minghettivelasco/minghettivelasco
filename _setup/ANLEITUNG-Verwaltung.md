# Anleitung: Verwaltung einrichten

Danach läuft fast alles von selbst: Gutscheine bekommen automatisch eine Nummer, Anfragen landen in der
Kundenliste, Lektionen kommen aus dem Kalender, und jeden Montag kommt eine Wochenmail.

Dauer: etwa 15 Minuten. Am Computer, eingeloggt mit dem Google-Konto, dem die Formular-Tabelle gehört.

## 1. Kalender anlegen
1. Auf **calendar.google.com** links bei «Weitere Kalender» auf **+** → **Neuen Kalender erstellen**.
2. Name genau: **M&V Lektionen**. Zeitzone: Zürich. Erstellen.
3. Einstellungen des Kalenders → «Für bestimmte Personen freigeben» → die andere Person mit
   **Änderungen an Terminen vornehmen** hinzufügen. Den Kalender nicht öffentlich machen.

## 2. Script ergänzen
1. In der Formular-Tabelle **Erweiterungen → Apps Script**.
2. Datei **Code.gs**: Inhalt durch die aktuelle Fassung von `_setup/google-apps-script.js` ersetzen.
3. Links bei «Dateien» auf **+ → Skript**, Name **Verwaltung**, Inhalt von `_setup/verwaltung.js` einfügen.
4. Zahnrad **Projekteinstellungen** → Zeitzone **(GMT+01:00) Zürich**.
5. Speichern.

## 3. Einmal ausführen
1. Oben die Funktion **verwaltungEinrichten** wählen → **Ausführen**.
2. Google fragt neu nach Berechtigungen (neu: Kalender lesen) → wie beim ersten Mal erlauben.
3. Prüfen: Es gibt die Blätter **Gutscheine-Register**, **Kundenliste**, **Lektionen** und **Übersicht**.
   Bisherige Gutschein-Bestellungen stehen schon im Register.

## 4. Neue Version veröffentlichen
**Bereitstellen → Bereitstellungen verwalten → Bearbeiten (Stift) → Version: Neue Version → Bereitstellen.**
Die URL bleibt gleich, die Website muss nicht geändert werden.

## So benutzt ihr es

**Kalendertitel** (Trennzeichen · oder - oder , funktionieren alle):

| Titel | Bedeutung |
|---|---|
| `Muster Anna · R` | Lektion von Raffi (R) oder Annelie (A) |
| `Muster Anna · A · MV-2026-003` | Lektion, wird vom Gutschein abgezogen |
| `Abgesagt · Muster Anna · R` | zählt nicht |
| `Abgesagt verrechnet · Muster Anna · R` | zählt trotzdem |
| `Admin · A` | Admin-Zeit (ab 2027, provisorisch) |

- Ein vergangener Termin ohne «Abgesagt» gilt automatisch als **genommen**.
- Jeder Termin zählt beim Gutschein als eine Lektion.
- Die Tabelle aktualisiert sich jede Nacht. Sofort: Menü **M&V → Jetzt aktualisieren**.

**Gutscheine:** Bei Zahlungseingang im Register «bezahlt am» eintragen (daraus folgt «gültig bis»: 1 Jahr später), nach dem Versand des PDFs
«ausgestellt am». Alles andere (eingelöst, Rest, Status) rechnet das Script.

**Nicht von Hand ändern:** die Blätter «Lektionen» und «Übersicht». Sie werden jedes Mal neu geschrieben.
