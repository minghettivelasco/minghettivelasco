// Christmas offer: "ab 5 Lektionen 1 Lektion geschenkt", valid until 23 December 2026 (Swiss time).
// Elements marked with data-offer start hidden and are only shown while the offer runs.
(function () {
  var end = new Date('2026-12-24T00:00:00+01:00');
  var active = Date.now() < end.getTime();
  window.MV_OFFER = { active: active, minLessons: 5, bonusLessons: 1 };
  function show() {
    if (!active) return;
    document.querySelectorAll('[data-offer]').forEach(function (el) { el.hidden = false; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
