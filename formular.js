// Shared helper for the three registration forms (adults, summer course, gift voucher).
// Every form sends a compact e-mail in the same format. Because a mailto link does
// nothing when no mail program is set up, a box with the details, a copy button and
// our address appears after submitting, so no registration gets lost.
(function () {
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
  window.MVForm = {
    // Kept separate so it can be replaced in tests.
    open: function (url) { window.location.href = url; },
    send: function (o) {
      var text = o.lines.filter(function (l) { return l !== null && l !== undefined; }).join('\n');
      if (o.status) o.status.textContent = 'Dein E-Mail-Programm wird geöffnet. Bitte sende die vorbereitete Nachricht ab, damit ' + (o.what || 'deine Angaben') + ' bei uns ankommt.';
      fallback(o.form, 'An: ' + TO + '\nBetreff: ' + o.subject + '\n\n' + text);
      this.open('mailto:' + TO + '?subject=' + encodeURIComponent(o.subject) + '&body=' + encodeURIComponent(text));
    },
    newsletterLine: function (data) {
      return 'Newsletter: ' + (data.get('no-newsletter') ? 'Nein, kein Newsletter gewünscht' : 'Ja');
    }
  };
})();
