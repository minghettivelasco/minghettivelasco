document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('gift-form');
  const peopleSelect = document.getElementById('gift-people');
  const lessonsInput = document.getElementById('gift-lessons');
  const totalOutput = document.getElementById('gift-total');
  const status = document.getElementById('gift-form-status');
  const bonusOutput = document.getElementById('gift-bonus');
  const offer = window.MV_OFFER || { active: false };
  const bonusFor = (lessons) => (offer.active ? Math.floor(lessons / offer.perLessons) : 0);
  const plural = (n) => (n === 1 ? 'Lektion' : 'Lektionen');
  if (!form || !peopleSelect || !lessonsInput || !totalOutput) return;

  const perLessonPrice = { 1: 85, 2: 120, 3: 165, 4: 200 };
  const updateTotal = () => {
    const people = Number(peopleSelect.value);
    const maxLessons = Number(lessonsInput.max) || 10;
    const lessons = Math.min(maxLessons, Math.max(1, Number(lessonsInput.value) || 1));
    totalOutput.textContent = `CHF ${perLessonPrice[people] * lessons}.–`;
    if (!bonusOutput || !offer.active) return;
    const bonus = bonusFor(lessons);
    const missing = offer.perLessons - (lessons % offer.perLessons);
    const nudge = missing < offer.perLessons && lessons + missing <= maxLessons
      ? ` Noch ${missing} ${plural(missing)} bis zur ${bonus > 0 ? 'nächsten ' : ''}Gratis-Lektion.` : '';
    bonusOutput.hidden = false;
    bonusOutput.classList.toggle('is-earned', bonus > 0);
    bonusOutput.textContent = bonus > 0
      ? `Weihnachtsaktion: ${lessons} Lektionen bezahlt + ${bonus} geschenkt = ${lessons + bonus} Lektionen.${nudge}`
      : `Weihnachtsaktion: Pro ${offer.perLessons} Lektionen gibt es 1 Lektion geschenkt.${nudge}`;
  };
  peopleSelect.addEventListener('change', updateTotal);
  lessonsInput.addEventListener('input', updateTotal);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const people = Number(data.get('people'));
    const lessons = Number(data.get('lessons'));
    const total = perLessonPrice[people] * lessons;
    const buyer = `${data.get('buyer-first-name')} ${data.get('buyer-last-name')}`.trim();
    const bonus = bonusFor(lessons);
    const lines = [
      'BESTELLUNG GESCHENKGUTSCHEIN',
      `Gutschein: ${people} ${people === 1 ? 'Person' : 'Personen'} · ${lessons} ${plural(lessons)} à 30 Min. · CHF ${total}.–`,
      bonus ? `Weihnachtsaktion: +${bonus} ${plural(bonus)} geschenkt (total ${lessons + bonus} Lektionen)` : null,
      `Käufer: ${buyer} · ${data.get('email')}`,
      `Beschenkt: ${data.get('recipient-first-name')} ${data.get('recipient-last-name')}`,
      'Gültigkeit: 1 Jahr ab Kaufdatum',
      MVForm.newsletterLine(data),
      '', 'Intern: Rechnung mit Bankdaten senden, Gutschein-Nr. vergeben, nach Zahlungseingang Gutschein erstellen.'
    ];
    MVForm.send({ form, status, what: 'deine Bestellung', subject: `Gutschein: ${buyer} (${people} Pers., ${lessons} ${plural(lessons)})`, lines });
  });
  updateTotal();
});
