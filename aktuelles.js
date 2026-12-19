// Anonymous vote "Wärst du dabei?" on aktuelles.html. Sent via formular.js (Google Apps Script,
// sheet "Andere"): only the answer, no name or e-mail, no confirmation mail. Nothing stored in the browser.
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('eisbaden-vote');
  if (!form || !window.MVForm) return;
  const status = form.querySelector('.news-vote-status');
  const buttons = form.querySelector('.news-vote-buttons');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const answer = event.submitter && event.submitter.value === 'Vielleicht' ? 'Vielleicht' : 'Ja';
    MVForm.send({
      form, status, type: 'Umfrage', what: 'deine Antwort', replyTo: '', name: '',
      thanks: answer === 'Ja' ? 'Danke! Wir freuen uns auf dich. Datum und Treffpunkt stehen hier und auf Instagram.' : 'Danke! Vielleicht sehen wir uns am 9. Januar.',
      subject: `Umfrage Eisbaden 9.1.2027: ${answer}`,
      lines: ['UMFRAGE EISBADEN', 'Wärst du dabei?', `Antwort: ${answer}`, 'Quelle: Website (Aktuelles)'],
      fields: { Umfrage: 'Eisbaden 9.1.2027', Antwort: answer }
    });
  });
  form.addEventListener('mv-sent', () => { if (buttons) buttons.hidden = true; });
});

// Rückblick video: muted autoplay while visible, "Ton an" toggles sound.
// Reduced motion: no autoplay, a play button instead.
document.addEventListener('DOMContentLoaded', () => {
  const video = document.getElementById('rueckblick-video');
  if (!video) return;
  const sound = document.querySelector('.news-sound[data-video="rueckblick-video"]');
  const playBtn = document.querySelector('.news-play[data-video="rueckblick-video"]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tryPlay = () => { const p = video.play(); if (p && p.catch) p.catch(() => { if (playBtn) playBtn.hidden = false; }); };
  if (reduce) { video.loop = false; if (playBtn) playBtn.hidden = false; }
  else if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { entries.forEach((e) => { if (e.isIntersecting) tryPlay(); else video.pause(); }); }, { threshold: 0.3 }).observe(video);
  } else tryPlay();
  if (playBtn) playBtn.addEventListener('click', () => { playBtn.hidden = true; video.controls = true; tryPlay(); });
  video.addEventListener('play', () => { if (playBtn) playBtn.hidden = true; });
  if (sound) sound.addEventListener('click', () => {
    video.muted = !video.muted;
    sound.setAttribute('aria-pressed', String(!video.muted));
    sound.textContent = video.muted ? 'Ton an' : 'Ton aus';
    if (!video.muted) tryPlay();
  });
});
