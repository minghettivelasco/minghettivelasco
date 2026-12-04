// Shared sending for the three registration forms (adults, summer course, gift voucher).
//
// Two modes:
// 1. ENDPOINT is set (Google Apps Script web app, see _setup/ANLEITUNG-Formulare.md):
//    the form data goes straight to us. We get an e-mail, the entry lands in our Google
//    sheet, and the customer gets a confirmation. The customer never sends a mail.
// 2. ENDPOINT is empty: the customer's mail program opens with a prepared e-mail.
//    A box with the details and a copy button appears in case no mail program opens.
(function () {
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycby258kZkihT64pQI6QQPt5OsQOY4uHurqaVuqDWrB2tFRvetxsGnrTr6BM53RMNOkaN/exec'; // Web-App-URL aus Google Apps Script hier eintragen (https://script.google.com/macros/s/.../exec)
  var TO = 'minghettivelasco56@gmail.com';

  function fallback(form, text) {
    var box = form.querySelector('.form-fallback');
    if (!box) {
      box = document.createElement('div');
      box.className = 'form-fallback';
      box.innerHTML = '<p><strong>Hat sich kein E-Mail-Programm geöffnet?</strong> Kopiere deine Angaben und sende sie an <a href="mailto:' + TO + '">' + TO + '</a>.</p>' +
        '<textarea readonly rows="8" aria-label="Deine Angaben"></textarea>' +
        '<button type="button" class="button button--outline form-copy">Angaben kopieren</button>';
      form.appendChild(box);
      box.querySelector('.form-copy').addEventListener('click', function () {
        var ta = box.querySelector('textarea'), btn = this;
        var done = function () { btn.textContent = 'Kopiert ✓'; };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); document.execCommand('copy'); done(); });
        } else { ta.select(); document.execCommand('copy'); done(); }
      });
    }
    box.querySelector('textarea').value = text;
    box.querySelector('.form-copy').textContent = 'Angaben kopieren';
  }

  function sendMailto(o, text) {
    if (o.status) o.status.textContent = 'Dein E-Mail-Programm wird geöffnet. Bitte sende die vorbereitete Nachricht ab, damit ' + (o.what || 'deine Angaben') + ' bei uns ankommt.';
    fallback(o.form, 'An: ' + TO + '\nBetreff: ' + o.subject + '\n\n' + text);
    window.MVForm.open('mailto:' + TO + '?subject=' + encodeURIComponent(o.subject) + '&body=' + encodeURIComponent(text));
  }

  function sendDirect(o, text) {
    var button = o.form.querySelector('[type="submit"]');
    var label = button ? button.textContent : '';
    if (button) { button.disabled = true; button.textContent = 'Wird gesendet …'; }
    if (o.status) o.status.textContent = '';
    var honeypot = o.form.querySelector('[name="website"]');
    var payload = {
      type: o.type, subject: o.subject, lines: text.split('\n'), fields: o.fields || {},
      replyTo: o.replyTo || '', name: o.name || '', website: honeypot ? honeypot.value : ''
    };
    // text/plain body = "simple request" without CORS preflight; the reply cannot be read (no-cors),
    // so a resolved request counts as sent and a network error falls back to the mail option.
    window.MVForm.post(ENDPOINT, JSON.stringify(payload)).then(function () {
      o.form.reset();
      o.form.dispatchEvent(new Event('mv-sent'));
      if (o.status) o.status.textContent = o.thanks || ('Danke! ' + capital(o.what || 'deine Angaben') + ' ist bei uns angekommen. Du erhältst gleich eine Bestätigung per E-Mail.');
    }, function () {
      if (o.status) o.status.textContent = 'Das Senden hat leider nicht geklappt. Bitte schick uns deine Angaben per E-Mail:';
      fallback(o.form, 'An: ' + TO + '\nBetreff: ' + o.subject + '\n\n' + text);
    }).then(function () {
      if (button) { button.disabled = false; button.textContent = label; }
    });
  }

  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  window.MVForm = {
    direct: !!ENDPOINT,
    // Kept separate so they can be replaced in tests.
    open: function (url) { window.location.href = url; },
    post: function (url, body) { return fetch(url, { method: 'POST', mode: 'no-cors', body: body }); },
    send: function (o) {
      var text = o.lines.filter(function (l) { return l !== null && l !== undefined; }).join('\n');
      if (this.direct && window.fetch) sendDirect(o, text); else sendMailto(o, text);
    },
    newsletterLine: function (data) {
      return 'Newsletter: ' + (data.get('no-newsletter') ? 'Nein, kein Newsletter gewünscht' : 'Ja');
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    var note = window.MVForm.direct
      ? 'Mit dem Absenden erhalten wir deine Angaben direkt per E-Mail; sie werden zur Bearbeitung in unserer Tabelle bei Google gespeichert.'
      : 'Beim Absenden öffnet sich dein E-Mail-Programm mit einer vorbereiteten Nachricht an uns. Auf der Website wird nichts gespeichert.';
    document.querySelectorAll('.mv-note').forEach(function (el) { el.textContent = note; });
    // Invisible field against spam bots: people never see or fill it.
    document.querySelectorAll('#adult-form, #gift-form, #registration-form, #newsletter-form').forEach(function (form) {
      if (form.querySelector('[name="website"]')) return;
      var trap = document.createElement('div');
      trap.setAttribute('aria-hidden', 'true');
      trap.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden';
      trap.innerHTML = '<label>Website <input name="website" tabindex="-1" autocomplete="off"></label>';
      form.appendChild(trap);
    });
  });
})();
