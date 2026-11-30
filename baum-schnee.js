// Snow over the Christmas tree on the homepage: falls while the mouse is over the tree,
// or for a few seconds after a tap on touch screens. Off for reduced-motion users.
document.addEventListener('DOMContentLoaded', () => {
  const art = document.getElementById('xmas-tree-art');
  if (!art || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = art.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  let flakes = [], snowing = false, raf = null, last = 0, stopTimer = null, w = 0, h = 0;

  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    w = art.clientWidth; h = art.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  new ResizeObserver(resize).observe(art);

  const spawn = (n) => {
    for (let i = 0; i < n; i++) {
      flakes.push({ x: Math.random() * w, y: -10 - Math.random() * 40, r: 1.6 + Math.random() * 3.4, v: 40 + Math.random() * 60, phase: Math.random() * 6.3, amp: 6 + Math.random() * 14 });
    }
  };

  const draw = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    if (snowing) spawn(Math.random() < 0.6 ? 2 : 1);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(26,122,122,.45)';
    ctx.lineWidth = 1;
    const ground = h * 0.96;
    flakes = flakes.filter((f) => {
      f.y += f.v * dt;
      if (f.y > ground) return false;
      const x = f.x + Math.sin(now / 900 + f.phase) * f.amp;
      ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      return true;
    });
    raf = snowing || flakes.length ? requestAnimationFrame(draw) : null;
    if (!raf) { last = 0; ctx.clearRect(0, 0, w, h); }
  };

  const start = () => { snowing = true; if (!raf) raf = requestAnimationFrame(draw); };
  const stop = () => { snowing = false; };

  art.addEventListener('mouseenter', start);
  art.addEventListener('mouseleave', stop);
  art.addEventListener('touchstart', () => { start(); clearTimeout(stopTimer); stopTimer = setTimeout(stop, 4000); }, { passive: true });
});
