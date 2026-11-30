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

  const perLessonPrice = { 1: 85, 2: 120, 3: 150, 4: 180 };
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
    const lines = [
      'Bestellung Geschenkgutschein', '',
      `Käufer: ${data.get('buyer-first-name')} ${data.get('buyer-last-name')}`,
      `E-Mail: ${data.get('email')}`,
      `Beschenkte Person: ${data.get('recipient-first-name')} ${data.get('recipient-last-name')}`,
      `Anzahl Personen pro Lektion: ${people}`,
      `Anzahl Lektionen à 30 Minuten: ${lessons}`,
      `Gesamtpreis: CHF ${total}.–`,
      ...(bonusFor(lessons) ? [`Weihnachtsaktion: +${bonusFor(lessons)} ${plural(bonusFor(lessons))} geschenkt (total ${lessons + bonusFor(lessons)} Lektionen)`] : []),
      'Gültigkeit: 1 Jahr ab Kaufdatum',
      `Newsletter: ${data.get('no-newsletter') ? 'Nein, kein Newsletter gewünscht' : 'Ja'}`,
      '', 'Zahlung per Banküberweisung; Rechnung und Bankdaten werden per E-Mail erwartet.',
      'Bitte Gutschein-Nr. intern vergeben; diese wird nicht durch das Formular erstellt.'
    ];
    status.textContent = 'Dein E-Mail-Programm wird geöffnet. Bitte sende die vorbereitete Nachricht, damit deine Bestellung bei uns ankommt.';
    window.location.href = `mailto:minghettivelasco56@gmail.com?subject=${encodeURIComponent('Bestellung Geschenkgutschein')}&body=${encodeURIComponent(lines.join('\n'))}`;
  });
  updateTotal();
});
