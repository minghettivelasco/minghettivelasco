// Request form for adult lessons and the triathlon swim package (erwachsene.html#anfrage).
// Sends a compact e-mail via formular.js.
//   #anfrage-triathlon -> preselects "Schwimmen für Triathleten"
//   #triathlon-paket   -> opens the package window
// The triathlon package: CHF 130 per month, each extra private lesson CHF 85,
// each extra training CHF 5, so one extra training per week = 4 trainings = + CHF 20 per month.
const TRI = 'Schwimmen für Triathleten';
const TRI_BASE = 130, TRI_LESSON = 85, TRI_TRAINING = 5, WEEKS_PER_MONTH = 4;

document.addEventListener('DOMContentLoaded', () => {
  // Package window (native <dialog>)
  const dialog = document.getElementById('triathlon-paket');
  const openDialog = () => { if (dialog && !dialog.open) dialog.showModal(); };
  document.querySelectorAll('[data-open-dialog="triathlon-paket"]').forEach((b) => b.addEventListener('click', openDialog));
  if (dialog) {
    dialog.querySelectorAll('[data-close-dialog]').forEach((el) => el.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // click on the dimmed background
  }

  const form = document.getElementById('adult-form');
  if (!form || !window.MVForm) return;
  const offer = form.querySelector('[name="offer"]');
  const people = form.querySelector('[name="people"]');
  const status = document.getElementById('adult-form-status');
  const triBox = form.querySelector('.tri-package');
  const extraLessons = form.querySelector('[name="extra-lessons"]');
  const extraTrainings = form.querySelector('[name="extra-trainings"]');
  const triTotalEl = form.querySelector('[data-tri-total]');

  const triTotal = () => TRI_BASE + Number(extraLessons.value) * TRI_LESSON + Number(extraTrainings.value) * WEEKS_PER_MONTH * TRI_TRAINING;
  const showTotal = () => { triTotalEl.textContent = `CHF ${triTotal()}`; };

  const syncPeople = () => {
    const tri = offer.value === TRI;
    if (offer.value === 'Privatlektion' || tri) { people.value = '1'; people.disabled = true; }
    else { people.disabled = false; if (offer.value === 'Kleingruppe' && people.value === '1') people.value = '2'; }
    triBox.hidden = !tri;
    showTotal();
  };
  offer.addEventListener('change', syncPeople);
  extraLessons.addEventListener('change', showTotal);
  extraTrainings.addEventListener('change', showTotal);

  const fromHash = () => {
    if (location.hash === '#anfrage-triathlon') {
      offer.value = TRI; syncPeople();
      document.getElementById('anfrage').scrollIntoView();
    } else if (location.hash === '#triathlon-paket') {
      openDialog();
    }
  };
  window.addEventListener('hashchange', fromHash);
  // "Paket anfragen" in the window: also works when the address already ends in #anfrage-triathlon
  if (dialog) dialog.querySelectorAll('a[href="#anfrage-triathlon"]').forEach((a) => a.addEventListener('click', () => setTimeout(fromHash, 0)));
  fromHash();
  syncPeople();
  form.addEventListener('mv-sent', syncPeople);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const name = `${d.get('first-name')} ${d.get('last-name')}`.trim();
    const n = people.disabled ? '1' : d.get('people');
    const tri = d.get('offer') === TRI;
    const offerText = d.get('offer') === 'Kleingruppe' ? `Kleingruppe, ${n} Personen` : `${d.get('offer')}${n !== '1' ? `, ${n} Personen` : ''}`;
    const v = (key) => (d.get(key) || '').toString().trim();
    const lessons = tri ? Number(v('extra-lessons')) : 0;
    const trainings = tri ? Number(v('extra-trainings')) : 0;
    const triFields = tri ? {
      'Zusätzliche Privatlektionen pro Monat': lessons,
      'Zusätzliche Trainings pro Woche': trainings,
      'Preis pro Monat (CHF)': triTotal()
    } : {};
    MVForm.send({
      form, status, what: 'deine Anfrage', type: 'Erwachsene', name: v('first-name'), replyTo: v('email'),
      fields: Object.assign({
        'Name': name, 'E-Mail': v('email'), 'Telefon': v('phone'), 'Angebot': d.get('offer'), 'Personen': Number(n)
      }, triFields, {
        'Niveau': v('level'), 'Ziel': v('goal'), 'Mögliche Zeiten': v('times'), 'Empfohlen von': v('referred-by'),
        'Newsletter': d.get('no-newsletter') ? 'Nein' : 'Ja', 'Nachricht': v('message')
      }),
      subject: `Anfrage Erwachsene: ${name} (${offerText}${tri ? `, CHF ${triTotal()}/Monat` : ''})`,
      lines: [
        'ANFRAGE ERWACHSENE',
        `Angebot: ${offerText}`,
        tri ? `Paket: Grundpaket CHF ${TRI_BASE} pro Monat` : null,
        tri ? `Zusätzliche Privatlektionen pro Monat: ${lessons}${lessons ? ` (+ CHF ${lessons * TRI_LESSON})` : ''}` : null,
        tri ? `Zusätzliche Trainings pro Woche: ${trainings}${trainings ? ` (+ CHF ${trainings * WEEKS_PER_MONTH * TRI_TRAINING}, je CHF ${TRI_TRAINING} pro Training)` : ''} → ${2 + trainings} Trainings pro Woche` : null,
        tri ? `Total pro Monat: CHF ${triTotal()}` : null,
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
