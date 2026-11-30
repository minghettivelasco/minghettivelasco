// Quote waves: duplicates each quote list so it can loop seamlessly,
// sets a reading-friendly speed, and pauses a row when it is tapped.
document.addEventListener('DOMContentLoaded', () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.wave-row').forEach((row) => {
    const track = row.querySelector('.wave-track');
    if (!track) return;
    row.addEventListener('click', () => row.classList.toggle('is-paused'));
    if (reduce) return;
    [...track.children].forEach((item) => {
      const copy = item.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.append(copy);
    });
    const speed = Number(row.dataset.speed) || 40; // pixels per second
    track.style.setProperty('--dur', `${Math.round(track.scrollWidth / 2 / speed)}s`);
  });
});
