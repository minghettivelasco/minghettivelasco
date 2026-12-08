// Quote waves: duplicates each quote list so it can loop seamlessly,
// sets a reading-friendly speed, and pauses a row when it is tapped.
// The speed (data-speed, pixels per second on a wide screen) is scaled down on narrow
// screens, so the text crosses a phone screen as slowly, relative to its width, as on a laptop.
// The waves always move, also with the system setting for reduced motion: the owners chose this
// deliberately. Tapping or hovering a row still pauses it.
document.addEventListener('DOMContentLoaded', () => {
  const rows = [];
  document.querySelectorAll('.wave-row').forEach((row) => {
    const track = row.querySelector('ul');
    if (!track) return;
    row.addEventListener('click', () => row.classList.toggle('is-paused'));
    [...track.children].forEach((item) => {
      const copy = item.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.append(copy);
    });
    rows.push({ row, track });
  });
  if (!rows.length) return;

  const setSpeeds = () => {
    const scale = Math.min(1, Math.max(0.45, window.innerWidth / 1200));
    rows.forEach(({ row, track }) => {
      const speed = (Number(row.dataset.speed) || 40) * scale;
      track.style.setProperty('--dur', `${Math.round(track.scrollWidth / 2 / speed)}s`);
    });
  };
  setSpeeds();
  // Text widths change once the web fonts have loaded, and on rotation or window resizing.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setSpeeds);
  let lastWidth = window.innerWidth, timer;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastWidth) return; // mobile browsers fire resize when the address bar hides
    lastWidth = window.innerWidth;
    clearTimeout(timer);
    timer = setTimeout(setSpeeds, 200);
  });
});
