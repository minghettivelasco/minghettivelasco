// Request form for adult lessons and triathlon coaching (erwachsene.html#anfrage).
// Sends a compact e-mail via formular.js. Links to #anfrage-triathlon preselect triathlon.
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('adult-form');
  if (!form || !window.MVForm) return;
  const offer = form.querySelector('[name="offer"]');
  const people = form.querySelector('[name="people"]');
  const status = document.getElementById('adult-form-status');

  const syncPeople = () => {
    if (offer.value === 'Privatlektion') { people.value = '1'; people.disabled = true; }
    else { people.disabled = false; if (offer.value === 'Kleingruppe' && people.value === '1') people.value = '2'; }
  };
  offer.addEventListener('change', syncPeople);
  const fromHash = () => {
    if (location.hash === '#anfrage-triathlon') {
      offer.value = 'Triathlon-Coaching'; syncPeople();
      document.getElementById('anfrage').scrollIntoView();
    }
  };
  window.addEventListener('hashchange', fromHash);
  fromHash();
  syncPeople();
  form.addEventListener('mv-sent', syncPeople);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const name = `${d.get('first-name')} ${d.get('last-name')}`.trim();
    const n = people.disabled ? '1' : d.get('people');
    const offerText = d.get('offer') === 'Kleingruppe' ? `Kleingruppe, ${n} Personen` : `${d.get('offer')}${n !== '1' ? `, ${n} Personen` : ''}`;
    const v = (key) => (d.get(key) || '').toString().trim();
    MVForm.send({
      form, status, what: 'deine Anfrage', type: 'Erwachsene', name: v('first-name'), replyTo: v('email'),
      fields: {
        'Name': name, 'E-Mail': v('email'), 'Telefon': v('phone'), 'Angebot': d.get('offer'), 'Personen': Number(n),
        'Niveau': v('level'), 'Ziel': v('goal'), 'Mögliche Zeiten': v('times'), 'Empfohlen von': v('referred-by'),
        'Newsletter': d.get('no-newsletter') ? 'Nein' : 'Ja', 'Nachricht': v('message')
      },
      subject: `Anfrage Erwachsene: ${name} (${offerText})`,
      lines: [
        'ANFRAGE ERWACHSENE',
        `Angebot: ${offerText}`,
        `Kontakt: ${name} · ${v('email')}${v('phone') ? ' · ' + v('phone') : ''}`,
        `Niveau: ${v('level')}`,
        `Ziel: ${v('goal') || '–'}`,
        `Mögliche Zeiten: ${v('times')}`,
        `Empfohlen von: ${v('referred-by') || '–'}`,
        MVForm.newsletterLine(d),
        v('message') ? `Nachricht: ${v('message')}` : null
      ]
    });
  });
});
