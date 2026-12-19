// Startseite: Eisbad-Video im Hero. Bei «Bewegung reduzieren» bleibt das Vorschaubild stehen.
(function () {
  var v = document.querySelector('.hero-video');
  if (!v || !window.matchMedia) return;
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  function apply() {
    if (mq.matches) {
      v.pause(); v.removeAttribute('autoplay');
      var still = function () { try { v.currentTime = 2; } catch (e) {} };
      if (v.readyState >= 1) still(); else v.addEventListener('loadedmetadata', still, { once: true });
    }
    else { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }
  apply();
  if (mq.addEventListener) mq.addEventListener('change', apply);
})();
