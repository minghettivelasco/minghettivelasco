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

// Rückblick video carousel: only the visible slide plays (muted autoplay while the carousel is on screen),
// sound stays on when you change slides (still only one video plays at a time). Reduced motion: no autoplay, a play button.
// Swipe (native scroll-snap), prev/next buttons and arrow keys.
document.addEventListener('DOMContentLoaded', () => {
  const carousel = document.querySelector('.news-carousel');
  if (!carousel) return;
  const track = carousel.querySelector('.news-track');
  const slides = Array.from(carousel.querySelectorAll('.news-slide'));
  const prev = carousel.querySelector('.news-prev');
  const next = carousel.querySelector('.news-next');
  const count = carousel.querySelector('.news-count');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let onScreen = false;
  let soundOn = false;

  const parts = (slide) => ({
    video: slide.querySelector('video'),
    sound: slide.querySelector('.news-sound'),
    play: slide.querySelector('.news-play')
  });
  const setSound = (slide, on) => {
    const { video, sound } = parts(slide);
    video.muted = !on;
    if (sound) { sound.setAttribute('aria-pressed', String(on)); sound.textContent = on ? 'Ton aus' : 'Ton an'; }
  };
  const tryPlay = (slide) => {
    const { video, play } = parts(slide);
    if (video.preload === 'none') video.preload = 'metadata';
    const p = video.play();
    if (p && p.catch) p.catch(() => { if (play) play.hidden = false; });
  };
  const update = () => {
    slides.forEach((slide, i) => {
      const { video } = parts(slide);
      slide.setAttribute('aria-hidden', String(i !== current));
      slide.inert = i !== current;
      if (i !== current) { video.pause(); setSound(slide, false); } else setSound(slide, soundOn);
    });
    if (onScreen && !reduce) tryPlay(slides[current]);
    if (count) count.textContent = `${current + 1} / ${slides.length}`;
    if (prev) prev.disabled = current === 0;
    if (next) next.disabled = current === slides.length - 1;
  };
  const goTo = (i) => {
    current = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: slides[current].offsetLeft - track.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    update();
  };

  slides.forEach((slide) => {
    const { video, sound, play } = parts(slide);
    if (reduce) { video.loop = false; if (play) play.hidden = false; }
    if (play) play.addEventListener('click', () => { play.hidden = true; video.controls = true; tryPlay(slide); });
    video.addEventListener('play', () => { if (play) play.hidden = true; });
    if (sound) sound.addEventListener('click', () => { soundOn = video.muted; setSound(slide, soundOn); if (soundOn) tryPlay(slide); });
  });

  // which slide is in view after a swipe: only evaluated once scrolling has stopped,
  // so a smooth scroll started by the buttons never jumps back to the old slide
  let settle = 0;
  const settled = () => {
    const i = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
    if (i !== current) { current = i; update(); }
  };
  track.addEventListener('scroll', () => { clearTimeout(settle); settle = setTimeout(settled, 120); }, { passive: true });
  if ('onscrollend' in window) track.addEventListener('scrollend', () => { clearTimeout(settle); settled(); });
  if (prev) prev.addEventListener('click', () => goTo(current - 1));
  if (next) next.addEventListener('click', () => goTo(current + 1));
  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((e) => { onScreen = e.isIntersecting; if (!onScreen) parts(slides[current]).video.pause(); else update(); });
    }, { threshold: 0.3 }).observe(carousel);
  } else { onScreen = true; }
  update();
});
