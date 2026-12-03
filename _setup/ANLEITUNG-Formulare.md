# Anleitung: Formulare direkt an uns senden

Danach gilt: Kunde füllt das Formular aus und klickt „Senden“ → wir bekommen sofort eine E-Mail,
die Anmeldung steht in unserer Google-Tabelle, und der Kunde erhält eine Bestätigung.
Der Kunde muss nie selbst eine E-Mail schicken.

Dauer: etwa 10 Minuten. Am Computer, eingeloggt mit **minghettivelasco56@gmail.com**.

## 1. Tabelle anlegen
1. Öffne **sheets.new** im Browser. Es öffnet sich eine neue, leere Google-Tabelle.
2. Oben links auf „Unbenannte Tabelle“ klicken und umbenennen in **Anmeldungen Minghetti & Velasco**.

## 2. Script einfügen
1. In der Tabelle im Menü **Erweiterungen → Apps Script** klicken.
2. Im Editor steht schon etwas Code (`function myFunction() …`). Alles markieren und löschen.
3. Den ganzen Inhalt der Datei **`_setup/google-apps-script.js`** hineinkopieren.
4. Oben auf das **Disketten-Symbol (Speichern)** klicken.

## 3. Einmal testen und Zugriff erlauben
1. Oben in der Auswahl neben „Ausführen“ die Funktion **test** wählen und auf **Ausführen** klicken.
2. Google fragt nach Berechtigungen → **Berechtigungen prüfen** → euer Konto wählen.
3. Es erscheint „Google hat diese App nicht überprüft“. Das ist normal, weil es euer eigenes Script ist:
   **Erweitert → Zu „…“ wechseln (unsicher)** → **Zulassen**.
4. Prüfen: In der Tabelle gibt es jetzt ein Blatt **Erwachsene** mit einer Testzeile, und ihr habt zwei Test-Mails bekommen.

## 4. Als Web-App veröffentlichen
1. Oben rechts **Bereitstellen → Neue Bereitstellung**.
2. Beim Zahnrad „Typ auswählen“ → **Web-App**.
3. Einstellen:
   - Beschreibung: `Website-Formulare`
   - Ausführen als: **Ich**
   - Zugriff: **Jeder**
4. **Bereitstellen** klicken und die **Web-App-URL** kopieren (beginnt mit `https://script.google.com/macros/s/` und endet mit `/exec`).

## 5. URL an Claude schicken
Die URL in den Chat schicken. Claude trägt sie in `formular.js` ein, testet alle drei Formulare und stellt es live.

## Gut zu wissen
- **Die Testzeile** in der Tabelle darf gelöscht werden.
- **Script später ändern:** nach dem Speichern unter **Bereitstellen → Bereitstellungen verwalten → Bearbeiten (Stift) → Version: Neue Version → Bereitstellen**. Die URL bleibt gleich.
- **Limit:** Ein normales Gmail-Konto darf pro Tag rund 100 solcher E-Mails verschicken. Das reicht für etwa 50 Anmeldungen pro Tag.
- **Datenschutz:** Sobald das läuft, muss `datenschutz.html` erwähnen, dass Formular-Angaben in einer Google-Tabelle gespeichert werden und die Bestätigung per E-Mail kommt (Abschnitt „So funktionieren unsere Formulare“).
