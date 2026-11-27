document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('gift-form');
  const peopleSelect = document.getElementById('gift-people');
  const lessonsInput = document.getElementById('gift-lessons');
  const totalOutput = document.getElementById('gift-total');
  const status = document.getElementById('gift-form-status');
  if (!form || !peopleSelect || !lessonsInput || !totalOutput) return;

  const perLessonPrice = { 1: 90, 2: 100, 3: 120, 4: 160 };
  const updateTotal = () => {
    const people = Number(peopleSelect.value);
    const lessons = Math.max(1, Number(lessonsInput.value) || 1);
    totalOutput.textContent = `CHF ${perLessonPrice[people] * lessons}`;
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
      `Käufer: ${data.get('first-name')} ${data.get('last-name')}`,
      `E-Mail: ${data.get('email')}`,
      `Anzahl Personen pro Lektion: ${people}`,
      `Anzahl Lektionen à 30 Minuten: ${lessons}`,
      `Gesamtbetrag: CHF ${total}`,
      '', 'Zahlung per Banküberweisung; Rechnung und Bankdaten werden per E-Mail erwartet.'
    ];
    status.textContent = 'Dein E-Mail-Programm wird geöffnet. Bitte sende die vorbereitete Nachricht, damit deine Bestellung bei uns ankommt.';
    window.location.href = `mailto:minghettivelasco56@gmail.com?subject=${encodeURIComponent('Bestellung Geschenkgutschein')}&body=${encodeURIComponent(lines.join('\n'))}`;
  });
  updateTotal();
});
