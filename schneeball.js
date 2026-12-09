// Snowball penguin on the homepage (Christmas tree section).
// A penguin stands by the presents and throws a snowball at the "Gutschein bestellen" button
// (or at the heading, when the button is not on screen yet, as on phones)
// when the section scrolls into view (at most every 10 seconds), and again when tapped.
// The flight is computed from the real positions, so it works on every screen size.
document.addEventListener('DOMContentLoaded', () => {
  const section = document.querySelector('[data-snowball]');
  if (!section) return;
  const art = section.querySelector('.xmas-tree-art');
  const button = section.querySelector('.xmas-tree-copy .button');
  const heading = section.querySelector('.xmas-tree-copy h2 span') || section.querySelector('.xmas-tree-copy h2');
  if (!art || !button || !heading) return;
  const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; };

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'snow-pingu';
  btn.setAttribute('aria-label', 'Pinguin wirft einen Schneeball');
  btn.innerHTML = `
<svg viewBox="-62 -168 124 176" aria-hidden="true">
  <ellipse cx="-16" cy="-3" rx="15" ry="7" fill="#f4a62a"/><ellipse cx="16" cy="-3" rx="15" ry="7" fill="#f4a62a"/>
  <ellipse cx="0" cy="-58" rx="46" ry="58" fill="#0d1f2d"/>
  <path d="M-40 -84 C-62 -66 -66 -40 -56 -26 C-50 -36 -44 -54 -38 -66Z" fill="#2a4a5e"/>
  <ellipse cx="0" cy="-40" rx="33" ry="38" fill="#ffffff"/>
  <circle cx="-13" cy="-84" r="16" fill="#ffffff"/><circle cx="13" cy="-84" r="16" fill="#ffffff"/>
  <g class="sp-pupils"><circle cx="-12" cy="-85" r="6" fill="#0d1f2d"/><circle cx="12" cy="-85" r="6" fill="#0d1f2d"/><circle cx="-10" cy="-87" r="2" fill="#ffffff"/><circle cx="14" cy="-87" r="2" fill="#ffffff"/></g>
  <ellipse cx="-24" cy="-70" rx="6" ry="4" fill="#f7a8b0"/><ellipse cx="24" cy="-70" rx="6" ry="4" fill="#f7a8b0"/>
  <path d="M-7 -75 L7 -75 L0 -64Z" fill="#f4a62a" stroke="#f4a62a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-32 -106 C-26 -140 4 -164 34 -156 C46 -152 52 -142 50 -132 C42 -142 30 -144 22 -136 C16 -128 22 -114 30 -106Z" fill="#c81d25"/>
  <rect x="-36" y="-112" width="72" height="14" rx="7" fill="#ffffff"/><circle cx="50" cy="-130" r="9" fill="#ffffff"/>
  <g class="sp-arm">
    <path d="M40 -84 C62 -66 66 -40 56 -26 C50 -36 44 -54 38 -66Z" fill="#2a4a5e"/>
    <circle class="sp-ball" cx="58" cy="-30" r="10" fill="#ffffff" stroke="#bcdfe4" stroke-width="2" opacity="0"/>
  </g>
</svg>`;
  art.append(btn);
  const svg = btn.querySelector('svg');
  const arm = btn.querySelector('.sp-arm');
  const held = btn.querySelector('.sp-ball');
  const pupils = btn.querySelector('.sp-pupils');

  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const lerp = (a, b, p) => a + (b - a) * p;
  let busy = false, last = 0;

  // A point given in the penguin's drawing coordinates, as page position relative to the section
  const fromSvg = (x, y) => {
    const r = svg.getBoundingClientRect(), s = section.getBoundingClientRect(), k = r.width / 124;
    return { x: r.left - s.left + (x + 62) * k, y: r.top - s.top + (y + 168) * k, k };
  };

  function throwBall() {
    if (busy) return;
    busy = true; last = Date.now();
    const ball = document.createElement('span');
    ball.className = 'snowball';
    section.append(ball);
    let from = null, to = null, target = null, splashed = false, parts = [];
    const t0 = performance.now();
    const RELEASE = 430, FLIGHT = 850, END = RELEASE + FLIGHT + 900;

    const frame = (now) => {
      const t = now - t0;
      // throwing arm: wind up, swing, settle
      let a = t < 350 ? lerp(0, -150, ease(t / 350)) : t < 500 ? lerp(-150, 25, ease((t - 350) / 150)) : lerp(25, 0, ease((t - 500) / 300));
      arm.setAttribute('transform', `rotate(${a} 40 -84)`);
      held.setAttribute('opacity', t < RELEASE ? 1 : 0);
      pupils.setAttribute('transform', t < RELEASE ? 'translate(2 -2)' : 'translate(4 1)');

      if (t >= RELEASE && !from) {
        from = fromSvg(52, -150);
        target = onScreen(button) ? button : heading;
        const b = target.getBoundingClientRect(), s = section.getBoundingClientRect();
        to = { x: b.left - s.left + b.width * 0.5, y: b.top - s.top + b.height * 0.5 };
      }
      if (from && t < RELEASE + FLIGHT) {
        const p = (t - RELEASE) / FLIGHT;
        const lift = Math.max(70, Math.hypot(to.x - from.x, to.y - from.y) * 0.35);
        const x = lerp(from.x, to.x, p);
        const y = lerp(from.y, to.y, p) - 4 * lift * p * (1 - p);
        const size = Math.max(22, 30 * from.k);
        ball.style.cssText = `width:${size}px;height:${size}px;transform:translate(${x - size / 2}px,${y - size / 2}px) rotate(${p * 540}deg)`;
      } else if (from && !splashed) {
        splashed = true;
        ball.remove();
        target.classList.remove('is-hit'); void target.offsetWidth; target.classList.add('is-hit');
        setTimeout(() => target.classList.remove('is-hit'), 600);
        const mark = document.createElement('span');
        mark.className = 'snow-splat';
        mark.style.transform = `translate(${to.x}px,${to.y}px)`;
        section.append(mark);
        setTimeout(() => mark.remove(), 1600);
        parts = [...Array(14)].map((_, i) => {
          const el = document.createElement('span');
          el.className = 'snow-bit';
          section.append(el);
          const ang = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
          return { el, vx: Math.cos(ang) * (60 + Math.random() * 120), vy: Math.sin(ang) * (60 + Math.random() * 120) - 80, r: 3 + Math.random() * 4 };
        });
      }
      if (splashed) {
        const d = (t - RELEASE - FLIGHT) / 1000;
        parts.forEach((q) => {
          const x = to.x + q.vx * d, y = to.y + q.vy * d + 420 * d * d;
          q.el.style.cssText = `width:${q.r * 2}px;height:${q.r * 2}px;opacity:${Math.max(0, 1 - d / 0.7)};transform:translate(${x - q.r}px,${y - q.r}px)`;
        });
        // happy hop after the hit
        const h = d < 0.5 ? Math.abs(Math.sin(d * Math.PI * 4)) * 8 : 0;
        btn.style.transform = `translateY(${-h}px)`;
      }
      if (t < END) requestAnimationFrame(frame);
      else { parts.forEach((q) => q.el.remove()); btn.style.transform = ''; arm.removeAttribute('transform'); busy = false; }
    };
    requestAnimationFrame(frame);
  }

  btn.addEventListener('click', throwBall);
  new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && Date.now() - last > 10000) setTimeout(throwBall, 500);
  }, { threshold: 0.6 }).observe(art);
});
