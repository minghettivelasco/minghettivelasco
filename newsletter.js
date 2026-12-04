// Newsletter sign-up in the homepage footer: sent directly via formular.js
// (lands in the "Newsletter" sheet with date and deletion date) and confirmed by e-mail.
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('newsletter-form');
  if (!form || !window.MVForm) return;
  const status = document.getElementById('newsletter-status');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const email = form.querySelector('[name="email"]').value.trim();
    MVForm.send({
      form, status, type: 'Newsletter', what: 'deine Anmeldung', replyTo: email, name: '',
      thanks: 'Danke! Du bist für den Newsletter angemeldet und erhältst gleich eine Bestätigung per E-Mail.',
      subject: `Newsletter-Anmeldung: ${email}`,
      lines: ['NEWSLETTER-ANMELDUNG', `E-Mail: ${email}`, 'Quelle: Website (Startseite)'],
      fields: { 'E-Mail': email, Newsletter: 'Ja' }
    });
  });
});
