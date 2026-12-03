// Gift voucher order: one buyer, one or more vouchers (each with its own recipient,
// number of people and lessons). Prices, Christmas bonus and the total update live.
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('gift-form');
  const list = document.getElementById('voucher-list');
  const addButton = document.getElementById('add-voucher');
  const totalOutput = document.getElementById('gift-total');
  const countOutput = document.getElementById('gift-count');
  const status = document.getElementById('gift-form-status');
  if (!form || !list || !addButton || !totalOutput) return;

  const offer = window.MV_OFFER || { active: false };
  const perLessonPrice = { 1: 85, 2: 120, 3: 165, 4: 200 };
  const MAX_VOUCHERS = 10;
  const bonusFor = (lessons) => (offer.active ? Math.floor(lessons / offer.perLessons) : 0);
  const plural = (n) => (n === 1 ? 'Lektion' : 'Lektionen');
  const template = list.querySelector('.voucher-entry').cloneNode(true);

  const entries = () => [...list.querySelectorAll('.voucher-entry')];
  const read = (entry) => {
    const lessonsInput = entry.querySelector('[name="lessons[]"]');
    const max = Number(lessonsInput.max) || 10;
    const lessons = Math.min(max, Math.max(1, Number(lessonsInput.value) || 1));
    const people = Number(entry.querySelector('[name="people[]"]').value);
    return { people, lessons, max, price: perLessonPrice[people] * lessons, bonus: bonusFor(lessons) };
  };

  const update = () => {
    let total = 0;
    entries().forEach((entry, i) => {
      const v = read(entry);
      total += v.price;
      entry.querySelector('h4').textContent = `Gutschein ${i + 1}`;
      entry.querySelector('.voucher-cost strong').textContent = `CHF ${v.price}.–`;
      const bonusOutput = entry.querySelector('.gift-bonus');
      if (offer.active) {
        const missing = offer.perLessons - (v.lessons % offer.perLessons);
        const nudge = missing < offer.perLessons && v.lessons + missing <= v.max
          ? ` Noch ${missing} ${plural(missing)} bis zur ${v.bonus > 0 ? 'nächsten ' : ''}Gratis-Lektion.` : '';
        bonusOutput.hidden = false;
        bonusOutput.classList.toggle('is-earned', v.bonus > 0);
        bonusOutput.textContent = v.bonus > 0
          ? `Weihnachtsaktion: ${v.lessons} Lektionen bezahlt + ${v.bonus} geschenkt = ${v.lessons + v.bonus} Lektionen.${nudge}`
          : `Weihnachtsaktion: Pro ${offer.perLessons} Lektionen gibt es 1 Lektion geschenkt.${nudge}`;
      }
      const remove = entry.querySelector('.remove-voucher');
      if (remove) remove.setAttribute('aria-label', `Gutschein ${i + 1} entfernen`);
    });
    const n = entries().length;
    totalOutput.textContent = `CHF ${total}.–`;
    if (countOutput) countOutput.textContent = n > 1 ? `für ${n} Gutscheine` : '';
    addButton.hidden = n >= MAX_VOUCHERS;
  };

  addButton.addEventListener('click', () => {
    const entry = template.cloneNode(true);
    entry.querySelectorAll('input').forEach((input) => { input.value = input.type === 'number' ? '1' : ''; });
    const heading = entry.querySelector('.voucher-entry-heading');
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-voucher';
    remove.textContent = 'Entfernen';
    remove.addEventListener('click', () => { entry.remove(); update(); });
    heading.appendChild(remove);
    list.appendChild(entry);
    update();
    entry.querySelector('input').focus();
  });
  form.addEventListener('mv-sent', () => { entries().forEach((entry, i) => { if (i > 0) entry.remove(); }); update(); });
  list.addEventListener('input', update);
  list.addEventListener('change', update);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const buyer = `${data.get('buyer-first-name')} ${data.get('buyer-last-name')}`.trim();
    const first = data.getAll('recipient-first-name[]');
    const last = data.getAll('recipient-last-name[]');
    let total = 0, bonusTotal = 0;
    const vouchers = entries().map((entry, i) => {
      const v = read(entry);
      total += v.price; bonusTotal += v.bonus;
      return `Gutschein ${i + 1}: ${first[i]} ${last[i]} · ${v.people} ${v.people === 1 ? 'Person' : 'Personen'} · ${v.lessons} ${plural(v.lessons)} · CHF ${v.price}.–` +
        (v.bonus ? ` (+${v.bonus} geschenkt, total ${v.lessons + v.bonus} Lektionen)` : '');
    });
    const n = vouchers.length;
    const lines = [
      'BESTELLUNG GESCHENKGUTSCHEIN',
      `Käufer: ${buyer} · ${data.get('email')}`,
      ...vouchers,
      `Total: CHF ${total}.– für ${n} ${n === 1 ? 'Gutschein' : 'Gutscheine'}`,
      'Gültigkeit: 1 Jahr ab Kaufdatum (Lektionen à 30 Min.)',
      MVForm.newsletterLine(data),
      '', 'Intern: Rechnung mit Bankdaten senden, Gutschein-Nr. vergeben, nach Zahlungseingang Gutscheine erstellen.'
    ];
    MVForm.send({
      form, status, what: 'deine Bestellung', type: 'Gutschein',
      name: `${data.get('buyer-first-name')}`, replyTo: data.get('email'),
      subject: `Gutschein: ${buyer} (${n} ${n === 1 ? 'Gutschein' : 'Gutscheine'}, CHF ${total}.–)`,
      lines,
      fields: {
        'Käufer': buyer, 'E-Mail': data.get('email'), 'Gutscheine': vouchers.join('\n'),
        'Anzahl Gutscheine': n, 'Total CHF': total, 'Geschenkte Lektionen': bonusTotal,
        'Newsletter': data.get('no-newsletter') ? 'Nein' : 'Ja'
      }
    });
  });
  update();
});
