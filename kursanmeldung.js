// Adds/removes child sections, keeps required markers beside their labels and prepares an email with registration details.
// This static-site version does not upload/store form data; a mail app must be configured to submit it.
document.addEventListener('DOMContentLoaded', () => {
  // The form CSS uses flex-column labels; switch labels to normal flow so the required asterisk stays inline.
  const requiredMarkerStyle = document.createElement('style');
  requiredMarkerStyle.textContent = `
    .form-grid label { display: block !important; }
    .form-grid label input,
    .form-grid label select,
    .form-grid label textarea { display: block; width: 100%; margin-top: .55rem; }
    .required-mark { display: inline !important; margin-left: .15rem; color: #b5362d; font-weight: 700; }
  `;
  document.head.append(requiredMarkerStyle);

  const list = document.getElementById('children-list');
  const addButton = document.getElementById('add-child');
  const form = document.getElementById('registration-form');
  const status = document.getElementById('form-status');
  if (!list || !addButton || !form) return;

  const fields = `<div class="form-grid"><label>Vorname <span class="required-mark" aria-hidden="true">*</span><input name="child-first-name[]" required></label><label>Nachname <span class="required-mark" aria-hidden="true">*</span><input name="child-last-name[]" required></label><label>Alter <span class="required-mark" aria-hidden="true">*</span><input type="number" name="child-age[]" min="4" max="12" required></label><label>Schwimmniveau <span class="required-mark" aria-hidden="true">*</span><select name="child-level[]" required><option value="">Bitte auswählen</option><option>Beginner</option><option>Grundkenntnisse</option><option>Schwimmer</option></select></label><label class="field-wide">Bisheriger Schwimmkurs<input name="child-previous-course[]" placeholder="Falls zutreffend"></label><label class="field-wide">Kommentare<textarea name="child-comments[]" rows="3" placeholder="Besondere Hinweise oder Wünsche"></textarea></label></div>`;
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
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const lines = ['Anmeldung Sommerkurs Kinder', '', `Kontaktperson: ${d.get('parent-first-name')} ${d.get('parent-last-name')}`, `E-Mail: ${d.get('email')}`, `Telefon: ${d.get('phone')}`, '', 'Angaben zu den Kindern:'];
    const first = d.getAll('child-first-name[]'), last = d.getAll('child-last-name[]'), age = d.getAll('child-age[]'), level = d.getAll('child-level[]'), previous = d.getAll('child-previous-course[]'), comments = d.getAll('child-comments[]');
    first.forEach((name, i) => lines.push('', `Kind ${i + 1}: ${name} ${last[i]}`, `Alter: ${age[i]}`, `Schwimmniveau: ${level[i]}`, `Bisheriger Schwimmkurs: ${previous[i] || 'Keine Angabe'}`, `Kommentare: ${comments[i] || 'Keine'}`));
    lines.push('', 'AGB und Einwilligung wurden bestätigt.');
    status.textContent = 'Dein E-Mail-Programm wird geöffnet. Bitte sende die vorbereitete Nachricht, damit deine Anmeldung bei uns ankommt.';
    window.location.href = `mailto:minghettivelasco56@gmail.com?subject=${encodeURIComponent('Anmeldung Sommerkurs Kinder')}&body=${encodeURIComponent(lines.join('\n'))}`;
  });
});
