// Anonymous vote "Wärst du dabei?" on aktuelles.html. Sent via formular.js (Google Apps Script,
// sheet "Andere"): only the answer, no name or e-mail, no confirmation mail. Nothing stored in the browser.
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('eisbaden-vote');
  if (!form || !window.MVForm) return;
  const status = form.querySelector('.news-vote-status');
  const buttons = form.querySelector('.news-vote-buttons');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const answer = event.submitter && event.submitter.value === 'Vielleicht' ? 'Vielleicht' : 'Ja';
    MVForm.send({
      form, status, type: 'Umfrage', what: 'deine Antwort', replyTo: '', name: '',
      thanks: answer === 'Ja' ? 'Danke! Wir freuen uns auf dich. Datum und Treffpunkt stehen hier und auf Instagram.' : 'Danke! Vielleicht sehen wir uns am 9. Januar.',
      subject: `Umfrage Eisbaden 9.1.2027: ${answer}`,
      lines: ['UMFRAGE EISBADEN', 'Wärst du dabei?', `Antwort: ${answer}`, 'Quelle: Website (Aktuelles)'],
      fields: { Umfrage: 'Eisbaden 9.1.2027', Antwort: answer }
    });
  });
  form.addEventListener('mv-sent', () => { if (buttons) buttons.hidden = true; });
});
