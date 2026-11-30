// Christmas offer: "pro 5 Lektionen 1 Lektion geschenkt", valid until 23 December 2026 (Swiss time).
// Elements marked with data-offer start hidden and are only shown while the offer runs.
(function () {
  var end = new Date('2026-12-24T00:00:00+01:00');
  var active = Date.now() < end.getTime();
  // Christmas decoration (e.g. the tree on the homepage) stays until Epiphany.
  // It is visible by default and only removed afterwards, so it never depends on this script.
  var xmas = Date.now() < new Date('2027-01-07T00:00:00+01:00').getTime();
  window.MV_OFFER = { active: active, perLessons: 5 };
  function show() {
    if (!xmas) document.querySelectorAll('[data-xmas]').forEach(function (el) { el.hidden = true; });
    if (!active) return;
    document.querySelectorAll('[data-offer]').forEach(function (el) { el.hidden = false; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
