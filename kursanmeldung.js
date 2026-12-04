// Adds/removes child sections and prepares an email with registration details.
// This static-site version does not upload/store form data; a mail app must be configured to submit it.
document.addEventListener('DOMContentLoaded', () => {
  const list = document.getElementById('children-list');
  const addButton = document.getElementById('add-child');
  const form = document.getElementById('registration-form');
  const status = document.getElementById('form-status');
  if (!list || !addButton || !form) return;

  const fields = `<div class="form-grid"><label>Vorname<input name="child-first-name[]" required></label><label>Nachname<input name="child-last-name[]" required></label><label>Alter<input type="number" name="child-age[]" min="4" max="12" required></label><label>Schwimmniveau<select name="child-level[]" required><option value="">Bitte auswählen</option><option>Beginner</option><option>Grundkenntnisse</option><option>Schwimmer</option></select></label><label class="field-wide">Bisheriger Schwimmkurs<input name="child-previous-course[]" placeholder="Falls zutreffend"></label><label class="field-wide">Kommentare<textarea name="child-comments[]" rows="3" placeholder="Besondere Hinweise oder Wünsche"></textarea></label></div>`;
  addButton.addEventListener('click', () => {
    const n = list.querySelectorAll('.child-entry').length + 1;
    const entry = document.createElement('section');
    entry.className = 'child-entry';
    entry.innerHTML = `<div class="child-entry-heading"><h4>Kind ${n}</h4><button class="remove-child" type="button" aria-label="Kind ${n} entfernen">Entfernen</button></div>${fields}`;
    list.append(entry);
    entry.querySelector('.remove-child').addEventListener('click', () => {
      entry.remove();
      list.querySelectorAll('.child-entry-heading h4').forEach((heading, i) => {
        heading.textContent = `Kind ${i + 1}`;
        const remove = heading.parentElement.querySelector('.remove-child');
        if (remove) remove.setAttribute('aria-label', `Kind ${i + 1} entfernen`);
      });
    });
    entry.querySelector('input').focus();
  });
  form.addEventListener('mv-sent', () => {
    list.querySelectorAll('.child-entry').forEach((entry, i) => { if (i > 0) entry.remove(); });
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const contact = `${d.get('parent-first-name')} ${d.get('parent-last-name')}`.trim();
    const first = d.getAll('child-first-name[]'), last = d.getAll('child-last-name[]'), age = d.getAll('child-age[]'), level = d.getAll('child-level[]'), previous = d.getAll('child-previous-course[]'), comments = d.getAll('child-comments[]');
    const lines = ['VORMERKUNG SOMMERKURS 2027 (unverbindlich)', `Kontakt: ${contact} · ${d.get('email')} · ${d.get('phone')}`];
    first.forEach((name, i) => lines.push(`Kind ${i + 1}: ${name} ${last[i]}, ${age[i]} Jahre, ${level[i]}` + (previous[i] ? ` · Bisheriger Kurs: ${previous[i]}` : '') + (comments[i] ? ` · Bemerkungen: ${comments[i]}` : '')));
    lines.push('AGB: bestätigt', MVForm.newsletterLine(d));
    MVForm.send({
      form, status, what: 'Ihre Vormerkung', type: 'Sommerkurs',
      thanks: 'Danke! Ihre Vormerkung ist bei uns angekommen. Sie erhalten gleich eine Bestätigung per E-Mail.', name: `${d.get('parent-first-name')}`, replyTo: d.get('email'),
      subject: `Vormerkung Sommerkurs 2027: ${contact} (${first.length} ${first.length === 1 ? 'Kind' : 'Kinder'})`, lines,
      fields: {
        'Kontaktperson': contact, 'E-Mail': d.get('email'), 'Telefon': d.get('phone'), 'Anzahl Kinder': first.length,
        'Kinder': lines.filter((l) => l.startsWith('Kind ')).join('\n'), 'AGB': 'bestätigt',
        'Newsletter': d.get('no-newsletter') ? 'Nein' : 'Ja'
      }
    });
  });
});
