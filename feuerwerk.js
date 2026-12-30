// New year's fireworks on the homepage (1 to 6 January, see offer.js): rockets in the site colours,
// now and then a dud ("pfft…", the penguin shrugs) and a big rocket that bursts into "2027".
// Click or tap the sky to launch your own rocket. Runs only while visible; still image for reduced motion.
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', () => {
    const sec = document.querySelector('[data-newyear]');
    // offer.js (loaded earlier) unhides the section only from 1 to 6 January; otherwise do nothing.
    if (!sec || sec.hidden) return;
    const art = sec.querySelector('.newyear-art');
    const cv = art.querySelector('canvas');
    const ctx = cv.getContext('2d');
    const peng = art.querySelector('.ny-pingu');
    const fizz = art.querySelector('.ny-fizz');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const COLORS = ['#22a5a5', '#f4a62a', '#ffffff', '#c81d25', '#ffd27a', '#7fd6d6'];
    let W = 0, H = 0, stars = [], rockets = [], parts = [], count = 0, raf = 0, last = 0, nextAt = 0, running = false;
    const rnd = (a, b) => a + Math.random() * (b - a);

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: 60 }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.7, r: rnd(0.6, 1.8), a: rnd(0.3, 0.9) }));
    }
    function backdrop() {
      if (!W || !H) return;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0b1a27'); g.addColorStop(0.7, '#16384a'); g.addColorStop(1, '#1d4f5f');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      stars.forEach((s) => { ctx.globalAlpha = s.a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill(); });
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0d2433';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += Math.max(4, W / 12)) ctx.lineTo(x, H * 0.86 - Math.sin(x / W * 7) * H * 0.04 - (x / W > 0.55 && x / W < 0.7 ? H * 0.05 : 0));
      ctx.lineTo(W, H); ctx.fill();
    }
    function textPoints() {
      const off = document.createElement('canvas');
      off.width = Math.round(W); off.height = Math.round(H);
      const o = off.getContext('2d');
      const size = Math.round(Math.min(W * 0.2, H * 0.3));
      o.fillStyle = '#fff'; o.textAlign = 'center'; o.textBaseline = 'middle';
      o.font = `700 ${size}px Oswald, "Arial Narrow", Arial, sans-serif`;
      o.fillText('2027', W * 0.63, H * 0.33);
      const data = o.getImageData(0, 0, off.width, off.height).data, step = Math.max(4, Math.round(size / 22)), pts = [];
      for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) if (data[(y * off.width + x) * 4 + 3] > 128) pts.push([x, y]);
      return pts.slice(0, 420);
    }
    function react(cls, ms) {
      if (!peng) return;
      peng.classList.remove('is-wow', 'is-shrug');
      void peng.getBoundingClientRect();
      peng.classList.add(cls);
      clearTimeout(react.t); react.t = setTimeout(() => peng.classList.remove(cls), ms);
    }
    function launch(x, kind) {
      count++;
      if (!kind) kind = count % 9 === 0 ? 'text' : count % 6 === 0 ? 'dud' : 'burst';
      const tx = kind === 'text' ? W * 0.63 : x != null ? x : rnd(W * 0.38, W * 0.92);
      const ty = kind === 'dud' ? H * rnd(0.58, 0.66) : kind === 'text' ? H * 0.33 : H * rnd(0.14, 0.45);
      rockets.push({ x: tx + rnd(-W * 0.05, W * 0.05), y: H * 0.9, tx, ty, kind, wob: kind === 'dud' ? rnd(2, 4) : 0, t: 0 });
    }
    function explode(r) {
      if (r.kind === 'dud') {
        for (let i = 0; i < 14; i++) parts.push({ x: r.x, y: r.y, vx: rnd(-25, 25), vy: rnd(-35, -5), life: rnd(0.9, 1.4), max: 1.4, col: '#8fa3ad', smoke: true, r: rnd(4, 9) });
        if (fizz) { fizz.style.left = (r.x / W * 100) + '%'; fizz.style.top = (r.y / H * 100) + '%'; fizz.classList.remove('is-on'); void fizz.offsetWidth; fizz.classList.add('is-on'); }
        react('is-shrug', 1300);
        return;
      }
      if (r.kind === 'text') {
        textPoints().forEach(([px, py]) => parts.push({ x: r.x, y: r.y, sx: r.x, sy: r.y, px, py, t: 0, life: 3.4, max: 3.4, col: COLORS[Math.floor(Math.random() * 3)], text: true, r: 2.4 }));
        react('is-wow', 2200);
        return;
      }
      const col = COLORS[Math.floor(Math.random() * COLORS.length)], col2 = COLORS[Math.floor(Math.random() * COLORS.length)];
      const n = 110, speed = rnd(110, 170), ring = Math.random() < 0.3;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + rnd(-0.05, 0.05), v = ring ? speed : speed * rnd(0.3, 1);
        parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(1.2, 1.9), max: 1.9, col: i % 3 ? col : col2, r: rnd(1.8, 3) });
      }
      react('is-wow', 700);
    }
    function step(dt) {
      rockets = rockets.filter((r) => {
        r.t += dt;
        const k = Math.min(1, dt * 2.6);
        r.x += (r.tx - r.x) * k * 0.4 + (r.wob ? Math.sin(r.t * 14) * r.wob : 0);
        r.y += (r.ty - r.y) * k;
        parts.push({ x: r.x, y: r.y + 4, vx: rnd(-8, 8), vy: rnd(10, 30), life: 0.45, max: 0.45, col: '#ffd27a', r: 1.3 });
        if (Math.abs(r.y - r.ty) < 6) { explode(r); return false; }
        return true;
      });
      parts = parts.filter((p) => {
        p.life -= dt;
        if (p.text) {
          p.t += dt;
          const e = Math.min(1, p.t / 0.9), ease = 1 - Math.pow(1 - e, 3);
          if (p.t < 2.4) { p.x = p.sx + (p.px - p.sx) * ease; p.y = p.sy + (p.py - p.sy) * ease; } else { p.y += 40 * dt; }
        } else {
          p.vy += (p.smoke ? -6 : 60) * dt; p.vx *= 0.985; p.vy *= 0.985;
          p.x += p.vx * dt; p.y += p.vy * dt;
        }
        return p.life > 0;
      });
    }
    function draw() {
      backdrop();
      parts.forEach((p) => {
        const a = Math.max(0, Math.min(1, p.life / p.max * 1.6));
        ctx.globalCompositeOperation = p.smoke ? 'source-over' : 'lighter';
        ctx.globalAlpha = p.smoke ? a * 0.5 : a;
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      if (now > nextAt && rockets.length < 3) { launch(); nextAt = now + rnd(900, 1700); }
      step(dt); draw();
      if (running) raf = requestAnimationFrame(frame);
    }
    function start() { if (running || reduce) return; if (!W || !H) resize(); running = true; last = performance.now(); nextAt = last + 300; raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    function still() {
      backdrop();
      [[0.48, 0.25, '#22a5a5'], [0.8, 0.2, '#f4a62a'], [0.66, 0.45, '#c81d25']].forEach(([fx, fy, col]) => {
        for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, d = rnd(10, Math.min(W, H) * 0.14); ctx.fillStyle = col; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(W * fx + Math.cos(a) * d, H * fy + Math.sin(a) * d, 2, 0, 6.283); ctx.fill(); }
      });
      ctx.globalAlpha = 1;
    }

    resize();
    window.addEventListener('resize', () => { resize(); if (!running) (reduce ? still : draw)(); });
    art.addEventListener('click', (e) => {
      const r = cv.getBoundingClientRect();
      if (reduce) return;
      launch(e.clientX - r.left, 'burst');
      rockets[rockets.length - 1].ty = Math.min(e.clientY - r.top, H * 0.7);
      start();
    });
    if (reduce) { still(); return; }
    draw();
    if ('IntersectionObserver' in window) new IntersectionObserver((en) => en.forEach((x) => (x.isIntersecting ? start() : stop())), { threshold: 0.2 }).observe(art);
    else start();
  });
})();
