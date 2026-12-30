// Christmas offer: "pro 5 Lektionen 1 Lektion geschenkt", valid until 23 December 2026 (Swiss time).
// Elements marked with data-offer start hidden and are only shown while the offer runs.
(function () {
  var end = new Date('2026-12-24T00:00:00+01:00');
  var active = Date.now() < end.getTime();
  // Christmas decoration (e.g. the tree on the homepage) stays until Epiphany.
  // It is visible by default and only removed afterwards, so it never depends on this script.
  // Elements marked data-after-xmas start hidden and replace the Christmas version from 7 January;
  // an <img data-after-xmas-src> gets that picture (and data-after-xmas-alt) from then on.
  // Test link: ?vorsatz also shows the state after Christmas.
  var testAfter = /[?&]vorsatz\b/.test(location.search);
  var xmas = !testAfter && Date.now() < new Date('2027-01-07T00:00:00+01:00').getTime();
  // New year (1 to 6 January): the tree (data-until-newyear) makes way for the fireworks (data-newyear).
  // Test link: ?neujahr shows the fireworks at any time.
  var testNewYear = /[?&]neujahr\b/.test(location.search);
  var nowNY = Date.now();
  var newYear = testNewYear || (nowNY >= new Date('2027-01-01T00:00:00+01:00').getTime() && nowNY < new Date('2027-01-07T00:00:00+01:00').getTime());
  window.MV_OFFER = { active: active, perLessons: 5 };

  // New year's resolutions: from 7 January to the end of February the homepage strip
  // shows one of three texts (next one on every page load) and bubbles instead of snow.
  var now = Date.now();
  // Test link: index.html?vorsatz shows the resolution strip at any time.
  var testResolutions = /[?&]vorsatz\b/.test(location.search);
  var resolutions = testResolutions || now >= new Date('2027-01-07T00:00:00+01:00').getTime();
  var stripOver = now >= new Date('2027-03-01T00:00:00+01:00').getTime();
  var RESOLUTIONS = [
    { text: 'Neues Jahr, neuer Vorsatz: endlich richtig crawlen.', button: 'Lektion anfragen', href: 'erwachsene.html' },
    { text: 'Dein Vorsatz für 2027? Wir sorgen dafür, dass er länger hält als bis Februar.', button: 'Jetzt starten', href: 'index.html#angebote' },
    { text: 'Erster Triathlon 2027? Mach das Schwimmen zu deiner Stärke.', button: 'Paket ansehen', href: 'erwachsene.html#triathlon-paket' }
  ];
  function nextResolution() {
    var i;
    try {
      var stored = localStorage.getItem('mv-resolution');
      i = stored === null ? 0 : (Number(stored) + 1) % RESOLUTIONS.length;
      if (isNaN(i)) i = 0;
      localStorage.setItem('mv-resolution', String(i));
    } catch (e) {
      i = Math.floor(Math.random() * RESOLUTIONS.length);
    }
    return RESOLUTIONS[i];
  }
  function updateStrip() {
    var strip = document.querySelector('[data-strip]');
    if (!strip || !resolutions) return;
    if (stripOver && !testResolutions) { strip.hidden = true; return; }
    var r = nextResolution();
    strip.setAttribute('aria-label', 'Gute Vorsätze');
    strip.dataset.snowKind = 'bubbles';
    var p = strip.querySelector('p');
    var a = strip.querySelector('a');
    p.textContent = r.text;
    a.textContent = r.button + ' →';
    a.setAttribute('href', r.href);
  }

  function show() {
    updateStrip();
    if (newYear || !xmas) document.querySelectorAll('[data-until-newyear]').forEach(function (el) { el.hidden = true; });
    if (newYear && !testAfter) document.querySelectorAll('[data-newyear]').forEach(function (el) { el.hidden = false; });
    if (!xmas) {
      document.querySelectorAll('[data-xmas]').forEach(function (el) { el.hidden = true; });
      document.querySelectorAll('[data-after-xmas]').forEach(function (el) { el.hidden = false; });
      document.querySelectorAll('img[data-after-xmas-src]').forEach(function (img) {
        img.src = img.dataset.afterXmasSrc;
        if (img.dataset.afterXmasAlt) img.alt = img.dataset.afterXmasAlt;
        if (img.dataset.afterXmasWidth) img.width = Number(img.dataset.afterXmasWidth);
        if (img.dataset.afterXmasHeight) img.height = Number(img.dataset.afterXmasHeight);
      });
    }
    if (!active) return;
    document.querySelectorAll('[data-offer]').forEach(function (el) { el.hidden = false; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
