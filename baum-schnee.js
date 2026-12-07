// Snow effects on the homepage, for every element with data-snow:
//   data-snow="hover"  -> snows while the mouse is over it (or a few seconds after a tap)
//   data-snow="always" -> light snow all the time, heavier on hover
//   data-snow="light"  -> a few flakes all the time, no change on hover (menu bar)
// With data-snow-kind="bubbles" the same element gets rising bubbles instead of snow.
// Flakes get a thin teal edge on light backgrounds (data-snow-edge). Off for reduced-motion users.
document.addEventListener('DOMContentLoaded', () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('[data-snow]').forEach((host) => {
    const mode = host.dataset.snow;
    const edge = host.hasAttribute('data-snow-edge');
    const bubbles = host.dataset.snowKind === 'bubbles';
    let canvas = host.querySelector(':scope > canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.className = 'snow-canvas';
      host.prepend(canvas);
    }
    const ctx = canvas.getContext('2d');
    let flakes = [], hovering = false, visible = true, raf = null, last = 0, stopTimer = null, w = 0, h = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    new ResizeObserver(resize).observe(host);

    const rate = () => (mode === 'light' ? w / 14000 : hovering ? 1.6 : mode === 'always' ? Math.max(0.25, w / 2400) : 0);
    const spawn = (n) => {
      for (let i = 0; i < n; i++) {
        flakes.push(bubbles
          ? { x: Math.random() * w, y: h + 8 + Math.random() * 10, r: 2 + Math.random() * 4.5, v: -(18 + Math.random() * 30), phase: Math.random() * 6.3, amp: 3 + Math.random() * 6 }
          : { x: Math.random() * w, y: -6 - Math.random() * 10, r: 1.4 + Math.random() * 2.8, v: 26 + Math.random() * 40, phase: Math.random() * 6.3, amp: 5 + Math.random() * 10 });
      }
    };

    const draw = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      let n = rate();
      while (n >= 1) { spawn(1); n -= 1; }
      if (Math.random() < n) spawn(1);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(26,122,122,.45)';
      ctx.lineWidth = 1;
      const ground = edge ? h * 0.96 : h + 6;
      flakes = flakes.filter((f) => {
        f.y += f.v * dt;
        const x = f.x + Math.sin(now / 900 + f.phase) * f.amp;
        if (bubbles) {
          if (f.y < -f.r - 2) return false;
          ctx.globalAlpha = 1;
          ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.3; ctx.stroke();
          ctx.beginPath(); ctx.arc(x - f.r * 0.35, f.y - f.r * 0.35, f.r * 0.25, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill();
          return true;
        }
        if (f.y > ground) return false;
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(26,122,122,.45)'; ctx.lineWidth = 1;
        ctx.globalAlpha = edge ? 1 : 0.85;
        ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        if (edge) ctx.stroke();
        return true;
      });
      const keepGoing = visible && (rate() > 0 || flakes.length);
      raf = keepGoing ? requestAnimationFrame(draw) : null;
      if (!raf) last = 0;
    };
    const run = () => { if (!raf && visible) raf = requestAnimationFrame(draw); };

    host.addEventListener('mouseenter', () => { hovering = true; run(); });
    host.addEventListener('mouseleave', () => { hovering = false; });
    host.addEventListener('touchstart', () => {
      hovering = true; run();
      clearTimeout(stopTimer); stopTimer = setTimeout(() => { hovering = false; }, 4000);
    }, { passive: true });

    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible && mode !== 'hover') run();
    }).observe(host);
  });
});
